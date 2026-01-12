"""
LLMmap Detective - Main FastAPI Application
Production-grade API for LLM fingerprinting as a service.
"""
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from datetime import datetime
import time

from .core.config import settings
from .core.llmmap_engine import get_engine
from .api.v1 import api_router

# Configure logging
logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan manager - handles startup and shutdown."""
    # Startup
    logger.info(f"Starting {settings.APP_NAME} v{settings.APP_VERSION}")
    logger.info(f"Environment: {settings.ENVIRONMENT}")

    # Pre-load the LLMmap model
    engine = get_engine()
    if engine.load():
        logger.info(f"LLMmap model loaded: {len(engine.supported_models)} models supported")
    else:
        logger.warning("LLMmap model failed to load - will retry on first request")

    yield

    # Shutdown
    logger.info("Shutting down application")


# Create FastAPI application
app = FastAPI(
    title=settings.APP_NAME,
    description="""
## LLMmap Detective - LLM Fingerprinting Service

Identify the underlying Large Language Model powering any AI application
using only 8 carefully crafted queries.

### Features

- **High Accuracy**: Over 95% accuracy in identifying 52+ LLM models
- **Minimal Queries**: Only 8 interactions needed
- **Real-time Analysis**: WebSocket support for live fingerprinting
- **Session Support**: Track progress across multiple interactions
- **API-first**: RESTful API with OpenAPI documentation

### How It Works

1. Get the fingerprinting queries from `/api/v1/fingerprint/queries`
2. Send each query to your target LLM
3. Collect the responses
4. Submit all responses to `/api/v1/fingerprint/analyze`
5. Receive model identification with confidence scores

### Research

Based on the paper "LLMmap: Fingerprinting For Large Language Models"
published at USENIX Security 2025.
""",
    version=settings.APP_VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request timing middleware
@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    response.headers["X-Process-Time"] = str(process_time)
    return response


# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "error": "internal_server_error",
            "message": "An unexpected error occurred",
            "timestamp": datetime.utcnow().isoformat()
        }
    )


# Include API routes
app.include_router(api_router, prefix=settings.API_V1_PREFIX)


# Root endpoint
@app.get("/", tags=["root"])
async def root():
    """Root endpoint with service information."""
    return {
        "name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "description": "LLM Fingerprinting Service - Identify AI models with minimal queries",
        "documentation": "/docs",
        "api": settings.API_V1_PREFIX,
        "health": f"{settings.API_V1_PREFIX}/fingerprint/health"
    }


# Favicon handler
@app.get("/favicon.ico", include_in_schema=False)
async def favicon():
    return JSONResponse(content={}, status_code=204)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG,
        log_level="debug" if settings.DEBUG else "info"
    )
