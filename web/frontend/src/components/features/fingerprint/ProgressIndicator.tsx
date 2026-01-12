'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProgressIndicatorProps {
  currentStep: number;
  totalSteps: number;
  completedSteps: number[];
}

export function ProgressIndicator({
  currentStep,
  totalSteps,
  completedSteps,
}: ProgressIndicatorProps) {
  const progress = (completedSteps.length / totalSteps) * 100;

  return (
    <div className="w-full">
      {/* Progress Bar */}
      <div className="relative h-2 bg-slate-800 rounded-full overflow-hidden mb-4">
        <motion.div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-500 to-purple-500"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Step Indicators */}
      <div className="flex justify-between">
        {Array.from({ length: totalSteps }).map((_, i) => {
          const isCompleted = completedSteps.includes(i);
          const isCurrent = i === currentStep;

          return (
            <div key={i} className="flex flex-col items-center">
              <motion.div
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all',
                  isCompleted
                    ? 'bg-green-500 text-white'
                    : isCurrent
                      ? 'bg-blue-500 text-white ring-4 ring-blue-500/30'
                      : 'bg-slate-800 text-slate-500'
                )}
                animate={
                  isCurrent
                    ? {
                        scale: [1, 1.1, 1],
                      }
                    : {}
                }
                transition={{
                  duration: 1,
                  repeat: isCurrent ? Infinity : 0,
                }}
              >
                {isCompleted ? <Check className="w-4 h-4" /> : i + 1}
              </motion.div>
              <span className="text-xs text-slate-500 mt-1">Q{i + 1}</span>
            </div>
          );
        })}
      </div>

      {/* Status Text */}
      <div className="text-center mt-4">
        <span className="text-sm text-slate-400">
          {completedSteps.length} of {totalSteps} queries completed
        </span>
      </div>
    </div>
  );
}
