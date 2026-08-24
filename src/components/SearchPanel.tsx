'use client';

import React from 'react';
import { useShopping } from '@/context/ShoppingContext';
import { Plus, ArrowLeft, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { categoryMeta, Category } from '@/data/products';

export function SearchPanel() {
  const { searchResults, searchQuery, addItem, clearSearch, activeView } = useShopping();

  return (
    <AnimatePresence>
      {activeView === 'search' && (
        <motion.div
          initial={{ opacity: 0, y: '100%' }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          className="fixed inset-0 z-40 bg-[#0a0a0f]/98 backdrop-blur-2xl overflow-y-auto"
        >
          <div className="max-w-lg mx-auto px-4 py-6">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
              <button
                onClick={clearSearch}
                className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/[0.08] flex items-center justify-center hover:bg-white/[0.1] transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-white/60" />
              </button>
              <div className="flex-1">
                <h2 className="text-lg font-bold text-white/90">Search Results</h2>
                {searchQuery && (
                  <p className="text-xs text-white/30 mt-0.5">
                    for &ldquo;{searchQuery}&rdquo; · {searchResults.length} found
                  </p>
                )}
              </div>
            </div>

            {/* Results */}
            {searchResults.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Search className="w-12 h-12 text-white/10 mb-4" />
                <p className="text-white/30 text-sm">No products found</p>
                <p className="text-white/15 text-xs mt-1">Try a different search term</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                {searchResults.map((product) => {
                  const meta = categoryMeta[product.category as Category] || categoryMeta['Other'];
                  return (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="group bg-white/[0.04] border border-white/[0.06] rounded-2xl p-4 hover:bg-white/[0.07] hover:border-white/[0.1] transition-all"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <span className="text-2xl">{product.emoji}</span>
                        <button
                          onClick={() => addItem(product, 1)}
                          className="w-8 h-8 rounded-xl bg-white/[0.06] group-hover:bg-emerald-500/20 flex items-center justify-center transition-colors"
                        >
                          <Plus className="w-4 h-4 text-white/40 group-hover:text-emerald-400 transition-colors" />
                        </button>
                      </div>
                      <p className="text-sm font-medium text-white/80 mb-1 truncate">{product.name}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-white/30">${product.price.toFixed(2)}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${meta.bg} ${meta.color} border ${meta.border}`}>
                          {product.category}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
