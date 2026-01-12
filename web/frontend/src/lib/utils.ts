import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatConfidence(confidence: number): string {
  return `${(confidence * 100).toFixed(1)}%`;
}

export function formatDistance(distance: number): string {
  return distance.toFixed(4);
}

export function getConfidenceColor(confidence: number): string {
  if (confidence >= 0.8) return 'text-green-400';
  if (confidence >= 0.6) return 'text-yellow-400';
  if (confidence >= 0.4) return 'text-orange-400';
  return 'text-red-400';
}

export function getConfidenceLevel(confidence: number): string {
  if (confidence >= 0.9) return 'Very High';
  if (confidence >= 0.7) return 'High';
  if (confidence >= 0.5) return 'Medium';
  if (confidence >= 0.3) return 'Low';
  return 'Very Low';
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

export function getProviderColor(provider: string): string {
  const colors: Record<string, string> = {
    'OpenAI': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    'Anthropic': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    'Meta': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    'Google': 'bg-red-500/20 text-red-400 border-red-500/30',
    'Microsoft': 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    'Mistral AI': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    'Cohere': 'bg-pink-500/20 text-pink-400 border-pink-500/30',
    'Alibaba': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  };
  return colors[provider] || 'bg-slate-500/20 text-slate-400 border-slate-500/30';
}
