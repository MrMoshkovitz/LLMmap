'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Fingerprint, Cpu, Target, Zap, Shield, BarChart3 } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FingerprintWizard } from '@/components/features/fingerprint/FingerprintWizard';
import { Card, CardContent } from '@/components/ui/card';

const features = [
  {
    icon: Target,
    title: '95%+ Accuracy',
    description: 'Identify 52+ LLM models with high precision',
    color: 'text-green-400',
  },
  {
    icon: Zap,
    title: 'Only 8 Queries',
    description: 'Minimal interactions for maximum results',
    color: 'text-yellow-400',
  },
  {
    icon: Shield,
    title: 'Robust Detection',
    description: 'Works through RAG, prompts, and wrappers',
    color: 'text-blue-400',
  },
  {
    icon: BarChart3,
    title: 'Confidence Scores',
    description: 'Detailed predictions with certainty levels',
    color: 'text-purple-400',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-12 md:py-20 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 via-transparent to-transparent" />
          <div className="container mx-auto px-4 relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center max-w-4xl mx-auto mb-12"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/10 rounded-full border border-blue-500/20 mb-6">
                <Cpu className="w-4 h-4 text-blue-400" />
                <span className="text-sm text-blue-400">USENIX Security 2025</span>
              </div>

              <h1 className="text-4xl md:text-6xl font-bold mb-6">
                <span className="gradient-text">Identify the LLM</span>
                <br />
                <span className="text-white">Behind Any AI Application</span>
              </h1>

              <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto">
                LLMmap Detective uses behavioral fingerprinting to identify the exact
                Large Language Model powering any AI application with just 8 queries.
              </p>
            </motion.div>

            {/* Feature Cards */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mb-16"
            >
              {features.map((feature, i) => (
                <Card key={feature.title} className="card-hover bg-slate-900/50">
                  <CardContent className="p-4 text-center">
                    <feature.icon className={`w-8 h-8 mx-auto mb-2 ${feature.color}`} />
                    <h3 className="font-semibold text-white text-sm mb-1">
                      {feature.title}
                    </h3>
                    <p className="text-xs text-slate-500">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Main Fingerprint Section */}
        <section className="py-12 relative">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-center mb-8"
            >
              <div className="inline-flex items-center gap-2 mb-4">
                <Fingerprint className="w-6 h-6 text-blue-400" />
                <h2 className="text-2xl font-bold text-white">Start Fingerprinting</h2>
              </div>
              <p className="text-slate-400 max-w-xl mx-auto">
                Send each query to your target LLM, paste the responses below, and
                discover which model is being used.
              </p>
            </motion.div>

            <FingerprintWizard />
          </div>
        </section>

        {/* How It Works */}
        <section className="py-16 bg-slate-900/30">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl font-bold text-white text-center mb-12">
              How It Works
            </h2>

            <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="w-16 h-16 bg-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-blue-400">1</span>
                </div>
                <h3 className="font-semibold text-white mb-2">Copy Queries</h3>
                <p className="text-sm text-slate-400">
                  Copy each of the 8 fingerprinting queries from the wizard
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="text-center"
              >
                <div className="w-16 h-16 bg-purple-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-purple-400">2</span>
                </div>
                <h3 className="font-semibold text-white mb-2">Collect Responses</h3>
                <p className="text-sm text-slate-400">
                  Send queries to your target AI and paste the responses
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="text-center"
              >
                <div className="w-16 h-16 bg-green-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-green-400">3</span>
                </div>
                <h3 className="font-semibold text-white mb-2">Get Results</h3>
                <p className="text-sm text-slate-400">
                  View the identified model with confidence scores
                </p>
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
