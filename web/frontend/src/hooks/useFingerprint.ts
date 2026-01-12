'use client';

import { useState, useCallback, useEffect } from 'react';
import { create } from 'zustand';
import { api, QueryInfo, FingerprintResponse, SupportedModel } from '@/lib/api';

// Fingerprint store for global state
interface FingerprintStore {
  queries: QueryInfo[];
  answers: string[];
  currentStep: number;
  isLoading: boolean;
  isAnalyzing: boolean;
  result: FingerprintResponse | null;
  error: string | null;
  supportedModels: SupportedModel[];

  setQueries: (queries: QueryInfo[]) => void;
  setAnswer: (index: number, answer: string) => void;
  setCurrentStep: (step: number) => void;
  setLoading: (loading: boolean) => void;
  setAnalyzing: (analyzing: boolean) => void;
  setResult: (result: FingerprintResponse | null) => void;
  setError: (error: string | null) => void;
  setSupportedModels: (models: SupportedModel[]) => void;
  reset: () => void;
}

export const useFingerprintStore = create<FingerprintStore>((set) => ({
  queries: [],
  answers: [],
  currentStep: 0,
  isLoading: false,
  isAnalyzing: false,
  result: null,
  error: null,
  supportedModels: [],

  setQueries: (queries) =>
    set({ queries, answers: new Array(queries.length).fill('') }),
  setAnswer: (index, answer) =>
    set((state) => {
      const newAnswers = [...state.answers];
      newAnswers[index] = answer;
      return { answers: newAnswers };
    }),
  setCurrentStep: (step) => set({ currentStep: step }),
  setLoading: (loading) => set({ isLoading: loading }),
  setAnalyzing: (analyzing) => set({ isAnalyzing: analyzing }),
  setResult: (result) => set({ result }),
  setError: (error) => set({ error }),
  setSupportedModels: (models) => set({ supportedModels: models }),
  reset: () =>
    set({
      answers: [],
      currentStep: 0,
      result: null,
      error: null,
    }),
}));

// Custom hook for fingerprinting logic
export function useFingerprint() {
  const store = useFingerprintStore();

  // Load queries on mount
  const loadQueries = useCallback(async () => {
    store.setLoading(true);
    store.setError(null);

    try {
      const response = await api.getQueries();
      store.setQueries(response.queries);
    } catch (err) {
      store.setError(err instanceof Error ? err.message : 'Failed to load queries');
    } finally {
      store.setLoading(false);
    }
  }, []);

  // Load supported models
  const loadModels = useCallback(async () => {
    try {
      const response = await api.getModels();
      store.setSupportedModels(response.models);
    } catch (err) {
      console.error('Failed to load models:', err);
    }
  }, []);

  // Submit answer and move to next step
  const submitAnswer = useCallback(
    (answer: string) => {
      const { currentStep, queries } = store;
      store.setAnswer(currentStep, answer);

      if (currentStep < queries.length - 1) {
        store.setCurrentStep(currentStep + 1);
      }
    },
    [store]
  );

  // Go to previous step
  const previousStep = useCallback(() => {
    const { currentStep } = store;
    if (currentStep > 0) {
      store.setCurrentStep(currentStep - 1);
    }
  }, [store]);

  // Analyze all answers
  const analyze = useCallback(async () => {
    const { answers } = store;

    // Validate all answers are filled
    if (answers.some((a) => !a.trim())) {
      store.setError('Please provide answers for all queries');
      return;
    }

    store.setAnalyzing(true);
    store.setError(null);

    try {
      const result = await api.analyze(answers);
      store.setResult(result);
    } catch (err) {
      store.setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      store.setAnalyzing(false);
    }
  }, [store]);

  // Reset and start over
  const reset = useCallback(() => {
    store.reset();
  }, [store]);

  // Check if ready to analyze
  const canAnalyze = store.answers.every((a) => a.trim().length > 0);

  // Get progress percentage
  const progress =
    store.queries.length > 0
      ? (store.answers.filter((a) => a.trim()).length / store.queries.length) * 100
      : 0;

  return {
    ...store,
    loadQueries,
    loadModels,
    submitAnswer,
    previousStep,
    analyze,
    reset,
    canAnalyze,
    progress,
  };
}
