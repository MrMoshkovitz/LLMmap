'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Target, Zap, BarChart3, RefreshCw } from 'lucide-react';
import { FingerprintResponse, ModelPrediction } from '@/lib/api';
import {
  formatConfidence,
  formatDistance,
  getConfidenceColor,
  getConfidenceLevel,
  getProviderColor,
} from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ResultsDisplayProps {
  result: FingerprintResponse;
  onReset: () => void;
}

export function ResultsDisplay({ result, onReset }: ResultsDisplayProps) {
  const topPrediction = result.predictions[0];
  const confidencePercent = result.confidence * 100;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-6"
    >
      {/* Main Result Card */}
      <Card className="relative overflow-hidden border-green-500/30 glow-green">
        <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 via-transparent to-blue-500/10" />
        <CardHeader className="relative">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-500/20 rounded-xl">
              <Trophy className="w-8 h-8 text-green-400" />
            </div>
            <div>
              <CardTitle className="text-green-400">Model Identified</CardTitle>
              <p className="text-sm text-slate-400">
                Analysis complete with {result.num_queries_used} queries
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="relative">
          <div className="text-center py-6">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-3xl md:text-4xl font-bold gradient-text mb-2"
            >
              {result.top_prediction}
            </motion.h2>
            {topPrediction?.provider && (
              <span
                className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ${getProviderColor(
                  topPrediction.provider
                )}`}
              >
                {topPrediction.provider}
              </span>
            )}
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="text-center p-4 bg-slate-800/50 rounded-xl">
              <Target className="w-5 h-5 mx-auto mb-2 text-blue-400" />
              <div className={`text-2xl font-bold ${getConfidenceColor(result.confidence)}`}>
                {formatConfidence(result.confidence)}
              </div>
              <div className="text-xs text-slate-400">Confidence</div>
            </div>
            <div className="text-center p-4 bg-slate-800/50 rounded-xl">
              <Zap className="w-5 h-5 mx-auto mb-2 text-yellow-400" />
              <div className="text-2xl font-bold text-white">
                {formatDistance(result.distance)}
              </div>
              <div className="text-xs text-slate-400">Distance</div>
            </div>
            <div className="text-center p-4 bg-slate-800/50 rounded-xl">
              <BarChart3 className="w-5 h-5 mx-auto mb-2 text-purple-400" />
              <div className="text-2xl font-bold text-white">
                {getConfidenceLevel(result.confidence)}
              </div>
              <div className="text-xs text-slate-400">Certainty</div>
            </div>
          </div>

          {/* Confidence Bar */}
          <div className="mt-6">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-400">Confidence Level</span>
              <span className={getConfidenceColor(result.confidence)}>
                {formatConfidence(result.confidence)}
              </span>
            </div>
            <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${confidencePercent}%` }}
                transition={{ delay: 0.3, duration: 0.8 }}
                className="h-full confidence-meter"
                style={{ width: `${confidencePercent}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Top Predictions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Top Predictions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {result.predictions.slice(0, 5).map((pred, i) => (
              <PredictionRow
                key={pred.model}
                prediction={pred}
                isTop={i === 0}
                index={i}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-center">
        <Button variant="outline" size="lg" onClick={onReset} className="gap-2">
          <RefreshCw className="w-4 h-4" />
          Start New Analysis
        </Button>
      </div>
    </motion.div>
  );
}

function PredictionRow({
  prediction,
  isTop,
  index,
}: {
  prediction: ModelPrediction;
  isTop: boolean;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`flex items-center justify-between p-3 rounded-lg ${
        isTop ? 'bg-green-500/10 border border-green-500/30' : 'bg-slate-800/50'
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
            isTop
              ? 'bg-green-500/20 text-green-400'
              : 'bg-slate-700 text-slate-400'
          }`}
        >
          {prediction.rank}
        </div>
        <div>
          <div className={`font-medium ${isTop ? 'text-green-400' : 'text-white'}`}>
            {prediction.model}
          </div>
          {prediction.provider && (
            <div className="text-xs text-slate-500">{prediction.provider}</div>
          )}
        </div>
      </div>
      <div className="text-right">
        <div className="text-sm font-mono text-slate-300">
          {formatDistance(prediction.distance)}
        </div>
        <div className="text-xs text-slate-500">distance</div>
      </div>
    </motion.div>
  );
}
