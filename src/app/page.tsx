import { ShoppingList } from '@/components/ShoppingList';
import { CommandBar } from '@/components/CommandBar';
import { Suggestions } from '@/components/Suggestions';
import { FeedbackToast } from '@/components/FeedbackToast';
import { SearchPanel } from '@/components/SearchPanel';
import { Mic, ShoppingCart } from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen max-w-lg mx-auto relative px-4 pt-14 pb-28">
      <FeedbackToast />
      <SearchPanel />

      {/* ── Header ── */}
      <header className="mb-8">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-2xl font-bold tracking-tight text-white/95">
            VoiceCart
          </h1>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.06]">
            <Mic className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-xs text-white/40 font-medium">Voice Enabled</span>
          </div>
        </div>
        <p className="text-sm text-white/25">
          Smart shopping list powered by voice
        </p>
      </header>

      {/* ── Quick Commands ── */}
      <div className="mb-6 flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        {[
          { label: 'Add milk', emoji: '🥛' },
          { label: 'Find cheese', emoji: '🧀' },
          { label: 'Buy bananas', emoji: '🍌' },
          { label: 'Get eggs', emoji: '🥚' },
        ].map((cmd) => (
          <QuickChip key={cmd.label} label={cmd.label} emoji={cmd.emoji} />
        ))}
      </div>

      {/* ── Suggestions ── */}
      <Suggestions />

      {/* ── Shopping List ── */}
      <ShoppingList />

      {/* ── Command Bar ── */}
      <CommandBar />
    </main>
  );
}

function QuickChip({ label, emoji }: { label: string; emoji: string }) {
  // This is a server component wrapper — the actual click handling
  // needs to be in a client component. Let's make it a simple visual for now
  // and wrap it with the client component below.
  return <QuickChipClient label={label} emoji={emoji} />;
}

// Client component for interactivity
import { QuickChipClient } from '@/components/QuickChipClient';
