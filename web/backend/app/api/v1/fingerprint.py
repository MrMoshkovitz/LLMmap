"""
Fingerprinting API endpoints.
Provides REST and WebSocket interfaces for LLM fingerprinting.
"""
from typing import Optional
from datetime import datetime
from fastapi import APIRouter, HTTPException, WebSocket, WebSocketDisconnect, Depends
from fastapi.responses import JSONResponse
import json
import logging

from ...schemas.fingerprint import (
    QueriesResponse,
    QueryInfo,
    FingerprintRequest,
    FingerprintResponse,
    ModelPrediction,
    SessionCreateRequest,
    SessionResponse,
    SubmitAnswerRequest,
    SubmitAnswerResponse,
    SupportedModelsResponse,
    HealthResponse,
    ErrorResponse,
    SessionStatus,
)
from ...core.llmmap_engine import get_engine, LLMmapEngine
from ...services.session_manager import get_session_manager, SessionManager

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/fingerprint", tags=["fingerprint"])


def get_llmmap_engine() -> LLMmapEngine:
    """Dependency to get loaded LLMmap engine."""
    engine = get_engine()
    if not engine.is_loaded:
        if not engine.load():
            raise HTTPException(
                status_code=503,
                detail="LLMmap model not available"
            )
    return engine


@router.get("/health", response_model=HealthResponse)
async def health_check():
    """Check API health and model status."""
    engine = get_engine()
    return HealthResponse(
        status="healthy",
        version="1.0.0",
        model_loaded=engine.is_loaded,
        supported_models_count=len(engine.supported_models) if engine.is_loaded else 0,
        timestamp=datetime.utcnow()
    )


@router.get("/queries", response_model=QueriesResponse)
async def get_queries(engine: LLMmapEngine = Depends(get_llmmap_engine)):
    """
    Get the fingerprinting queries.

    Returns the list of queries that must be sent to the target LLM.
    Collect responses and submit them to the /analyze endpoint.
    """
    queries = [
        QueryInfo(
            index=q.index,
            query_text=q.query_text,
            description=q.description
        )
        for q in engine.queries
    ]

    return QueriesResponse(
        queries=queries,
        total_count=len(queries),
        instructions=(
            "Send each query to the target LLM and collect the responses. "
            "Then submit all responses to /analyze or use a session for step-by-step submission."
        )
    )


@router.post("/analyze", response_model=FingerprintResponse)
async def analyze_fingerprint(
    request: FingerprintRequest,
    engine: LLMmapEngine = Depends(get_llmmap_engine)
):
    """
    Analyze LLM responses to identify the model.

    Submit all query responses at once for fingerprinting analysis.
    """
    try:
        # Validate answer count
        expected = engine.num_queries
        if len(request.answers) != expected:
            raise HTTPException(
                status_code=400,
                detail=f"Expected {expected} answers, got {len(request.answers)}"
            )

        # Perform fingerprinting
        result = engine.fingerprint(request.answers)

        # Build response
        predictions = []
        for pred in result.predictions[:10]:  # Top 10
            model_info = engine.get_model_info(pred['model'])
            predictions.append(ModelPrediction(
                model=pred['model'],
                distance=pred['distance'],
                rank=pred['rank'],
                provider=model_info['provider'] if model_info else None
            ))

        return FingerprintResponse(
            success=True,
            top_prediction=result.top_prediction,
            confidence=result.confidence_score,
            distance=result.distance,
            predictions=predictions,
            num_queries_used=result.num_queries_used,
            timestamp=datetime.utcnow()
        )

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Fingerprinting error: {e}")
        raise HTTPException(status_code=500, detail="Fingerprinting failed")


@router.get("/models", response_model=SupportedModelsResponse)
async def get_supported_models(
    engine: LLMmapEngine = Depends(get_llmmap_engine)
):
    """Get list of all supported LLM models."""
    models = []
    providers = set()

    for model_name in engine.supported_models:
        info = engine.get_model_info(model_name)
        if info:
            models.append(info)
            providers.add(info['provider'])

    return SupportedModelsResponse(
        models=models,
        total_count=len(models),
        providers=sorted(providers)
    )


# Session-based endpoints for step-by-step fingerprinting


@router.post("/session", response_model=SessionResponse)
async def create_session(
    request: SessionCreateRequest = None,
    engine: LLMmapEngine = Depends(get_llmmap_engine),
    session_manager: SessionManager = Depends(get_session_manager)
):
    """
    Create a new fingerprinting session.

    Sessions allow step-by-step answer submission and track progress.
    """
    try:
        session = session_manager.create_session(
            total_queries=engine.num_queries,
            name=request.name if request else None,
            metadata=request.metadata if request else None
        )

        return SessionResponse(
            session_id=session.session_id,
            status=SessionStatus(session.status.value),
            created_at=session.created_at,
            expires_at=session.expires_at,
            name=session.name,
            current_query_index=session.current_query_index,
            total_queries=session.total_queries,
            answers_submitted=session.answers_submitted
        )

    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))


@router.get("/session/{session_id}", response_model=SessionResponse)
async def get_session(
    session_id: str,
    session_manager: SessionManager = Depends(get_session_manager)
):
    """Get session status and progress."""
    session = session_manager.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    return SessionResponse(
        session_id=session.session_id,
        status=SessionStatus(session.status.value),
        created_at=session.created_at,
        expires_at=session.expires_at,
        name=session.name,
        current_query_index=session.current_query_index,
        total_queries=session.total_queries,
        answers_submitted=session.answers_submitted
    )


@router.post("/session/{session_id}/answer", response_model=SubmitAnswerResponse)
async def submit_answer(
    session_id: str,
    request: SubmitAnswerRequest,
    session_manager: SessionManager = Depends(get_session_manager)
):
    """Submit an answer for a specific query in a session."""
    session = session_manager.submit_answer(
        session_id=session_id,
        query_index=request.query_index,
        answer=request.answer
    )

    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    if session.status.value == "expired":
        raise HTTPException(status_code=410, detail="Session expired")

    next_index = None
    if not session.is_complete:
        next_index = session.current_query_index

    return SubmitAnswerResponse(
        success=True,
        session_id=session_id,
        query_index=request.query_index,
        next_query_index=next_index,
        is_complete=session.is_complete
    )


@router.post("/session/{session_id}/analyze", response_model=FingerprintResponse)
async def analyze_session(
    session_id: str,
    engine: LLMmapEngine = Depends(get_llmmap_engine),
    session_manager: SessionManager = Depends(get_session_manager)
):
    """Analyze a completed session."""
    answers = session_manager.get_answers(session_id)
    if answers is None:
        session = session_manager.get_session(session_id)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        if session.status.value == "expired":
            raise HTTPException(status_code=410, detail="Session expired")
        raise HTTPException(
            status_code=400,
            detail=f"Session incomplete: {session.answers_submitted}/{session.total_queries} answers"
        )

    # Perform fingerprinting
    result = engine.fingerprint(answers)

    # Store result
    session_manager.set_result(session_id, {
        "top_prediction": result.top_prediction,
        "confidence": result.confidence_score
    })

    # Build response
    predictions = []
    for pred in result.predictions[:10]:
        model_info = engine.get_model_info(pred['model'])
        predictions.append(ModelPrediction(
            model=pred['model'],
            distance=pred['distance'],
            rank=pred['rank'],
            provider=model_info['provider'] if model_info else None
        ))

    return FingerprintResponse(
        success=True,
        top_prediction=result.top_prediction,
        confidence=result.confidence_score,
        distance=result.distance,
        predictions=predictions,
        num_queries_used=result.num_queries_used,
        timestamp=datetime.utcnow()
    )


@router.delete("/session/{session_id}")
async def delete_session(
    session_id: str,
    session_manager: SessionManager = Depends(get_session_manager)
):
    """Delete a session."""
    if session_manager.delete_session(session_id):
        return {"success": True, "message": "Session deleted"}
    raise HTTPException(status_code=404, detail="Session not found")


# WebSocket endpoint for real-time fingerprinting


@router.websocket("/ws/{session_id}")
async def websocket_fingerprint(
    websocket: WebSocket,
    session_id: str
):
    """
    WebSocket endpoint for real-time fingerprinting.

    Protocol:
    1. Connect with session_id
    2. Server sends current query
    3. Client sends answer
    4. Repeat until all queries answered
    5. Server sends fingerprint result
    """
    await websocket.accept()

    engine = get_engine()
    session_manager = get_session_manager()

    if not engine.is_loaded:
        await websocket.send_json({
            "type": "error",
            "message": "Model not loaded"
        })
        await websocket.close()
        return

    session = session_manager.get_session(session_id)
    if not session:
        await websocket.send_json({
            "type": "error",
            "message": "Session not found"
        })
        await websocket.close()
        return

    try:
        # Send session info
        await websocket.send_json({
            "type": "session_info",
            "session_id": session_id,
            "total_queries": session.total_queries,
            "answers_submitted": session.answers_submitted
        })

        # Send current query if not complete
        if not session.is_complete:
            query = engine.queries[session.current_query_index]
            await websocket.send_json({
                "type": "query",
                "index": query.index,
                "query_text": query.query_text,
                "description": query.description,
                "progress": f"{session.answers_submitted + 1}/{session.total_queries}"
            })

        while True:
            data = await websocket.receive_json()

            if data.get("type") == "answer":
                query_index = data.get("index", session.current_query_index)
                answer = data.get("answer", "")

                session = session_manager.submit_answer(
                    session_id, query_index, answer
                )

                if session.is_complete:
                    # Perform fingerprinting
                    answers = session_manager.get_answers(session_id)
                    result = engine.fingerprint(answers)

                    await websocket.send_json({
                        "type": "result",
                        "top_prediction": result.top_prediction,
                        "confidence": result.confidence_score,
                        "distance": result.distance,
                        "predictions": result.predictions[:5]
                    })
                    break
                else:
                    # Send next query
                    query = engine.queries[session.current_query_index]
                    await websocket.send_json({
                        "type": "query",
                        "index": query.index,
                        "query_text": query.query_text,
                        "description": query.description,
                        "progress": f"{session.answers_submitted + 1}/{session.total_queries}"
                    })

            elif data.get("type") == "ping":
                await websocket.send_json({"type": "pong"})

    except WebSocketDisconnect:
        logger.info(f"WebSocket disconnected: {session_id}")
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        await websocket.send_json({
            "type": "error",
            "message": str(e)
        })
    finally:
        await websocket.close()
