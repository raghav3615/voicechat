'use client';

import React, { useState } from 'react';
import { useShopping } from '@/context/ShoppingContext';
import {
  ArrowLeft,
  Moon,
  Sun,
  Monitor,
  Globe,
  DollarSign,
  Download,
  Upload,
  Trash2,
  ChevronRight,
  List,
  Plus,
  X,
  Undo2,
  Redo2,
  Keyboard,
  Info,
} from 'lucide-react';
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

const THEME_OPTIONS = [
  { value: 'dark' as const, icon: Moon, label: 'Dark' },
  { value: 'light' as const, icon: Sun, label: 'Light' },
  { value: 'system' as const, icon: Monitor, label: 'System' },
];

const KEYBOARD_SHORTCUTS = [
  { keys: ['Ctrl', 'Z'], action: 'Undo last action' },
  { keys: ['Ctrl', 'Y'], action: 'Redo last action' },
  { keys: ['Ctrl', 'A'], action: 'Select all items' },
  { keys: ['Delete'], action: 'Delete selected items' },
  { keys: ['Escape'], action: 'Close panel / Exit selection' },
  { keys: ['/'], action: 'Focus search input' },
  { keys: ['Ctrl', 'Shift', 'C'], action: 'Clear completed items' },
];

export function SettingsPanel() {
  const {
    activeView,
    setActiveView,
    theme,
    setTheme,
    selectedLanguage,
    setLanguage,
    budget,
    setBudget,
    exportList,
    items,
    undo,
    redo,
    undoStack,
    redoStack,
    clearList,
    clearCompleted,
    feedbacks,
  } = useShopping();

  const [budgetInput, setBudgetInput] = useState(budget.toString());
  const [showExportMenu, setShowExportMenu] = useState(false);

  if (activeView !== 'settings') return null;

  const total = items
    .filter((i) => !i.completed)
    .reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  const handleExport = (format: 'text' | 'json' | 'csv') => {
    const content = exportList(format);
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shopping-list.${format === 'json' ? 'json' : format === 'csv' ? 'csv' : 'txt'}`;
    a.click();
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  const handleCopyToClipboard = async () => {
    const content = exportList('text');
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = content;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="min-h-screen pb-28"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => setActiveView('list')}
          className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/[0.08] flex items-center justify-center hover:bg-white/[0.1] transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-white/60" />
        </button>
        <h1 className="text-xl font-bold text-white/90">Settings</h1>
      </div>

      <div className="space-y-4">
        {/* Theme */}
        <Section title="Appearance">
          <div className="flex gap-2">
            {THEME_OPTIONS.map(({ value: v, icon: Icon, label }) => (
              <button
                key={v}
                onClick={() => setTheme(v)}
                className={`flex-1 flex flex-col items-center gap-1.5 py-3 rounded-xl border transition-all ${
                  theme === v
                    ? 'bg-white/[0.1] border-white/[0.15] text-white'
                    : 'bg-white/[0.03] border-white/[0.06] text-white/40 hover:bg-white/[0.06]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-medium">{label}</span>
              </button>
            ))}
          </div>
        </Section>

        {/* Language */}
        <Section title="Voice Language">
          <div className="grid grid-cols-3 gap-2">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => setLanguage(lang.code)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm transition-all ${
                  selectedLanguage === lang.code
                    ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
                    : 'bg-white/[0.03] border-white/[0.06] text-white/50 hover:bg-white/[0.06]'
                }`}
              >
                <span>{lang.flag}</span>
                <span className="truncate">{lang.label}</span>
              </button>
            ))}
          </div>
        </Section>

        {/* Budget */}
        <Section title="Budget">
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input
                type="number"
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
                onBlur={() => setBudget(parseFloat(budgetInput) || 0)}
                placeholder="0.00"
                className="w-full bg-white/[0.04] border border-white/[0.06] rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-white/25 outline-none focus:border-white/[0.15] transition-all"
              />
            </div>
            <span className="text-sm text-white/40">
              {total > 0 && budget > 0
                ? `$${total.toFixed(2)} / $${budget.toFixed(2)}`
                : budget > 0
                ? `$${budget.toFixed(2)} limit`
                : 'No limit set'}
            </span>
          </div>
          {budget > 0 && total > budget && (
            <p className="text-xs text-red-400 mt-2">
              Over budget by ${(total - budget).toFixed(2)}!
            </p>
          )}
        </Section>

        {/* Keyboard Shortcuts */}
        <Section title="Keyboard Shortcuts">
          <div className="space-y-2">
            {KEYBOARD_SHORTCUTS.map(({ keys, action }) => (
              <div key={action} className="flex items-center justify-between py-1">
                <span className="text-sm text-white/50">{action}</span>
                <div className="flex gap-1">
                  {keys.map((key) => (
                    <kbd
                      key={key}
                      className="px-2 py-0.5 bg-white/[0.06] border border-white/[0.08] rounded text-xs text-white/60 font-mono"
                    >
                      {key}
                    </kbd>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* Quick Actions */}
        <Section title="Quick Actions">
          <div className="space-y-2">
            <ActionButton
              icon={Undo2}
              label="Undo"
              sublabel={undoStack.length === 0 ? 'Nothing to undo' : `${undoStack.length} actions`}
              onClick={undo}
              disabled={undoStack.length === 0}
            />
            <ActionButton
              icon={Redo2}
              label="Redo"
              sublabel={redoStack.length === 0 ? 'Nothing to redo' : `${redoStack.length} actions`}
              onClick={redo}
              disabled={redoStack.length === 0}
            />
            <ActionButton
              icon={Trash2}
              label="Clear Completed"
              sublabel={`${items.filter((i) => i.completed).length} items`}
              onClick={clearCompleted}
              disabled={items.filter((i) => i.completed).length === 0}
            />
            <ActionButton
              icon={Trash2}
              label="Clear All"
              sublabel={`${items.length} items`}
              onClick={clearList}
              disabled={items.length === 0}
              danger
            />
          </div>
        </Section>

        {/* Export */}
        <Section title="Export List">
          <div className="space-y-2">
            <ActionButton
              icon={Download}
              label="Copy to Clipboard"
              sublabel="Text format"
              onClick={handleCopyToClipboard}
              disabled={items.length === 0}
            />
            <ActionButton
              icon={Download}
              label="Download as Text"
              sublabel=".txt file"
              onClick={() => handleExport('text')}
              disabled={items.length === 0}
            />
            <ActionButton
              icon={Download}
              label="Download as JSON"
              sublabel=".json file"
              onClick={() => handleExport('json')}
              disabled={items.length === 0}
            />
            <ActionButton
              icon={Download}
              label="Download as CSV"
              sublabel=".csv file"
              onClick={() => handleExport('csv')}
              disabled={items.length === 0}
            />
          </div>
        </Section>

        {/* About */}
        <Section title="About">
          <div className="text-sm text-white/40 space-y-1">
            <p>VoiceCart v1.0.0</p>
            <p>A voice-powered shopping list manager</p>
          </div>
        </Section>
      </div>
    </motion.div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-4">
      <h3 className="text-xs font-bold uppercase tracking-wider text-white/30 mb-3">
        {title}
      </h3>
      {children}
    </div>
  );
}

function ActionButton({
  icon: Icon,
  label,
  sublabel,
  onClick,
  disabled,
  danger,
}: {
  icon: React.ElementType;
  label: string;
  sublabel: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all ${
        disabled
          ? 'opacity-30 cursor-not-allowed bg-white/[0.02] border-white/[0.04]'
          : danger
          ? 'bg-red-500/10 border-red-500/20 hover:bg-red-500/20 text-red-400'
          : 'bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.06] text-white/70'
      }`}
    >
      <Icon className="w-4 h-4 shrink-0" />
      <div className="flex-1 text-left">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-white/30">{sublabel}</p>
      </div>
    </button>
  );
}
