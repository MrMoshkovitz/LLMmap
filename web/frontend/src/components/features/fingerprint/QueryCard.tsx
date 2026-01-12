'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface QueryCardProps {
  index: number;
  queryText: string;
  description: string;
  answer: string;
  isActive: boolean;
  isCompleted: boolean;
  onAnswerChange: (answer: string) => void;
  onNext: () => void;
  onPrevious: () => void;
  isFirst: boolean;
  isLast: boolean;
  totalQueries: number;
}

export function QueryCard({
  index,
  queryText,
  description,
  answer,
  isActive,
  isCompleted,
  onAnswerChange,
  onNext,
  onPrevious,
  isFirst,
  isLast,
  totalQueries,
}: QueryCardProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(queryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={cn(
        'query-card rounded-xl p-6',
        isActive && 'active',
        isCompleted && !isActive && 'completed'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'w-10 h-10 rounded-full flex items-center justify-center font-mono font-bold',
              isCompleted
                ? 'bg-green-500/20 text-green-400'
                : isActive
                  ? 'bg-blue-500/20 text-blue-400'
                  : 'bg-slate-700/50 text-slate-400'
            )}
          >
            {index + 1}
          </div>
          <div>
            <h3 className="font-semibold text-white">Query {index + 1} of {totalQueries}</h3>
            <p className="text-sm text-slate-400">{description}</p>
          </div>
        </div>
        {isCompleted && (
          <div className="flex items-center gap-2 text-green-400 text-sm">
            <Check className="w-4 h-4" />
            <span>Answered</span>
          </div>
        )}
      </div>

      {/* Query Text */}
      <div className="relative mb-4">
        <div className="code-block p-4 pr-12">
          <pre className="whitespace-pre-wrap text-slate-300 text-sm">
            {queryText}
          </pre>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 text-slate-400 hover:text-white"
          onClick={handleCopy}
        >
          {copied ? (
            <Check className="w-4 h-4 text-green-400" />
          ) : (
            <Copy className="w-4 h-4" />
          )}
        </Button>
      </div>

      {/* Answer Input */}
      <div className="mb-4">
        <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
          <MessageSquare className="w-4 h-4" />
          LLM Response
        </label>
        <textarea
          value={answer}
          onChange={(e) => onAnswerChange(e.target.value)}
          placeholder="Paste the LLM's response here..."
          className="w-full h-32 px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 resize-none"
        />
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={onPrevious}
          disabled={isFirst}
          className="border-slate-700 hover:bg-slate-800"
        >
          Previous
        </Button>
        <Button
          variant="glow"
          onClick={onNext}
          disabled={!answer.trim()}
        >
          {isLast ? 'Complete' : 'Next Query'}
        </Button>
      </div>
    </motion.div>
  );
}
