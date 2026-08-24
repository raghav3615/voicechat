'use client';

import { useShopping } from '@/context/ShoppingContext';

export function QuickChipClient({ label, emoji }: { label: string; emoji: string }) {
  const { processCommand } = useShopping();

  return (
    <button
      onClick={() => processCommand(label)}
      className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.06] hover:bg-white/[0.08] hover:border-white/[0.1] transition-all text-xs text-white/50 hover:text-white/70"
    >
      <span>{emoji}</span>
      <span>{label}</span>
    </button>
  );
}
