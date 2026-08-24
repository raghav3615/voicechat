'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import {
  Product,
  productsDB,
  findProductByAlias,
  searchProducts,
  getSubstitutes,
  getComplementary,
  getSeasonalProducts,
} from '@/data/products';
import { parseCommand } from '@/utils/nlp';

/* ────────────────────────────── Types ────────────────────────────── */

export interface ShoppingItem {
  cartId: string;
  product: Product;
  quantity: number;
  completed: boolean;
  addedAt: number;
}

export interface Suggestion {
  product: Product;
  reason: string;
}

export type FeedbackType = 'success' | 'error' | 'info';

export interface Feedback {
  id: string;
  message: string;
  type: FeedbackType;
}

export type AppView = 'list' | 'search';

interface StoreState {
  items: ShoppingItem[];
  suggestions: Suggestion[];
  searchResults: Product[];
  searchQuery: string;
  isListening: boolean;
  isProcessing: boolean;
  transcript: string;
  speechSupported: boolean;
  selectedLanguage: string;
  feedbacks: Feedback[];
  activeView: AppView;
}

interface StoreActions {
  processCommand: (text: string) => void;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (cartId: string) => void;
  toggleCompleted: (cartId: string) => void;
  updateQuantity: (cartId: string, qty: number) => void;
  clearList: () => void;
  clearCompleted: () => void;
  startListening: () => void;
  stopListening: () => void;
  setLanguage: (lang: string) => void;
  setActiveView: (v: AppView) => void;
  clearSearch: () => void;
  dismissFeedback: (id: string) => void;
}

type Store = StoreState & StoreActions;

const ShoppingContext = createContext<Store | null>(null);

/* ───────────────── localStorage helpers ──────────────────────────── */

const LS_ITEMS_KEY = 'voicecart_items';
const LS_HISTORY_KEY = 'voicecart_history';

interface HistoryEntry {
  productId: string;
  count: number; // how many times added
  lastAdded: number;
}

function loadItems(): ShoppingItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LS_ITEMS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveItems(items: ShoppingItem[]) {
  try {
    localStorage.setItem(LS_ITEMS_KEY, JSON.stringify(items));
  } catch { /* quota exceeded, silently ignore */ }
}

function loadHistory(): HistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LS_HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistory(history: HistoryEntry[]) {
  try {
    localStorage.setItem(LS_HISTORY_KEY, JSON.stringify(history));
  } catch { /* silently ignore */ }
}

function recordToHistory(productId: string) {
  const history = loadHistory();
  const existing = history.find((h) => h.productId === productId);
  if (existing) {
    existing.count += 1;
    existing.lastAdded = Date.now();
  } else {
    history.push({ productId, count: 1, lastAdded: Date.now() });
  }
  saveHistory(history);
}

function getHistorySuggestions(cartIds: Set<string>): Suggestion[] {
  const history = loadHistory();
  // Sort by frequency, suggest top items not currently in cart
  return history
    .sort((a, b) => b.count - a.count)
    .filter((h) => !cartIds.has(h.productId))
    .slice(0, 3)
    .map((h) => {
      const product = productsDB.find((p) => p.id === h.productId);
      if (!product) return null;
      return {
        product,
        reason: h.count >= 3 ? `You buy this often` : `Based on your history`,
      };
    })
    .filter(Boolean) as Suggestion[];
}

/* ──────────────────────────── Provider ─────────────────────────── */

export function ShoppingProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [speechSupported, setSpeechSupported] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('en-US');
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [activeView, setActiveView] = useState<AppView>('list');
  const [hydrated, setHydrated] = useState(false);

  const recognitionRef = useRef<any>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  // ── Hydrate from localStorage on mount ──
  useEffect(() => {
    const stored = loadItems();
    if (stored.length > 0) setItems(stored);
    setHydrated(true);
  }, []);

  // ── Persist items to localStorage on change ──
  useEffect(() => {
    if (hydrated) saveItems(items);
  }, [items, hydrated]);

  // ── Feedback helper ──
  const pushFeedback = useCallback(
    (message: string, type: FeedbackType = 'success') => {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2);
      setFeedbacks((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setFeedbacks((prev) => prev.filter((f) => f.id !== id));
      }, 3500);
    },
    []
  );

  const dismissFeedback = useCallback((id: string) => {
    setFeedbacks((prev) => prev.filter((f) => f.id !== id));
  }, []);

  // ── Init Speech Recognition ──
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const SR =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!SR) {
      setSpeechSupported(false);
      return;
    }
    setSpeechSupported(true);

    const reco = new SR();
    reco.continuous = false;
    reco.interimResults = true;

    reco.onstart = () => setIsListening(true);
    reco.onend = () => setIsListening(false);
    reco.onerror = (e: any) => {
      setIsListening(false);
      switch (e.error) {
        case 'not-allowed':
          pushFeedback(
            'Mic blocked — click the 🔒 in your address bar to allow microphone.',
            'error'
          );
          break;
        case 'network':
          pushFeedback(
            'Voice needs internet — Chrome sends audio to Google servers. Use text input instead.',
            'error'
          );
          break;
        case 'no-speech':
          pushFeedback("Didn't hear anything. Tap mic and speak clearly.", 'info');
          break;
        case 'audio-capture':
          pushFeedback('No microphone found. Please connect one or use text input.', 'error');
          break;
        case 'aborted':
          break;
        default:
          pushFeedback(`Voice error: ${e.error}. Try using text input.`, 'error');
      }
    };
    reco.onresult = (event: any) => {
      let text = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        text += event.results[i][0].transcript;
      }
      setTranscript(text);
      if (event.results[event.resultIndex].isFinal) {
        handleProcessCommand(text);
      }
    };

    recognitionRef.current = reco;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Language changes ──
  const setLanguage = useCallback((lang: string) => {
    setSelectedLanguage(lang);
    if (recognitionRef.current) {
      recognitionRef.current.lang = lang;
    }
  }, []);

  // ── Voice controls ──
  const startListening = useCallback(() => {
    if (!recognitionRef.current) {
      pushFeedback('Voice not supported in this browser. Use text input.', 'error');
      return;
    }
    setTranscript('');
    recognitionRef.current.lang = selectedLanguage;
    try {
      recognitionRef.current.start();
    } catch {
      // Already started
    }
  }, [pushFeedback, selectedLanguage]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) recognitionRef.current.stop();
  }, []);

  // ── Core: Add ──
  const addItem = useCallback(
    (product: Product, quantity = 1) => {
      setItems((prev) => {
        const existing = prev.find(
          (i) => i.product.id === product.id && !i.completed
        );
        if (existing) {
          return prev.map((i) =>
            i.cartId === existing.cartId
              ? { ...i, quantity: i.quantity + quantity }
              : i
          );
        }
        return [
          ...prev,
          {
            cartId: crypto.randomUUID(),
            product,
            quantity,
            completed: false,
            addedAt: Date.now(),
          },
        ];
      });
      // Record in purchase history (skip custom items)
      if (!product.id.startsWith('custom_')) {
        recordToHistory(product.id);
      }
      pushFeedback(`Added ${quantity}× ${product.emoji} ${product.name}`);
      refreshSuggestions(product);
    },
    [pushFeedback]
  );

  // ── Core: Remove ──
  const removeItem = useCallback(
    (cartId: string) => {
      setItems((prev) => {
        const item = prev.find((i) => i.cartId === cartId);
        if (item)
          pushFeedback(
            `Removed ${item.product.emoji} ${item.product.name}`,
            'info'
          );
        return prev.filter((i) => i.cartId !== cartId);
      });
    },
    [pushFeedback]
  );

  // ── Core: Toggle ──
  const toggleCompleted = useCallback((cartId: string) => {
    setItems((prev) =>
      prev.map((i) =>
        i.cartId === cartId ? { ...i, completed: !i.completed } : i
      )
    );
  }, []);

  // ── Core: Update qty ──
  const updateQuantity = useCallback((cartId: string, qty: number) => {
    if (qty <= 0) {
      setItems((prev) => prev.filter((i) => i.cartId !== cartId));
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.cartId === cartId ? { ...i, quantity: qty } : i))
    );
  }, []);

  // ── Core: Clear ──
  const clearList = useCallback(() => {
    setItems([]);
    pushFeedback('Shopping list cleared', 'info');
  }, [pushFeedback]);

  const clearCompleted = useCallback(() => {
    setItems((prev) => prev.filter((i) => !i.completed));
    pushFeedback('Completed items removed', 'info');
  }, [pushFeedback]);

  // ── Suggestions ──
  const refreshSuggestions = useCallback((lastAdded: Product) => {
    const newSuggestions: Suggestion[] = [];
    const cartIds = new Set(itemsRef.current.map((i) => i.product.id));
    cartIds.add(lastAdded.id);

    // 1. Substitutes
    getSubstitutes(lastAdded).forEach((p) => {
      if (!cartIds.has(p.id)) {
        newSuggestions.push({
          product: p,
          reason: `Alternative to ${lastAdded.name}`,
        });
      }
    });

    // 2. Complementary
    getComplementary(lastAdded).forEach((p) => {
      if (!cartIds.has(p.id)) {
        newSuggestions.push({
          product: p,
          reason: `Goes well with ${lastAdded.name}`,
        });
      }
    });

    // 3. History-based
    const historySuggestions = getHistorySuggestions(cartIds);
    historySuggestions.forEach((s) => {
      if (
        !newSuggestions.some((ns) => ns.product.id === s.product.id) &&
        !cartIds.has(s.product.id)
      ) {
        newSuggestions.push(s);
      }
    });

    // 4. Seasonal
    getSeasonalProducts().forEach((p) => {
      if (
        !cartIds.has(p.id) &&
        !newSuggestions.some((s) => s.product.id === p.id)
      ) {
        newSuggestions.push({ product: p, reason: 'In season right now' });
      }
    });

    setSuggestions(newSuggestions.slice(0, 5));
  }, []);

  // ── Process Command ──
  const handleProcessCommand = useCallback(
    (text: string) => {
      setIsProcessing(true);

      // Small delay to show processing state visually
      setTimeout(() => {
        const cmd = parseCommand(text);

        switch (cmd.intent) {
          case 'ADD': {
            const product = findProductByAlias(cmd.item);
            if (product) {
              addItem(product, cmd.quantity);
            } else if (cmd.item) {
              const custom: Product = {
                id: `custom_${Date.now()}`,
                name: cmd.item
                  .split(' ')
                  .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                  .join(' '),
                category: 'Other',
                price: 0,
                emoji: '🛒',
                tags: [],
                aliases: [cmd.item],
              };
              addItem(custom, cmd.quantity);
            } else {
              pushFeedback('What would you like to add?', 'info');
            }
            break;
          }
          case 'REMOVE': {
            const product = findProductByAlias(cmd.item);
            if (product) {
              const toRemove = itemsRef.current.find(
                (i) => i.product.id === product.id
              );
              if (toRemove) {
                removeItem(toRemove.cartId);
              } else {
                pushFeedback(`${product.name} isn't in your list`, 'error');
              }
            } else {
              pushFeedback(`Couldn't find "${cmd.item}" to remove`, 'error');
            }
            break;
          }
          case 'SEARCH': {
            const results = searchProducts(cmd.item, cmd.priceLimit);
            setSearchResults(results);
            setSearchQuery(cmd.item);
            setActiveView('search');
            pushFeedback(
              `Found ${results.length} result${results.length !== 1 ? 's' : ''}`,
              'info'
            );
            break;
          }
          case 'CLEAR': {
            clearList();
            break;
          }
          default: {
            const product = findProductByAlias(cmd.item || text);
            if (product) {
              addItem(product, 1);
            } else {
              pushFeedback(
                `Didn't catch that. Try "Add milk" or "Find cheese"`,
                'error'
              );
            }
          }
        }

        setIsProcessing(false);
      }, 150);
    },
    [addItem, removeItem, clearList, pushFeedback]
  );

  // ── Seed suggestions on mount ──
  useEffect(() => {
    if (!hydrated) return;
    const cartIds = new Set(items.map((i) => i.product.id));
    const seeds: Suggestion[] = [];

    // History suggestions first
    const historySugs = getHistorySuggestions(cartIds);
    seeds.push(...historySugs);

    // Seasonal
    getSeasonalProducts().forEach((p) => {
      if (!cartIds.has(p.id) && !seeds.some((s) => s.product.id === p.id)) {
        seeds.push({ product: p, reason: 'In season right now' });
      }
    });

    // Popular fill
    if (seeds.length < 5) {
      const popular = productsDB.filter(
        (p) =>
          !cartIds.has(p.id) && !seeds.some((s) => s.product.id === p.id)
      );
      popular.slice(0, 5 - seeds.length).forEach((p) => {
        seeds.push({ product: p, reason: 'Popular pick' });
      });
    }

    setSuggestions(seeds.slice(0, 5));
  }, [hydrated]); // eslint-disable-line react-hooks/exhaustive-deps

  const clearSearch = useCallback(() => {
    setSearchResults([]);
    setSearchQuery('');
    setActiveView('list');
  }, []);

  const value: Store = {
    items,
    suggestions,
    searchResults,
    searchQuery,
    isListening,
    isProcessing,
    transcript,
    speechSupported,
    selectedLanguage,
    feedbacks,
    activeView,
    processCommand: handleProcessCommand,
    addItem,
    removeItem,
    toggleCompleted,
    updateQuantity,
    clearList,
    clearCompleted,
    startListening,
    stopListening,
    setLanguage,
    setActiveView,
    clearSearch,
    dismissFeedback,
  };

  return (
    <ShoppingContext.Provider value={value}>
      {children}
    </ShoppingContext.Provider>
  );
}

export function useShopping() {
  const ctx = useContext(ShoppingContext);
  if (!ctx) throw new Error('useShopping must be used within ShoppingProvider');
  return ctx;
}
