'use client';

import React from 'react';
import { useShopping } from '@/context/ShoppingContext';
import { TEMPLATES, findProductByAlias } from '@/data/products';
import { ArrowLeft, Check } from 'lucide-react';
import { motion } from 'framer-motion';

export function TemplatesPanel() {
  const { activeView, setActiveView, applyTemplate, items } = useShopping();

  if (activeView !== 'templates') return null;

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
        <div>
          <h1 className="text-xl font-bold text-white/90">Templates</h1>
          <p className="text-xs text-white/30">Quickly add a pre-made list</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {Object.entries(TEMPLATES).map(([id, template]) => {
          const alreadyAdded = template.items.every((itemName) => {
            const product = findProductByAlias(itemName);
            return product && items.some((i) => i.product.id === product.id);
          });

          return (
            <motion.button
              key={id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => applyTemplate(id)}
              className={`relative p-4 rounded-2xl border text-left transition-all ${
                alreadyAdded
                  ? 'bg-emerald-500/10 border-emerald-500/20'
                  : 'bg-white/[0.04] border-white/[0.06] hover:bg-white/[0.08] hover:border-white/[0.1]'
              }`}
            >
              {alreadyAdded && (
                <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                </div>
              )}
              <span className="text-3xl mb-2 block">{template.emoji}</span>
              <h3 className="text-sm font-semibold text-white/80 mb-1">
                {template.name}
              </h3>
              <p className="text-xs text-white/30">
                {template.items.length} items
              </p>
              <div className="mt-2 flex flex-wrap gap-1">
                {template.items.slice(0, 4).map((item) => (
                  <span
                    key={item}
                    className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.06] text-white/40"
                  >
                    {item}
                  </span>
                ))}
                {template.items.length > 4 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.06] text-white/40">
                    +{template.items.length - 4}
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
