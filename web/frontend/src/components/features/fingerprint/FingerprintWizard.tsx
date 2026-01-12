'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Play, AlertCircle } from 'lucide-react';
import { useFingerprint } from '@/hooks/useFingerprint';
import { QueryCard } from './QueryCard';
import { ResultsDisplay } from './ResultsDisplay';
import { ProgressIndicator } from './ProgressIndicator';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function FingerprintWizard() {
  const {
    queries,
    answers,
    currentStep,
    isLoading,
    isAnalyzing,
    result,
    error,
    loadQueries,
    loadModels,
    setAnswer,
    setCurrentStep,
    analyze,
    reset,
    canAnalyze,
  } = useFingerprint();

  useEffect(() => {
    loadQueries();
    loadModels();
  }, [loadQueries, loadModels]);

  // Get completed step indices
  const completedSteps = answers
    .map((a, i) => (a.trim() ? i : -1))
    .filter((i) => i >= 0);

  // Loading state
  if (isLoading) {
    return (
      <Card className="max-w-3xl mx-auto">
        <CardContent className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
          <p className="text-slate-400">Loading fingerprinting queries...</p>
        </CardContent>
      </Card>
    );
  }

  // Error state
  if (error && !result) {
    return (
      <Card className="max-w-3xl mx-auto border-red-500/30">
        <CardContent className="flex flex-col items-center justify-center py-20">
          <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
          <p className="text-red-400 mb-4">{error}</p>
          <Button onClick={loadQueries} variant="outline">
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Result state
  if (result) {
    return (
      <div className="max-w-3xl mx-auto">
        <ResultsDisplay result={result} onReset={reset} />
      </div>
    );
  }

  // Wizard state
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Fingerprinting Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <ProgressIndicator
            currentStep={currentStep}
            totalSteps={queries.length}
            completedSteps={completedSteps}
          />
        </CardContent>
      </Card>

      {/* Current Query */}
      <AnimatePresence mode="wait">
        {queries[currentStep] && (
          <QueryCard
            key={currentStep}
            index={currentStep}
            queryText={queries[currentStep].query_text}
            description={queries[currentStep].description}
            answer={answers[currentStep] || ''}
            isActive={true}
            isCompleted={completedSteps.includes(currentStep)}
            onAnswerChange={(answer) => setAnswer(currentStep, answer)}
            onNext={() => {
              if (currentStep < queries.length - 1) {
                setCurrentStep(currentStep + 1);
              }
            }}
            onPrevious={() => {
              if (currentStep > 0) {
                setCurrentStep(currentStep - 1);
              }
            }}
            isFirst={currentStep === 0}
            isLast={currentStep === queries.length - 1}
            totalQueries={queries.length}
          />
        )}
      </AnimatePresence>

      {/* Analyze Button */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: canAnalyze ? 1 : 0.5 }}
        className="flex justify-center"
      >
        <Button
          variant="glow"
          size="xl"
          onClick={analyze}
          disabled={!canAnalyze || isAnalyzing}
          className="gap-2"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Play className="w-5 h-5" />
              Identify LLM
            </>
          )}
        </Button>
      </motion.div>

      {/* Error Display */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-center"
        >
          <p className="text-red-400">{error}</p>
        </motion.div>
      )}
    </div>
  );
}
