'use client';

import { ShoppingList } from '@/components/ShoppingList';
import { CommandBar } from '@/components/CommandBar';
import { Suggestions } from '@/components/Suggestions';
import { FeedbackToast } from '@/components/FeedbackToast';
import { SearchPanel } from '@/components/SearchPanel';
import { SettingsPanel } from '@/components/SettingsPanel';
import { TemplatesPanel } from '@/components/TemplatesPanel';
import { AnalyticsPanel } from '@/components/AnalyticsPanel';
import { Onboarding } from '@/components/Onboarding';
import { QuickChipClient } from '@/components/QuickChipClient';
import { Mic, ShoppingCart, Layers } from 'lucide-react';
import { useShopping } from '@/context/ShoppingContext';

export default function Home() {
  const { activeView, items, budget } = useShopping();

  const total = items
    .filter((i) => !i.completed)
    .reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  return (
    <main className="min-h-screen max-w-lg mx-auto relative px-4 pt-14 pb-28">
      <FeedbackToast />
      <SearchPanel />
      <Onboarding />

      {/* ── Header ── */}
      <header className="mb-8">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-2xl font-bold tracking-tight text-white/95">
            VoiceCart
          </h1>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.06]">
            <Mic className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-xs text-white/40 font-medium">
              Voice Enabled
            </span>
          </div>
        </div>
        <p className="text-sm text-white/25">
          Smart shopping list powered by voice
        </p>
      </header>

      {/* ── Budget Progress ── */}
      {budget > 0 && items.length > 0 && (
        <div className="mb-6 bg-white/[0.03] border border-white/[0.06] rounded-2xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-white/40">Budget</span>
            <span
              className={`text-sm font-semibold ${
                total > budget ? 'text-red-400' : 'text-white/60'
              }`}
            >
              ${total.toFixed(2)} / ${budget.toFixed(2)}
            </span>
          </div>
          <div className="h-1.5 bg-white/[0.04] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                total > budget ? 'bg-red-500/60' : 'bg-emerald-500/60'
              }`}
              style={{
                width: `${Math.min((total / budget) * 100, 100)}%`,
              }}
            />
          </div>
          {total > budget && (
            <p className="text-xs text-red-400 mt-2">
              Over budget by ${(total - budget).toFixed(2)}!
            </p>
          )}
        </div>
      )}

      {/* ── Quick Commands ── */}
      {activeView === 'list' && (
        <div className="mb-6 flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {[
            { label: 'Add milk', emoji: '🥛' },
            { label: 'Find cheese', emoji: '🧀' },
            { label: 'Buy bananas', emoji: '🍌' },
            { label: 'Get eggs', emoji: '🥚' },
            { label: 'Add pasta', emoji: '🍝' },
            { label: 'Find chicken', emoji: '🍗' },
          ].map((cmd) => (
            <QuickChip key={cmd.label} label={cmd.label} emoji={cmd.emoji} />
          ))}
        </div>
      )}

      {/* ── Main Content ── */}
      {activeView === 'list' && (
        <>
          <Suggestions />
          <ShoppingList />
        </>
      )}

      {activeView === 'settings' && <SettingsPanel />}
      {activeView === 'templates' && <TemplatesPanel />}
      {activeView === 'analytics' && <AnalyticsPanel />}

      {/* ── Command Bar ── */}
      <CommandBar />
    </main>
  );
}

function QuickChip({ label, emoji }: { label: string; emoji: string }) {
  return <QuickChipClient label={label} emoji={emoji} />;
}
