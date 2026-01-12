# LLMmap Detective - Web Application

A production-grade web application for exposing the LLMmap LLM fingerprinting service to the world.

## Overview

LLMmap Detective provides a beautiful, intuitive web interface for identifying Large Language Models using behavioral fingerprinting. Based on the research paper "LLMmap: Fingerprinting For Large Language Models" published at USENIX Security 2025.

## Features

- **Interactive Fingerprinting Wizard**: Step-by-step guided fingerprinting process
- **Real-time Analysis**: WebSocket support for live fingerprinting sessions
- **52+ LLM Models**: Support for identifying major open-source and proprietary models
- **95%+ Accuracy**: High-precision model identification with only 8 queries
- **RESTful API**: Full API documentation with OpenAPI/Swagger
- **Production Ready**: Docker containerization with Nginx reverse proxy

## Architecture

```
web/
├── backend/           # FastAPI backend
│   ├── app/
│   │   ├── api/      # API endpoints
│   │   ├── core/     # Core configuration & LLMmap engine
│   │   ├── schemas/  # Pydantic models
│   │   └── services/ # Session management
│   └── requirements.txt
├── frontend/          # Next.js frontend
│   ├── src/
│   │   ├── app/      # Next.js app router
│   │   ├── components/
│   │   ├── hooks/    # React hooks
│   │   └── lib/      # API client & utilities
│   └── package.json
├── docker-compose.yml
├── Dockerfile.backend
├── Dockerfile.frontend
└── nginx.conf
```

## Quick Start

### Development

1. **Start Backend**:
```bash
cd web/backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

2. **Start Frontend**:
```bash
cd web/frontend
npm install
npm run dev
```

3. Open http://localhost:3000

### Production (Docker)

```bash
cd web
docker-compose up -d
```

Access the application at http://localhost

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/fingerprint/health` | GET | Health check |
| `/api/v1/fingerprint/queries` | GET | Get fingerprinting queries |
| `/api/v1/fingerprint/analyze` | POST | Analyze LLM responses |
| `/api/v1/fingerprint/models` | GET | List supported models |
| `/api/v1/fingerprint/session` | POST | Create fingerprinting session |
| `/api/v1/fingerprint/ws/{session_id}` | WS | WebSocket for real-time fingerprinting |

## Environment Variables

### Backend
- `DEBUG`: Enable debug mode (default: false)
- `LLMMAP_MODEL_PATH`: Path to pretrained model
- `CORS_ORIGINS`: Allowed CORS origins
- `MAX_CONCURRENT_SESSIONS`: Max concurrent sessions
- `SESSION_TIMEOUT_SECONDS`: Session timeout

### Frontend
- `NEXT_PUBLIC_API_URL`: Backend API URL

## Research

Based on the paper:
- **Title**: LLMmap: Fingerprinting For Large Language Models
- **Authors**: Dario Pasquini, Evgenios M. Kornaropoulos, Giuseppe Ateniese
- **Venue**: USENIX Security 2025
- **Paper**: https://arxiv.org/abs/2407.15847

## License

See the main LLMmap repository for license information.
