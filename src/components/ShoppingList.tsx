'use client';

import React from 'react';
import { useShopping, ShoppingItem } from '@/context/ShoppingContext';
import { categoryMeta, Category } from '@/data/products';
import { Check, Trash2, ShoppingCart, Minus, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function ItemCard({ item }: { item: ShoppingItem }) {
  const { toggleCompleted, removeItem, updateQuantity } = useShopping();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100, height: 0, marginBottom: 0 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className={`group flex items-center gap-3 p-3.5 rounded-2xl border transition-all duration-200 ${
        item.completed
          ? 'bg-white/[0.02] border-white/[0.04] opacity-50'
          : 'bg-white/[0.04] border-white/[0.06] hover:bg-white/[0.07] hover:border-white/[0.1]'
      }`}
    >
      {/* Checkbox */}
      <button
        onClick={() => toggleCompleted(item.cartId)}
        className={`w-6 h-6 rounded-lg flex items-center justify-center border-2 transition-all shrink-0 ${
          item.completed
            ? 'bg-emerald-500 border-emerald-500'
            : 'border-white/20 hover:border-emerald-400/50'
        }`}
      >
        {item.completed && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
      </button>

      {/* Emoji */}
      <span className="text-xl shrink-0">{item.product.emoji}</span>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p
          className={`text-sm font-medium truncate ${
            item.completed ? 'line-through text-white/30' : 'text-white/90'
          }`}
        >
          {item.product.name}
        </p>
        <p className="text-xs text-white/30 mt-0.5">
          {item.product.price > 0
            ? `$${(item.product.price * item.quantity).toFixed(2)}`
            : 'Custom item'}
        </p>
      </div>

      {/* Quantity Controls */}
      {!item.completed && (
        <div className="flex items-center gap-1 bg-white/[0.04] rounded-xl px-1 py-0.5 border border-white/[0.06]">
          <button
            onClick={() => updateQuantity(item.cartId, item.quantity - 1)}
            className="w-6 h-6 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors"
          >
            <Minus className="w-3 h-3 text-white/50" />
          </button>
          <span className="w-6 text-center text-sm font-semibold text-white/80">
            {item.quantity}
          </span>
          <button
            onClick={() => updateQuantity(item.cartId, item.quantity + 1)}
            className="w-6 h-6 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors"
          >
            <Plus className="w-3 h-3 text-white/50" />
          </button>
        </div>
      )}

      {/* Delete */}
      <button
        onClick={() => removeItem(item.cartId)}
        className="p-1.5 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </motion.div>
  );
}

export function ShoppingList() {
  const { items, clearCompleted } = useShopping();

  const completedCount = items.filter((i) => i.completed).length;
  const total = items
    .filter((i) => !i.completed)
    .reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-5">
          <ShoppingCart className="w-9 h-9 text-white/15" />
        </div>
        <h3 className="text-lg font-semibold text-white/40 mb-2">
          Your list is empty
        </h3>
        <p className="text-sm text-white/20 max-w-[240px]">
          Tap the mic and say "Add milk" or type a command below
        </p>
      </div>
    );
  }

  // Group by category
  const grouped: Record<string, ShoppingItem[]> = {};
  items.forEach((item) => {
    const cat = item.product.category;
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(item);
  });

  return (
    <div className="space-y-6 pb-36">
      {/* Summary bar */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-4">
          <span className="text-sm text-white/40">
            {items.length} item{items.length !== 1 ? 's' : ''}
          </span>
          {total > 0 && (
            <span className="text-sm font-semibold text-white/60">
              ≈ ${total.toFixed(2)}
            </span>
          )}
        </div>
        {completedCount > 0 && (
          <button
            onClick={clearCompleted}
            className="text-xs text-white/30 hover:text-white/50 transition-colors"
          >
            Clear done ({completedCount})
          </button>
        )}
      </div>

      {/* Grouped items */}
      {Object.entries(grouped).map(([category, catItems]) => {
        const meta = categoryMeta[category as Category] || categoryMeta['Other'];
        return (
          <div key={category}>
            <div className="flex items-center gap-2 mb-2.5 px-1">
              <div className={`w-2 h-2 rounded-full ${meta.bg} ${meta.border} border`} />
              <h3 className={`text-xs font-bold uppercase tracking-widest ${meta.color}`}>
                {category}
              </h3>
              <span className="text-xs text-white/20">({catItems.length})</span>
            </div>
            <div className="space-y-2">
              <AnimatePresence mode="popLayout">
                {catItems.map((item) => (
                  <ItemCard key={item.cartId} item={item} />
                ))}
              </AnimatePresence>
            </div>
          </div>
        );
      })}
    </div>
  );
}
