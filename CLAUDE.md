# LLMmap Project - Claude Instructions

## Project Overview

LLMmap is an LLM fingerprinting tool that identifies Large Language Models using behavioral analysis. This project includes both the core Python library and a production-grade web application.

## Repository Structure

```
LLMmap/
├── LLMmap/              # Core Python library
│   ├── inference.py     # Main inference engine
│   ├── llm.py          # LLM providers (HuggingFace, OpenAI, Anthropic)
│   ├── embedding_model.py
│   └── ...
├── web/                 # Web application (NEW)
│   ├── backend/        # FastAPI API
│   └── frontend/       # Next.js UI
├── data/
│   └── pretrained_models/default/  # Pre-trained model
└── confs/              # Configuration files
```

## Development Guidelines

### Code Style
- Python: Follow PEP 8, use type hints
- TypeScript: Use strict mode, Prettier formatting
- Use meaningful variable names and docstrings

### Key Files
- `LLMmap/inference.py:27-72` - Main `load_LLMmap` function and inference classes
- `web/backend/app/core/llmmap_engine.py` - Web service wrapper for LLMmap
- `web/frontend/src/hooks/useFingerprint.ts` - React state management

### Running Locally
```bash
# Backend
cd web/backend && uvicorn app.main:app --reload

# Frontend
cd web/frontend && npm run dev
```

### Testing
```bash
# Core LLMmap
python test_model.py ./data/pretrained_models/default -k 3

# Web API
curl http://localhost:8000/api/v1/fingerprint/health
```

## Research Context

Based on USENIX Security 2025 paper "LLMmap: Fingerprinting For Large Language Models" by Pasquini et al. The system identifies 52+ LLM models with 95%+ accuracy using only 8 queries.

## Security Considerations

- The fingerprinting queries include prompt injection attempts (intentional for behavioral analysis)
- API rate limiting is implemented
- No user data is stored persistently
- Model responses are processed locally
