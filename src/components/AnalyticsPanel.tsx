'use client';

import React from 'react';
import { useShopping } from '@/context/ShoppingContext';
import { categoryMeta, Category } from '@/data/products';
import {
  ArrowLeft,
  TrendingUp,
  ShoppingCart,
  DollarSign,
  BarChart3,
} from 'lucide-react';
import { motion } from 'framer-motion';

export function AnalyticsPanel() {
  const { activeView, setActiveView, items, getAnalytics } = useShopping();

  if (activeView !== 'analytics') return null;

  const analytics = getAnalytics();
  const total = items
    .filter((i) => !i.completed)
    .reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const completedCount = items.filter((i) => i.completed).length;
  const categoryCount = analytics.categoryBreakdown.length;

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
        <h1 className="text-xl font-bold text-white/90">Analytics</h1>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <StatCard
          icon={ShoppingCart}
          label="Total Items"
          value={items.length.toString()}
          color="text-emerald-400"
        />
        <StatCard
          icon={DollarSign}
          label="Est. Total"
          value={`$${total.toFixed(2)}`}
          color="text-blue-400"
        />
        <StatCard
          icon={TrendingUp}
          label="Completed"
          value={completedCount.toString()}
          color="text-purple-400"
        />
        <StatCard
          icon={BarChart3}
          label="Categories"
          value={categoryCount.toString()}
          color="text-amber-400"
        />
      </div>

      {/* Top Items */}
      {analytics.topItems.length > 0 && (
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-4 mb-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white/30 mb-3">
            Most Bought Items
          </h3>
          <div className="space-y-2">
            {analytics.topItems.map((item, idx) => (
              <div key={item.name} className="flex items-center gap-3">
                <span className="text-xs text-white/20 w-4">{idx + 1}</span>
                <div className="flex-1">
                  <p className="text-sm text-white/70">{item.name}</p>
                </div>
                <span className="text-xs text-white/40">{item.count}x</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category Breakdown */}
      {analytics.categoryBreakdown.length > 0 && (
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white/30 mb-3">
            Spending by Category
          </h3>
          <div className="space-y-3">
            {analytics.categoryBreakdown
              .sort((a, b) => b.total - a.total)
              .map(({ category, total: catTotal }) => {
                const meta =
                  categoryMeta[category as Category] || categoryMeta['Other'];
                const maxTotal = Math.max(
                  ...analytics.categoryBreakdown.map((c) => c.total)
                );
                const percentage = maxTotal > 0 ? (catTotal / maxTotal) * 100 : 0;

                return (
                  <div key={category}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-2 h-2 rounded-full ${meta.bg} ${meta.border} border`}
                        />
                        <span className="text-sm text-white/60">{category}</span>
                      </div>
                      <span className="text-xs text-white/40">
                        ${catTotal.toFixed(2)}
                      </span>
                    </div>
                    <div className="h-1.5 bg-white/[0.04] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className={`h-full rounded-full ${meta.bg.replace('/10', '/40')}`}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Empty State */}
      {items.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <BarChart3 className="w-12 h-12 text-white/10 mb-4" />
          <p className="text-white/30 text-sm">No data yet</p>
          <p className="text-white/15 text-xs mt-1">
            Add items to see analytics
          </p>
        </div>
      )}
    </motion.div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-4">
      <Icon className={`w-5 h-5 ${color} mb-2`} />
      <p className="text-2xl font-bold text-white/90">{value}</p>
      <p className="text-xs text-white/30 mt-1">{label}</p>
    </div>
  );
}
