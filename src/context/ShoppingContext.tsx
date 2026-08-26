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
  TEMPLATES,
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

export type AppView = 'list' | 'search' | 'settings' | 'analytics' | 'templates';

export type SortMode = 'category' | 'price-asc' | 'price-desc' | 'alpha' | 'added';

export interface ShoppingListData {
  id: string;
  name: string;
  emoji: string;
  items: ShoppingItem[];
  createdAt: number;
  updatedAt: number;
  budget: number;
  color: string;
}

export type Theme = 'dark' | 'light' | 'system';

interface RecurringItem {
  productId: string;
  interval: 'weekly' | 'biweekly' | 'monthly';
  lastAdded: number;
  quantity: number;
}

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
  // Multiple lists
  lists: ShoppingListData[];
  activeListId: string;
  // Sorting
  sortMode: SortMode;
  // Budget
  budget: number;
  // Theme
  theme: Theme;
  resolvedTheme: 'dark' | 'light';
  // Undo/Redo
  undoStack: ShoppingItem[][];
  redoStack: ShoppingItem[][];
  // Recurring
  recurringItems: RecurringItem[];
  // Selection mode
  selectionMode: boolean;
  selectedItems: Set<string>;
  // Onboarding
  showOnboarding: boolean;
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
  // Multiple lists
  createList: (name: string, emoji?: string) => void;
  deleteList: (listId: string) => void;
  switchList: (listId: string) => void;
  renameList: (listId: string, name: string) => void;
  // Sorting
  setSortMode: (mode: SortMode) => void;
  // Budget
  setBudget: (amount: number) => void;
  // Theme
  setTheme: (theme: Theme) => void;
  // Undo/Redo
  undo: () => void;
  redo: () => void;
  // Recurring
  addRecurring: (productId: string, interval: 'weekly' | 'biweekly' | 'monthly', quantity?: number) => void;
  removeRecurring: (productId: string) => void;
  // Selection
  toggleSelectionMode: () => void;
  toggleItemSelection: (cartId: string) => void;
  selectAllItems: () => void;
  deselectAllItems: () => void;
  bulkDelete: () => void;
  bulkComplete: () => void;
  // Templates
  applyTemplate: (templateId: string) => void;
  // Share/Export
  exportList: (format: 'text' | 'json' | 'csv') => string;
  // Onboarding
  dismissOnboarding: () => void;
  // Analytics
  getAnalytics: () => {
    totalSpent: number;
    topItems: { name: string; count: number }[];
    categoryBreakdown: { category: string; total: number }[];
  };
}

type Store = StoreState & StoreActions;

const ShoppingContext = createContext<Store | null>(null);

/* ───────────────── localStorage helpers ──────────────────────────── */

const LS_ITEMS_KEY = 'voicecart_items';
const LS_HISTORY_KEY = 'voicecart_history';
const LS_LISTS_KEY = 'voicecart_lists';
const LS_THEME_KEY = 'voicecart_theme';
const LS_BUDGET_KEY = 'voicecart_budget';
const LS_RECURRING_KEY = 'voicecart_recurring';
const LS_ONBOARDING_KEY = 'voicecart_onboarding';
const LS_LANGUAGE_KEY = 'voicecart_language';

interface HistoryEntry {
  productId: string;
  count: number;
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

function loadLists(): ShoppingListData[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LS_LISTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLists(lists: ShoppingListData[]) {
  try {
    localStorage.setItem(LS_LISTS_KEY, JSON.stringify(lists));
  } catch { /* silently ignore */ }
}

function loadRecurring(): RecurringItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LS_RECURRING_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRecurring(recurring: RecurringItem[]) {
  try {
    localStorage.setItem(LS_RECURRING_KEY, JSON.stringify(recurring));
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
  // Multiple lists
  const [lists, setLists] = useState<ShoppingListData[]>([]);
  const [activeListId, setActiveListId] = useState('');
  // Sorting
  const [sortMode, setSortMode] = useState<SortMode>('category');
  // Budget
  const [budget, setBudget] = useState(0);
  // Theme
  const [theme, setThemeState] = useState<Theme>('dark');
  const [resolvedTheme, setResolvedTheme] = useState<'dark' | 'light'>('dark');
  // Undo/Redo
  const [undoStack, setUndoStack] = useState<ShoppingItem[][]>([]);
  const [redoStack, setRedoStack] = useState<ShoppingItem[][]>([]);
  // Recurring
  const [recurringItems, setRecurringItems] = useState<RecurringItem[]>([]);
  // Selection
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  // Onboarding
  const [showOnboarding, setShowOnboarding] = useState(false);

  const recognitionRef = useRef<any>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const undoStackRef = useRef(undoStack);
  undoStackRef.current = undoStack;

  // ── Hydrate from localStorage on mount ──
  useEffect(() => {
    const stored = loadItems();
    if (stored.length > 0) setItems(stored);
    const storedLists = loadLists();
    if (storedLists.length > 0) setLists(storedLists);
    const storedRecurring = loadRecurring();
    if (storedRecurring.length > 0) setRecurringItems(storedRecurring);
    const storedTheme = localStorage.getItem(LS_THEME_KEY) as Theme | null;
    if (storedTheme) setThemeState(storedTheme);
    const storedBudget = localStorage.getItem(LS_BUDGET_KEY);
    if (storedBudget) setBudget(parseFloat(storedBudget));
    const storedLang = localStorage.getItem(LS_LANGUAGE_KEY);
    if (storedLang) setSelectedLanguage(storedLang);
    const onboardingDone = localStorage.getItem(LS_ONBOARDING_KEY);
    if (!onboardingDone) setShowOnboarding(true);
    setHydrated(true);
  }, []);

  // ── Persist items to localStorage on change ──
  useEffect(() => {
    if (hydrated) saveItems(items);
  }, [items, hydrated]);

  // ── Persist lists ──
  useEffect(() => {
    if (hydrated && lists.length > 0) saveLists(lists);
  }, [lists, hydrated]);

  // ── Persist recurring ──
  useEffect(() => {
    if (hydrated) saveRecurring(recurringItems);
  }, [recurringItems, hydrated]);

  // ── Theme resolution ──
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const root = document.documentElement;
    if (theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      setResolvedTheme(mq.matches ? 'dark' : 'light');
      const handler = (e: MediaQueryListEvent) => setResolvedTheme(e.matches ? 'dark' : 'light');
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    } else {
      setResolvedTheme(theme);
    }
  }, [theme]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(resolvedTheme);
    localStorage.setItem(LS_THEME_KEY, theme);
  }, [theme, resolvedTheme]);

  // ── Budget persistence ──
  useEffect(() => {
    if (hydrated) localStorage.setItem(LS_BUDGET_KEY, budget.toString());
  }, [budget, hydrated]);

  // ── Language persistence ──
  useEffect(() => {
    if (hydrated) localStorage.setItem(LS_LANGUAGE_KEY, selectedLanguage);
  }, [selectedLanguage, hydrated]);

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
            'Mic blocked — click the lock icon in your address bar to allow microphone.',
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

  // ── Push to undo stack ──
  const pushUndo = useCallback((currentItems: ShoppingItem[]) => {
    setUndoStack((prev) => [...prev.slice(-49), currentItems]);
    setRedoStack([]);
  }, []);

  // ── Undo/Redo ──
  const undo = useCallback(() => {
    if (undoStackRef.current.length === 0) {
      pushFeedback('Nothing to undo', 'info');
      return;
    }
    const prev = undoStackRef.current;
    const last = prev[prev.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((s) => [...s, itemsRef.current]);
    setItems(last);
    pushFeedback('Undone', 'info');
  }, [pushFeedback]);

  const redo = useCallback(() => {
    setRedoStack((prev) => {
      if (prev.length === 0) {
        pushFeedback('Nothing to redo', 'info');
        return prev;
      }
      const last = prev[prev.length - 1];
      const next = prev.slice(0, -1);
      setUndoStack((s) => [...s, itemsRef.current]);
      setItems(last);
      pushFeedback('Redone', 'info');
      return next;
    });
  }, [pushFeedback]);

  // ── Core: Add ──
  const addItem = useCallback(
    (product: Product, quantity = 1) => {
      pushUndo(itemsRef.current);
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
      if (!product.id.startsWith('custom_')) {
        recordToHistory(product.id);
      }
      pushFeedback(`Added ${quantity}x ${product.emoji} ${product.name}`);
      refreshSuggestions(product);
    },
    [pushFeedback, pushUndo]
  );

  // ── Core: Remove ──
  const removeItem = useCallback(
    (cartId: string) => {
      pushUndo(itemsRef.current);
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
    [pushFeedback, pushUndo]
  );

  // ── Core: Toggle ──
  const toggleCompleted = useCallback(
    (cartId: string) => {
      pushUndo(itemsRef.current);
      setItems((prev) =>
        prev.map((i) =>
          i.cartId === cartId ? { ...i, completed: !i.completed } : i
        )
      );
    },
    [pushUndo]
  );

  // ── Core: Update qty ──
  const updateQuantity = useCallback(
    (cartId: string, qty: number) => {
      pushUndo(itemsRef.current);
      if (qty <= 0) {
        setItems((prev) => prev.filter((i) => i.cartId !== cartId));
        return;
      }
      setItems((prev) =>
        prev.map((i) => (i.cartId === cartId ? { ...i, quantity: qty } : i))
      );
    },
    [pushUndo]
  );

  // ── Core: Clear ──
  const clearList = useCallback(() => {
    pushUndo(itemsRef.current);
    setItems([]);
    pushFeedback('Shopping list cleared', 'info');
  }, [pushFeedback, pushUndo]);

  const clearCompleted = useCallback(() => {
    pushUndo(itemsRef.current);
    setItems((prev) => prev.filter((i) => !i.completed));
    pushFeedback('Completed items removed', 'info');
  }, [pushFeedback, pushUndo]);

  // ── Suggestions ──
  const refreshSuggestions = useCallback((lastAdded: Product) => {
    const newSuggestions: Suggestion[] = [];
    const cartIds = new Set(itemsRef.current.map((i) => i.product.id));
    cartIds.add(lastAdded.id);

    getSubstitutes(lastAdded).forEach((p) => {
      if (!cartIds.has(p.id)) {
        newSuggestions.push({
          product: p,
          reason: `Alternative to ${lastAdded.name}`,
        });
      }
    });

    getComplementary(lastAdded).forEach((p) => {
      if (!cartIds.has(p.id)) {
        newSuggestions.push({
          product: p,
          reason: `Goes well with ${lastAdded.name}`,
        });
      }
    });

    const historySuggestions = getHistorySuggestions(cartIds);
    historySuggestions.forEach((s) => {
      if (
        !newSuggestions.some((ns) => ns.product.id === s.product.id) &&
        !cartIds.has(s.product.id)
      ) {
        newSuggestions.push(s);
      }
    });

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
          case 'UNDO': {
            undo();
            break;
          }
          case 'REDO': {
            redo();
            break;
          }
          case 'TOGGLE': {
            const product = findProductByAlias(cmd.item);
            if (product) {
              const toToggle = itemsRef.current.find(
                (i) => i.product.id === product.id
              );
              if (toToggle) {
                toggleCompleted(toToggle.cartId);
                pushFeedback(
                  `Toggled ${product.name}`,
                  'info'
                );
              } else {
                pushFeedback(`${product.name} isn't in your list`, 'error');
              }
            } else {
              pushFeedback('Which item would you like to toggle?', 'info');
            }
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
    [addItem, removeItem, clearList, undo, redo, toggleCompleted, pushFeedback]
  );

  // ── Seed suggestions on mount ──
  useEffect(() => {
    if (!hydrated) return;
    const cartIds = new Set(items.map((i) => i.product.id));
    const seeds: Suggestion[] = [];

    const historySugs = getHistorySuggestions(cartIds);
    seeds.push(...historySugs);

    getSeasonalProducts().forEach((p) => {
      if (!cartIds.has(p.id) && !seeds.some((s) => s.product.id === p.id)) {
        seeds.push({ product: p, reason: 'In season right now' });
      }
    });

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

  // ── Check recurring items on mount ──
  useEffect(() => {
    if (!hydrated) return;
    const now = Date.now();
    recurringItems.forEach((rec) => {
      const intervalMs =
        rec.interval === 'weekly'
          ? 7 * 24 * 60 * 60 * 1000
          : rec.interval === 'biweekly'
          ? 14 * 24 * 60 * 60 * 1000
          : 30 * 24 * 60 * 60 * 1000;
      if (now - rec.lastAdded >= intervalMs) {
        const product = productsDB.find((p) => p.id === rec.productId);
        if (product && !itemsRef.current.some((i) => i.product.id === product.id)) {
          addItem(product, rec.quantity);
          setRecurringItems((prev) =>
            prev.map((r) =>
              r.productId === rec.productId ? { ...r, lastAdded: now } : r
            )
          );
        }
      }
    });
  }, [hydrated]); // eslint-disable-line react-hooks/exhaustive-deps

  const clearSearch = useCallback(() => {
    setSearchResults([]);
    setSearchQuery('');
    setActiveView('list');
  }, []);

  // ── Multiple Lists ──
  const createList = useCallback(
    (name: string, emoji = '📝') => {
      const newList: ShoppingListData = {
        id: crypto.randomUUID(),
        name,
        emoji,
        items: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
        budget: 0,
        color: 'bg-white/10',
      };
      setLists((prev) => [...prev, newList]);
      setActiveListId(newList.id);
      pushFeedback(`Created list "${name}"`, 'success');
    },
    [pushFeedback]
  );

  const deleteList = useCallback(
    (listId: string) => {
      setLists((prev) => {
        const filtered = prev.filter((l) => l.id !== listId);
        if (filtered.length === 0) {
          const defaultList: ShoppingListData = {
            id: crypto.randomUUID(),
            name: 'My List',
            emoji: '🛒',
            items: [],
            createdAt: Date.now(),
            updatedAt: Date.now(),
            budget: 0,
            color: 'bg-white/10',
          };
          setActiveListId(defaultList.id);
          return [defaultList];
        }
        if (activeListId === listId) {
          setActiveListId(filtered[0].id);
        }
        return filtered;
      });
      pushFeedback('List deleted', 'info');
    },
    [activeListId, pushFeedback]
  );

  const switchList = useCallback((listId: string) => {
    // Save current items to current list
    setLists((prev) =>
      prev.map((l) =>
        l.id === activeListId
          ? { ...l, items: itemsRef.current, updatedAt: Date.now() }
          : l
      )
    );
    // Load new list's items
    setActiveListId(listId);
    const targetList = lists.find((l) => l.id === listId);
    if (targetList) {
      setItems(targetList.items);
    }
  }, [activeListId, lists]);

  const renameList = useCallback(
    (listId: string, name: string) => {
      setLists((prev) =>
        prev.map((l) => (l.id === listId ? { ...l, name } : l))
      );
      pushFeedback('List renamed', 'success');
    },
    [pushFeedback]
  );

  // ── Selection ──
  const toggleSelectionMode = useCallback(() => {
    setSelectionMode((prev) => !prev);
    setSelectedItems(new Set());
  }, []);

  const toggleItemSelection = useCallback((cartId: string) => {
    setSelectedItems((prev) => {
      const next = new Set(prev);
      if (next.has(cartId)) next.delete(cartId);
      else next.add(cartId);
      return next;
    });
  }, []);

  const selectAllItems = useCallback(() => {
    setSelectedItems(new Set(itemsRef.current.map((i) => i.cartId)));
  }, []);

  const deselectAllItems = useCallback(() => {
    setSelectedItems(new Set());
  }, []);

  const bulkDelete = useCallback(() => {
    pushUndo(itemsRef.current);
    setItems((prev) => prev.filter((i) => !selectedItems.has(i.cartId)));
    pushFeedback(`Removed ${selectedItems.size} items`, 'info');
    setSelectionMode(false);
    setSelectedItems(new Set());
  }, [selectedItems, pushFeedback, pushUndo]);

  const bulkComplete = useCallback(() => {
    pushUndo(itemsRef.current);
    setItems((prev) =>
      prev.map((i) =>
        selectedItems.has(i.cartId) ? { ...i, completed: true } : i
      )
    );
    pushFeedback(`Marked ${selectedItems.size} items complete`, 'success');
    setSelectionMode(false);
    setSelectedItems(new Set());
  }, [selectedItems, pushFeedback, pushUndo]);

  // ── Templates ──
  const applyTemplate = useCallback(
    (templateId: string) => {
      const template = TEMPLATES[templateId];
      if (!template) return;
      template.items.forEach((itemName) => {
        const product = findProductByAlias(itemName);
        if (product) {
          addItem(product, 1);
        }
      });
      pushFeedback(`Applied template: ${template.name}`, 'success');
      setActiveView('list');
    },
    [addItem, pushFeedback]
  );

  // ── Export ──
  const exportList = useCallback(
    (format: 'text' | 'json' | 'csv') => {
      if (format === 'json') {
        return JSON.stringify(
          items.map((i) => ({
            name: i.product.name,
            quantity: i.quantity,
            price: i.product.price,
            completed: i.completed,
          })),
          null,
          2
        );
      }
      if (format === 'csv') {
        const header = 'Name,Quantity,Price,Completed';
        const rows = items.map(
          (i) =>
            `"${i.product.name}",${i.quantity},${i.product.price},${i.completed}`
        );
        return [header, ...rows].join('\n');
      }
      // Text format
      const lines = items.map((i) => {
        const check = i.completed ? 'x' : ' ';
        const price =
          i.product.price > 0
            ? ` ($${(i.product.price * i.quantity).toFixed(2)})`
            : '';
        return `[${check}] ${i.product.emoji} ${i.product.name} x${i.quantity}${price}`;
      });
      return `Shopping List\n${'='.repeat(40)}\n${lines.join('\n')}`;
    },
    [items]
  );

  // ── Onboarding ──
  const dismissOnboarding = useCallback(() => {
    setShowOnboarding(false);
    localStorage.setItem(LS_ONBOARDING_KEY, 'done');
  }, []);

  // ── Analytics ──
  const getAnalytics = useCallback(() => {
    const history = loadHistory();
    const totalSpent = items.reduce(
      (sum, i) => sum + i.product.price * i.quantity,
      0
    );
    const topItems = history
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
      .map((h) => {
        const product = productsDB.find((p) => p.id === h.productId);
        return { name: product?.name || 'Unknown', count: h.count };
      });
    const categoryBreakdown: Record<string, number> = {};
    items.forEach((i) => {
      const cat = i.product.category;
      categoryBreakdown[cat] =
        (categoryBreakdown[cat] || 0) + i.product.price * i.quantity;
    });
    return {
      totalSpent,
      topItems,
      categoryBreakdown: Object.entries(categoryBreakdown).map(
        ([category, total]) => ({ category, total })
      ),
    };
  }, [items]);

  // ── Theme helper ──
  const setTheme = useCallback((newTheme: Theme) => {
    setThemeState(newTheme);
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
    lists,
    activeListId,
    sortMode,
    budget,
    theme,
    resolvedTheme,
    undoStack,
    redoStack,
    recurringItems,
    selectionMode,
    selectedItems,
    showOnboarding,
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
    createList,
    deleteList,
    switchList,
    renameList,
    setSortMode,
    setBudget,
    setTheme,
    undo,
    redo,
    addRecurring: (productId, interval, quantity = 1) => {
      setRecurringItems((prev) => {
        const existing = prev.find((r) => r.productId === productId);
        if (existing) {
          return prev.map((r) =>
            r.productId === productId ? { ...r, interval, quantity } : r
          );
        }
        return [...prev, { productId, interval, lastAdded: Date.now(), quantity }];
      });
      pushFeedback('Recurring item added', 'success');
    },
    removeRecurring: (productId) => {
      setRecurringItems((prev) => prev.filter((r) => r.productId !== productId));
      pushFeedback('Recurring item removed', 'info');
    },
    toggleSelectionMode,
    toggleItemSelection,
    selectAllItems,
    deselectAllItems,
    bulkDelete,
    bulkComplete,
    applyTemplate,
    exportList,
    dismissOnboarding,
    getAnalytics,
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
