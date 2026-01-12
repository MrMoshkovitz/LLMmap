"""
Pydantic schemas for fingerprinting API endpoints.
Defines request/response models with validation.
"""
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field, field_validator
from datetime import datetime
from enum import Enum


class SessionStatus(str, Enum):
    """Fingerprinting session status."""
    CREATED = "created"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    FAILED = "failed"
    EXPIRED = "expired"


class QueryInfo(BaseModel):
    """Information about a fingerprinting query."""
    index: int = Field(..., description="Query index (0-based)")
    query_text: str = Field(..., description="The query to send to the LLM")
    description: str = Field(..., description="Human-readable description")


class QueriesResponse(BaseModel):
    """Response containing all fingerprinting queries."""
    queries: List[QueryInfo]
    total_count: int = Field(..., description="Total number of queries")
    instructions: str = Field(
        default="Submit each query to the target LLM and collect the responses. "
                "Then submit all responses together for fingerprinting."
    )


class ModelPrediction(BaseModel):
    """A single model prediction with confidence."""
    model: str = Field(..., description="Model identifier")
    distance: float = Field(..., description="Distance score (lower is better)")
    rank: int = Field(..., description="Prediction rank")
    provider: Optional[str] = Field(None, description="Model provider")


class FingerprintRequest(BaseModel):
    """Request to perform LLM fingerprinting."""
    answers: List[str] = Field(
        ...,
        description="List of LLM responses to fingerprinting queries",
        min_length=1
    )
    session_id: Optional[str] = Field(None, description="Optional session ID")

    @field_validator('answers')
    @classmethod
    def validate_answers(cls, v):
        if not v:
            raise ValueError("At least one answer is required")
        return v


class FingerprintResponse(BaseModel):
    """Response from fingerprinting operation."""
    success: bool = Field(..., description="Whether fingerprinting succeeded")
    top_prediction: str = Field(..., description="Most likely LLM model")
    confidence: float = Field(..., ge=0, le=1, description="Confidence score")
    distance: float = Field(..., description="Distance to closest template")
    predictions: List[ModelPrediction] = Field(
        ...,
        description="Ranked list of predictions"
    )
    num_queries_used: int = Field(..., description="Number of queries used")
    timestamp: datetime = Field(
        default_factory=datetime.utcnow,
        description="Timestamp of analysis"
    )


class SessionCreateRequest(BaseModel):
    """Request to create a new fingerprinting session."""
    name: Optional[str] = Field(None, description="Optional session name")
    metadata: Optional[Dict[str, Any]] = Field(
        None,
        description="Optional metadata"
    )


class SessionResponse(BaseModel):
    """Fingerprinting session information."""
    session_id: str = Field(..., description="Unique session identifier")
    status: SessionStatus = Field(..., description="Current session status")
    created_at: datetime = Field(..., description="Creation timestamp")
    expires_at: datetime = Field(..., description="Expiration timestamp")
    name: Optional[str] = Field(None, description="Session name")
    current_query_index: int = Field(
        default=0,
        description="Current query index"
    )
    total_queries: int = Field(..., description="Total queries required")
    answers_submitted: int = Field(
        default=0,
        description="Number of answers submitted"
    )


class SubmitAnswerRequest(BaseModel):
    """Request to submit an answer for a session."""
    query_index: int = Field(..., ge=0, description="Query index")
    answer: str = Field(..., min_length=1, description="LLM response")


class SubmitAnswerResponse(BaseModel):
    """Response after submitting an answer."""
    success: bool
    session_id: str
    query_index: int
    next_query_index: Optional[int] = Field(
        None,
        description="Next query index, None if all complete"
    )
    is_complete: bool = Field(
        default=False,
        description="Whether all answers collected"
    )


class SupportedModelsResponse(BaseModel):
    """Response listing all supported LLM models."""
    models: List[Dict[str, Any]]
    total_count: int
    providers: List[str] = Field(..., description="Unique providers")


class HealthResponse(BaseModel):
    """Health check response."""
    status: str = Field(..., description="Service status")
    version: str = Field(..., description="API version")
    model_loaded: bool = Field(..., description="Whether LLMmap model is loaded")
    supported_models_count: int = Field(..., description="Number of supported models")
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class ErrorResponse(BaseModel):
    """Standard error response."""
    error: str = Field(..., description="Error type")
    message: str = Field(..., description="Error message")
    details: Optional[Dict[str, Any]] = Field(None, description="Additional details")
