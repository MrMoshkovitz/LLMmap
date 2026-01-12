'use client';

import React from 'react';
import { Heart, Shield, Zap } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-900/50 py-8 mt-auto">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          {/* About */}
          <div>
            <h3 className="font-semibold text-white mb-3">About LLMmap</h3>
            <p className="text-sm text-slate-400">
              LLMmap is a fingerprinting technique for identifying Large Language Models
              with over 95% accuracy using only 8 carefully crafted queries.
            </p>
          </div>

          {/* Features */}
          <div>
            <h3 className="font-semibold text-white mb-3">Features</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-400" />
                52+ supported LLM models
              </li>
              <li className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-green-400" />
                Privacy-preserving analysis
              </li>
              <li className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-red-400" />
                Open source research
              </li>
            </ul>
          </div>

          {/* Research */}
          <div>
            <h3 className="font-semibold text-white mb-3">Research</h3>
            <p className="text-sm text-slate-400 mb-2">
              Based on the paper published at USENIX Security 2025.
            </p>
            <a
              href="https://www.usenix.org/conference/usenixsecurity25/presentation/pasquini"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-400 hover:text-blue-300"
            >
              View Publication
            </a>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6 text-center">
          <p className="text-sm text-slate-500">
            LLMmap Detective - Identify the AI behind any application
          </p>
          <p className="text-xs text-slate-600 mt-2">
            Built with Next.js, FastAPI, and PyTorch
          </p>
        </div>
      </div>
    </footer>
  );
}
