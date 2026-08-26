'use client';

import React, { useState } from 'react';
import { useShopping } from '@/context/ShoppingContext';
import { Mic, Type, Sparkles, ShoppingCart, ArrowRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const STEPS = [
  {
    icon: Mic,
    title: 'Voice Commands',
    description: 'Tap the mic and speak naturally. Try "Add 2 bottles of milk" or "Find cheese under $5"',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
  },
  {
    icon: Type,
    title: 'Text Input',
    description: 'Type commands directly in the input bar. Perfect when voice isn\'t available.',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
  },
  {
    icon: Sparkles,
    title: 'Smart Suggestions',
    description: 'We suggest items based on what you add, your history, and what\'s in season.',
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
  },
  {
    icon: ShoppingCart,
    title: 'Organize Lists',
    description: 'Items are auto-categorized. Create multiple lists for different occasions.',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
  },
];

export function Onboarding() {
  const { showOnboarding, dismissOnboarding } = useShopping();
  const [step, setStep] = useState(0);

  if (!showOnboarding) return null;

  const currentStep = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] bg-[#050507]/95 backdrop-blur-xl flex items-center justify-center px-6"
      >
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="w-full max-w-sm"
        >
          {/* Skip button */}
          <button
            onClick={dismissOnboarding}
            className="absolute top-6 right-6 p-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] transition-colors"
          >
            <X className="w-4 h-4 text-white/40" />
          </button>

          {/* Step indicator */}
          <div className="flex justify-center gap-2 mb-8">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={`h-1 rounded-full transition-all duration-300 ${
                  i === step
                    ? 'w-8 bg-white/60'
                    : i < step
                    ? 'w-2 bg-white/30'
                    : 'w-2 bg-white/10'
                }`}
              />
            ))}
          </div>

          {/* Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="text-center mb-10"
            >
              <div
                className={`w-16 h-16 rounded-2xl ${currentStep.bg} flex items-center justify-center mx-auto mb-5`}
              >
                <currentStep.icon className={`w-8 h-8 ${currentStep.color}`} />
              </div>
              <h2 className="text-xl font-bold text-white/90 mb-2">
                {currentStep.title}
              </h2>
              <p className="text-sm text-white/40 leading-relaxed">
                {currentStep.description}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Actions */}
          <div className="flex gap-3">
            {step > 0 && (
              <button
                onClick={() => setStep(step - 1)}
                className="flex-1 py-3 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white/60 hover:bg-white/[0.1] transition-colors"
              >
                Back
              </button>
            )}
            <button
              onClick={() => {
                if (isLast) {
                  dismissOnboarding();
                } else {
                  setStep(step + 1);
                }
              }}
              className="flex-1 py-3 rounded-xl bg-white/[0.1] border border-white/[0.15] text-sm text-white/90 hover:bg-white/[0.15] transition-colors flex items-center justify-center gap-2"
            >
              {isLast ? 'Get Started' : 'Next'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Skip */}
          {!isLast && (
            <button
              onClick={dismissOnboarding}
              className="w-full mt-4 py-2 text-xs text-white/30 hover:text-white/50 transition-colors"
            >
              Skip tutorial
            </button>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
