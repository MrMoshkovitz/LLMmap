# LLMmap Detective - Multi-stage Docker Build
# Production-ready containerization for the LLM fingerprinting service

# ============================================================
# Stage 1: Frontend Builder
# ============================================================
FROM node:20-alpine AS frontend-builder

WORKDIR /app/frontend

# Install dependencies
COPY frontend/package*.json ./
RUN npm ci --only=production=false

# Copy frontend source
COPY frontend/ ./

# Build frontend
RUN npm run build

# ============================================================
# Stage 2: Python Backend
# ============================================================
FROM python:3.11-slim AS backend

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY backend/requirements.txt ./backend/
RUN pip install --no-cache-dir -r backend/requirements.txt

# Copy LLMmap core library
COPY ../LLMmap /app/LLMmap
COPY ../requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Copy pretrained models
COPY ../data/pretrained_models /app/data/pretrained_models

# Copy backend application
COPY backend/app /app/backend/app

# Copy frontend build for serving
COPY --from=frontend-builder /app/frontend/.next/standalone /app/frontend
COPY --from=frontend-builder /app/frontend/.next/static /app/frontend/.next/static
COPY --from=frontend-builder /app/frontend/public /app/frontend/public

# Environment variables
ENV PYTHONPATH=/app
ENV LLMMAP_MODEL_PATH=/app/data/pretrained_models/default
ENV PORT=8000

# Expose ports
EXPOSE 8000 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8000/api/v1/fingerprint/health || exit 1

# Start script
COPY web/docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

ENTRYPOINT ["/docker-entrypoint.sh"]
