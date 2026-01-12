'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Fingerprint, Github, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Header() {
  return (
    <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Fingerprint className="w-8 h-8 text-blue-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold gradient-text">LLMmap Detective</h1>
              <p className="text-xs text-slate-500">LLM Fingerprinting Service</p>
            </div>
          </motion.div>

          {/* Navigation */}
          <motion.nav
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4"
          >
            <Button variant="ghost" size="sm" asChild>
              <a
                href="https://arxiv.org/abs/2407.15847"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4" />
                <span className="hidden sm:inline">Paper</span>
              </a>
            </Button>
            <Button variant="ghost" size="sm" asChild>
              <a
                href="https://github.com/pasquini-dario/LLMmap"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2"
              >
                <Github className="w-4 h-4" />
                <span className="hidden sm:inline">GitHub</span>
              </a>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <a href="/docs" className="flex items-center gap-2">
                API Docs
              </a>
            </Button>
          </motion.nav>
        </div>
      </div>
    </header>
  );
}
