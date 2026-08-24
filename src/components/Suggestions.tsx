'use client';

import React from 'react';
import { useShopping, Suggestion } from '@/context/ShoppingContext';
import { Plus, Sparkles, TrendingUp, Leaf } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function reasonIcon(reason: string) {
  if (reason.includes('Alternative')) return <TrendingUp className="w-3 h-3" />;
  if (reason.includes('season')) return <Leaf className="w-3 h-3" />;
  return <Sparkles className="w-3 h-3" />;
}

export function Suggestions() {
  const { suggestions, addItem } = useShopping();

  if (suggestions.length === 0) return null;

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-3 px-1">
        <Sparkles className="w-4 h-4 text-amber-400" />
        <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider">
          Suggested for you
        </h2>
      </div>
      <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-hide snap-x snap-mandatory">
        <AnimatePresence mode="popLayout">
          {suggestions.map((s, i) => (
            <motion.button
              key={s.product.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => addItem(s.product, 1)}
              className="snap-start flex-shrink-0 group flex items-center gap-2.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] hover:border-white/[0.12] pl-3 pr-2 py-2 rounded-2xl transition-all duration-200"
            >
              <span className="text-lg">{s.product.emoji}</span>
              <div className="flex flex-col items-start min-w-0">
                <span className="text-sm font-medium text-white/80 whitespace-nowrap">
                  {s.product.name}
                </span>
                <span className="flex items-center gap-1 text-[10px] text-white/30">
                  {reasonIcon(s.reason)}
                  {s.reason}
                </span>
              </div>
              <div className="ml-1 w-6 h-6 rounded-lg bg-white/5 group-hover:bg-emerald-500/20 flex items-center justify-center transition-colors">
                <Plus className="w-3.5 h-3.5 text-white/40 group-hover:text-emerald-400 transition-colors" />
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
