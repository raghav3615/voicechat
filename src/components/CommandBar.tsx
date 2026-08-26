'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  Send,
  Globe,
  ChevronDown,
  Settings,
  BarChart3,
  Layout,
  Undo2,
  Redo2,
} from 'lucide-react';
import { useShopping } from '@/context/ShoppingContext';
import { motion, AnimatePresence } from 'framer-motion';

const LANGUAGES = [
  { code: 'en-US', label: 'English', flag: '🇺🇸' },
  { code: 'es-ES', label: 'Espanol', flag: '🇪🇸' },
  { code: 'fr-FR', label: 'Francais', flag: '🇫🇷' },
  { code: 'de-DE', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'hi-IN', label: 'Hindi', flag: '🇮🇳' },
  { code: 'ja-JP', label: 'Japanese', flag: '🇯🇵' },
  { code: 'zh-CN', label: 'Chinese', flag: '🇨🇳' },
  { code: 'pt-BR', label: 'Portuguese', flag: '🇧🇷' },
  { code: 'ar-SA', label: 'Arabic', flag: '🇸🇦' },
];

export function CommandBar() {
  const {
    isListening,
    isProcessing,
    startListening,
    stopListening,
    transcript,
    processCommand,
    speechSupported,
    selectedLanguage,
    setLanguage,
    activeView,
    setActiveView,
    undo,
    redo,
    undoStack,
    redoStack,
  } = useShopping();

  const [text, setText] = useState('');
  const [showLangPicker, setShowLangPicker] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  // Close lang picker on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setShowLangPicker(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Ctrl+Z = Undo
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      }
      // Ctrl+Y or Ctrl+Shift+Z = Redo
      if (
        ((e.ctrlKey || e.metaKey) && e.key === 'y') ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'z')
      ) {
        e.preventDefault();
        redo();
      }
      // / = Focus input
      if (e.key === '/' && !e.ctrlKey && !e.metaKey) {
        const activeTag = document.activeElement?.tagName;
        if (activeTag !== 'INPUT' && activeTag !== 'TEXTAREA') {
          e.preventDefault();
          inputRef.current?.focus();
        }
      }
      // Escape = Close panels
      if (e.key === 'Escape') {
        if (activeView !== 'list') {
          setActiveView('list');
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, activeView, setActiveView]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    processCommand(text.trim());
    setText('');
  };

  const currentLang =
    LANGUAGES.find((l) => l.code === selectedLanguage) || LANGUAGES[0];

  return (
    <div className="fixed bottom-0 inset-x-0 z-50">
      {/* Transcript / Processing bubble */}
      <AnimatePresence>
        {(isListening || isProcessing) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="flex justify-center mb-3 px-4"
          >
            <div className="bg-white/[0.08] backdrop-blur-2xl border border-white/[0.1] rounded-2xl px-5 py-2.5 max-w-[90%]">
              <div className="flex items-center gap-2">
                {isProcessing ? (
                  <>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-sm text-white/70 font-medium">
                      Processing...
                    </span>
                  </>
                ) : (
                  <>
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                    </span>
                    <span className="text-sm text-white/70 font-medium">
                      {transcript || 'Listening...'}
                    </span>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main bar */}
      <div className="bg-[#0a0a0f]/80 backdrop-blur-2xl border-t border-white/[0.06] px-4 py-3 safe-bottom">
        <div className="max-w-lg mx-auto">
          {/* Quick action buttons */}
          <div className="flex items-center gap-1 mb-2 px-1">
            <NavButton
              icon={BarChart3}
              active={activeView === 'analytics'}
              onClick={() =>
                setActiveView(activeView === 'analytics' ? 'list' : 'analytics')
              }
              tooltip="Analytics"
            />
            <NavButton
              icon={Layout}
              active={activeView === 'templates'}
              onClick={() =>
                setActiveView(activeView === 'templates' ? 'list' : 'templates')
              }
              tooltip="Templates"
            />
            <NavButton
              icon={Settings}
              active={activeView === 'settings'}
              onClick={() =>
                setActiveView(activeView === 'settings' ? 'list' : 'settings')
              }
              tooltip="Settings"
            />
            <div className="flex-1" />
            <button
              onClick={undo}
              disabled={undoStack.length === 0}
              className="p-2 rounded-lg text-white/30 hover:text-white/60 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              onClick={redo}
              disabled={redoStack.length === 0}
              className="p-2 rounded-lg text-white/30 hover:text-white/60 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            {/* Language picker */}
            <div className="relative" ref={langRef}>
              <button
                type="button"
                onClick={() => setShowLangPicker(!showLangPicker)}
                className="flex items-center gap-1 px-2 py-2 rounded-xl bg-white/[0.04] border border-white/[0.06] hover:bg-white/[0.08] transition-colors text-xs"
              >
                <span>{currentLang.flag}</span>
                <ChevronDown className="w-3 h-3 text-white/30" />
              </button>

              <AnimatePresence>
                {showLangPicker && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute bottom-12 left-0 bg-[#141420] border border-white/[0.08] rounded-2xl p-1.5 min-w-[160px] shadow-2xl"
                  >
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => {
                          setLanguage(lang.code);
                          setShowLangPicker(false);
                        }}
                        className={`flex items-center gap-2 w-full px-3 py-2 rounded-xl text-sm transition-colors ${
                          selectedLanguage === lang.code
                            ? 'bg-white/[0.08] text-white'
                            : 'text-white/50 hover:bg-white/[0.04] hover:text-white/80'
                        }`}
                      >
                        <span>{lang.flag}</span>
                        <span>{lang.label}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Text input */}
            <div className="flex-1 relative">
              <input
                ref={inputRef}
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={
                  isListening
                    ? 'Listening...'
                    : 'Type: Add milk, Find cheese under $5...'
                }
                className="w-full bg-white/[0.04] border border-white/[0.06] rounded-2xl pl-4 pr-10 py-2.5 text-sm text-white placeholder-white/25 outline-none focus:border-white/[0.15] focus:bg-white/[0.06] transition-all"
              />
              {text.trim() && (
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 transition-colors"
                >
                  <Send className="w-3.5 h-3.5 text-emerald-400" />
                </button>
              )}
            </div>

            {/* Mic button */}
            <button
              type="button"
              onClick={() => {
                if (isListening) {
                  stopListening();
                } else {
                  startListening();
                }
              }}
              className={`relative w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 shrink-0 ${
                isListening
                  ? 'bg-red-500/20 border border-red-500/30 shadow-lg shadow-red-500/10'
                  : 'bg-white/[0.06] border border-white/[0.08] hover:bg-white/[0.1]'
              }`}
            >
              <Mic
                className={`w-5 h-5 transition-colors ${
                  isListening ? 'text-red-400' : 'text-white/50'
                }`}
              />
              {isListening && (
                <motion.span
                  className="absolute inset-0 rounded-2xl border-2 border-red-500/30"
                  animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function NavButton({
  icon: Icon,
  active,
  onClick,
  tooltip,
}: {
  icon: React.ElementType;
  active: boolean;
  onClick: () => void;
  tooltip: string;
}) {
  return (
    <button
      onClick={onClick}
      title={tooltip}
      className={`p-2 rounded-lg transition-colors ${
        active
          ? 'bg-white/[0.1] text-white/80'
          : 'text-white/30 hover:text-white/60 hover:bg-white/[0.04]'
      }`}
    >
      <Icon className="w-4 h-4" />
    </button>
  );
}
