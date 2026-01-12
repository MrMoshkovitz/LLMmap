/**
 * LLMmap Detective - API Client
 * Type-safe API client for the fingerprinting service
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '/api/v1';

// Types
export interface QueryInfo {
  index: number;
  query_text: string;
  description: string;
}

export interface QueriesResponse {
  queries: QueryInfo[];
  total_count: number;
  instructions: string;
}

export interface ModelPrediction {
  model: string;
  distance: number;
  rank: number;
  provider?: string;
}

export interface FingerprintResponse {
  success: boolean;
  top_prediction: string;
  confidence: number;
  distance: number;
  predictions: ModelPrediction[];
  num_queries_used: number;
  timestamp: string;
}

export interface SessionResponse {
  session_id: string;
  status: string;
  created_at: string;
  expires_at: string;
  name?: string;
  current_query_index: number;
  total_queries: number;
  answers_submitted: number;
}

export interface SupportedModel {
  full_name: string;
  display_name: string;
  provider: string;
  is_proprietary: boolean;
}

export interface SupportedModelsResponse {
  models: SupportedModel[];
  total_count: number;
  providers: string[];
}

export interface HealthResponse {
  status: string;
  version: string;
  model_loaded: boolean;
  supported_models_count: number;
  timestamp: string;
}

// API Error
export class APIError extends Error {
  constructor(
    public status: number,
    public message: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'APIError';
  }
}

// Helper function for API calls
async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new APIError(
      response.status,
      error.message || error.detail || 'API request failed',
      error
    );
  }

  return response.json();
}

// API Functions
export const api = {
  /**
   * Check API health status
   */
  async health(): Promise<HealthResponse> {
    return apiCall<HealthResponse>('/fingerprint/health');
  },

  /**
   * Get fingerprinting queries
   */
  async getQueries(): Promise<QueriesResponse> {
    return apiCall<QueriesResponse>('/fingerprint/queries');
  },

  /**
   * Get supported models
   */
  async getModels(): Promise<SupportedModelsResponse> {
    return apiCall<SupportedModelsResponse>('/fingerprint/models');
  },

  /**
   * Analyze LLM responses for fingerprinting
   */
  async analyze(answers: string[]): Promise<FingerprintResponse> {
    return apiCall<FingerprintResponse>('/fingerprint/analyze', {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
  },

  /**
   * Create a new fingerprinting session
   */
  async createSession(name?: string): Promise<SessionResponse> {
    return apiCall<SessionResponse>('/fingerprint/session', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
  },

  /**
   * Get session status
   */
  async getSession(sessionId: string): Promise<SessionResponse> {
    return apiCall<SessionResponse>(`/fingerprint/session/${sessionId}`);
  },

  /**
   * Submit an answer for a session
   */
  async submitAnswer(
    sessionId: string,
    queryIndex: number,
    answer: string
  ): Promise<{ success: boolean; is_complete: boolean; next_query_index?: number }> {
    return apiCall(`/fingerprint/session/${sessionId}/answer`, {
      method: 'POST',
      body: JSON.stringify({ query_index: queryIndex, answer }),
    });
  },

  /**
   * Analyze a completed session
   */
  async analyzeSession(sessionId: string): Promise<FingerprintResponse> {
    return apiCall<FingerprintResponse>(`/fingerprint/session/${sessionId}/analyze`, {
      method: 'POST',
    });
  },
};

// WebSocket client for real-time fingerprinting
export function createFingerprintWebSocket(
  sessionId: string,
  onQuery: (query: QueryInfo & { progress: string }) => void,
  onResult: (result: FingerprintResponse) => void,
  onError: (error: string) => void
): {
  sendAnswer: (index: number, answer: string) => void;
  close: () => void;
} {
  const wsUrl = `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/api/v1/fingerprint/ws/${sessionId}`;
  const ws = new WebSocket(wsUrl);

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);

    switch (data.type) {
      case 'query':
        onQuery(data);
        break;
      case 'result':
        onResult(data);
        break;
      case 'error':
        onError(data.message);
        break;
    }
  };

  ws.onerror = () => {
    onError('WebSocket connection error');
  };

  return {
    sendAnswer: (index: number, answer: string) => {
      ws.send(JSON.stringify({ type: 'answer', index, answer }));
    },
    close: () => {
      ws.close();
    },
  };
}
