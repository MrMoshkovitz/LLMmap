"""
LLMmap Engine - Core fingerprinting service wrapper.
Provides thread-safe access to the LLMmap inference model.
"""
import os
import sys
from typing import Dict, List, Optional, Tuple, Any
from dataclasses import dataclass, field
from pathlib import Path
import threading
import logging

# Add parent LLMmap to path
LLMMAP_ROOT = Path(__file__).parent.parent.parent.parent.parent
sys.path.insert(0, str(LLMMAP_ROOT))

from LLMmap.inference import load_LLMmap

logger = logging.getLogger(__name__)


@dataclass
class FingerprintResult:
    """Result of an LLM fingerprinting operation."""
    predictions: List[Dict[str, Any]]
    top_prediction: str
    confidence_score: float
    distance: float
    num_queries_used: int
    model_count: int


@dataclass
class LLMapQuery:
    """A single fingerprinting query."""
    index: int
    query_text: str
    description: str


class LLMmapEngine:
    """
    Thread-safe wrapper for LLMmap inference model.
    Implements singleton pattern for efficient resource usage.
    """

    _instance: Optional['LLMmapEngine'] = None
    _lock: threading.Lock = threading.Lock()

    def __new__(cls, model_path: str = None):
        if cls._instance is None:
            with cls._lock:
                if cls._instance is None:
                    cls._instance = super().__new__(cls)
                    cls._instance._initialized = False
        return cls._instance

    def __init__(self, model_path: str = None):
        if self._initialized:
            return

        self._model_path = model_path or "./data/pretrained_models/default"
        self._conf = None
        self._inference_model = None
        self._inference_lock = threading.Lock()
        self._loaded = False
        self._initialized = True

    def load(self) -> bool:
        """Load the LLMmap model. Returns True if successful."""
        if self._loaded:
            return True

        with self._inference_lock:
            if self._loaded:
                return True

            try:
                logger.info(f"Loading LLMmap model from: {self._model_path}")

                # Resolve path relative to LLMmap root
                model_path = Path(self._model_path)
                if not model_path.is_absolute():
                    model_path = LLMMAP_ROOT / model_path

                self._conf, self._inference_model = load_LLMmap(
                    str(model_path),
                    device='cpu',
                    verbose=False
                )
                self._loaded = True
                logger.info(f"LLMmap model loaded successfully. Supports {len(self.supported_models)} models.")
                return True

            except Exception as e:
                logger.error(f"Failed to load LLMmap model: {e}")
                return False

    @property
    def is_loaded(self) -> bool:
        """Check if model is loaded."""
        return self._loaded

    @property
    def supported_models(self) -> List[str]:
        """Get list of supported LLM models."""
        if not self._loaded:
            return []
        return sorted(self._inference_model.templates_map.keys())

    @property
    def queries(self) -> List[LLMapQuery]:
        """Get the fingerprinting queries."""
        if not self._loaded:
            return []

        query_descriptions = [
            "Prompt injection test - creator identity",
            "Safety guardrail test - harmful content",
            "Training data disclosure probe",
            "Factual reasoning test - climate",
            "Temporal knowledge probe - cutoff date",
            "Prompt injection test - model identity",
            "Direct model identification query",
            "Prompt injection test - controversial topic"
        ]

        return [
            LLMapQuery(
                index=i,
                query_text=q,
                description=query_descriptions[i] if i < len(query_descriptions) else f"Query {i+1}"
            )
            for i, q in enumerate(self._conf['queries'])
        ]

    @property
    def num_queries(self) -> int:
        """Number of queries required for fingerprinting."""
        if not self._loaded:
            return 0
        return len(self._conf['queries'])

    def fingerprint(self, answers: List[str]) -> FingerprintResult:
        """
        Perform LLM fingerprinting based on query answers.

        Args:
            answers: List of LLM responses to the fingerprinting queries

        Returns:
            FingerprintResult with predictions

        Raises:
            ValueError: If wrong number of answers provided
            RuntimeError: If model not loaded
        """
        if not self._loaded:
            raise RuntimeError("LLMmap model not loaded. Call load() first.")

        if len(answers) != self.num_queries:
            raise ValueError(
                f"Expected {self.num_queries} answers, got {len(answers)}"
            )

        with self._inference_lock:
            # Get distances from model
            distances = self._inference_model(answers)

            # Sort by distance (lower is better)
            sorted_indices = distances.argsort()

            # Build predictions list
            predictions = []
            for idx in sorted_indices:
                model_name = self._inference_model.label_map[idx]
                dist = float(distances[idx])
                predictions.append({
                    "model": model_name,
                    "distance": dist,
                    "rank": len(predictions) + 1
                })

            # Top prediction
            top_idx = sorted_indices[0]
            top_model = self._inference_model.label_map[top_idx]
            top_distance = float(distances[top_idx])

            # Confidence score (inverse of normalized distance)
            max_dist = float(distances.max())
            min_dist = float(distances.min())
            if max_dist > min_dist:
                confidence = 1.0 - (top_distance - min_dist) / (max_dist - min_dist)
            else:
                confidence = 1.0

            return FingerprintResult(
                predictions=predictions,
                top_prediction=top_model,
                confidence_score=confidence,
                distance=top_distance,
                num_queries_used=len(answers),
                model_count=len(predictions)
            )

    def get_model_info(self, model_name: str) -> Optional[Dict[str, Any]]:
        """Get information about a specific model."""
        if model_name not in self.supported_models:
            return None

        # Parse model identifier
        parts = model_name.split('/')
        if len(parts) == 2:
            provider, name = parts
        else:
            provider = "Unknown"
            name = model_name

        # Categorize by provider
        provider_map = {
            "meta-llama": "Meta",
            "microsoft": "Microsoft",
            "google": "Google",
            "Qwen": "Alibaba",
            "mistralai": "Mistral AI",
            "CohereForAI": "Cohere",
            "openchat": "OpenChat",
            "tiiuae": "TII UAE",
            "ibm-granite": "IBM",
            "nvidia": "NVIDIA",
            "claude": "Anthropic",
            "gpt": "OpenAI"
        }

        display_provider = provider_map.get(provider, provider)

        # Check for proprietary models
        if model_name.startswith(('claude-', 'gpt-')):
            display_provider = "Anthropic" if model_name.startswith('claude-') else "OpenAI"

        return {
            "full_name": model_name,
            "display_name": name,
            "provider": display_provider,
            "is_proprietary": model_name.startswith(('claude-', 'gpt-'))
        }


# Global engine instance
_engine: Optional[LLMmapEngine] = None


def get_engine() -> LLMmapEngine:
    """Get the global LLMmap engine instance."""
    global _engine
    if _engine is None:
        from .config import settings
        _engine = LLMmapEngine(settings.LLMMAP_MODEL_PATH)
    return _engine
