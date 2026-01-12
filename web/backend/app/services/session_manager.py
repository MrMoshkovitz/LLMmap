"""
Session management service for fingerprinting sessions.
Handles session lifecycle, storage, and cleanup.
"""
import uuid
from typing import Dict, Optional, List, Any
from datetime import datetime, timedelta
from dataclasses import dataclass, field
import threading
import logging
from enum import Enum

logger = logging.getLogger(__name__)


class SessionStatus(str, Enum):
    CREATED = "created"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    FAILED = "failed"
    EXPIRED = "expired"


@dataclass
class FingerprintSession:
    """A fingerprinting session tracking user progress."""
    session_id: str
    created_at: datetime
    expires_at: datetime
    status: SessionStatus
    total_queries: int
    name: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None
    answers: Dict[int, str] = field(default_factory=dict)
    result: Optional[Dict[str, Any]] = None

    @property
    def current_query_index(self) -> int:
        """Get the next query index to answer."""
        if not self.answers:
            return 0
        return max(self.answers.keys()) + 1

    @property
    def answers_submitted(self) -> int:
        """Number of answers submitted."""
        return len(self.answers)

    @property
    def is_complete(self) -> bool:
        """Check if all answers have been submitted."""
        return len(self.answers) >= self.total_queries

    def is_expired(self) -> bool:
        """Check if session has expired."""
        return datetime.utcnow() > self.expires_at


class SessionManager:
    """
    Manages fingerprinting sessions with thread-safe operations.
    Uses in-memory storage with automatic cleanup.
    """

    def __init__(
        self,
        max_sessions: int = 1000,
        session_timeout_seconds: int = 3600,
        cleanup_interval_seconds: int = 300
    ):
        self._sessions: Dict[str, FingerprintSession] = {}
        self._lock = threading.RLock()
        self._max_sessions = max_sessions
        self._session_timeout = timedelta(seconds=session_timeout_seconds)
        self._cleanup_interval = cleanup_interval_seconds
        self._last_cleanup = datetime.utcnow()

    def create_session(
        self,
        total_queries: int,
        name: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None
    ) -> FingerprintSession:
        """Create a new fingerprinting session."""
        with self._lock:
            # Trigger cleanup if needed
            self._maybe_cleanup()

            # Check capacity
            if len(self._sessions) >= self._max_sessions:
                self._cleanup_expired()
                if len(self._sessions) >= self._max_sessions:
                    raise RuntimeError("Maximum session limit reached")

            session_id = str(uuid.uuid4())
            now = datetime.utcnow()

            session = FingerprintSession(
                session_id=session_id,
                created_at=now,
                expires_at=now + self._session_timeout,
                status=SessionStatus.CREATED,
                total_queries=total_queries,
                name=name,
                metadata=metadata
            )

            self._sessions[session_id] = session
            logger.info(f"Created session: {session_id}")
            return session

    def get_session(self, session_id: str) -> Optional[FingerprintSession]:
        """Get a session by ID."""
        with self._lock:
            session = self._sessions.get(session_id)
            if session and session.is_expired():
                session.status = SessionStatus.EXPIRED
            return session

    def submit_answer(
        self,
        session_id: str,
        query_index: int,
        answer: str
    ) -> Optional[FingerprintSession]:
        """Submit an answer for a specific query."""
        with self._lock:
            session = self._sessions.get(session_id)
            if not session:
                return None

            if session.is_expired():
                session.status = SessionStatus.EXPIRED
                return session

            if session.status == SessionStatus.COMPLETED:
                return session

            # Update session
            session.answers[query_index] = answer
            session.status = SessionStatus.IN_PROGRESS

            if session.is_complete:
                session.status = SessionStatus.COMPLETED

            logger.debug(
                f"Session {session_id}: submitted answer {query_index}, "
                f"{session.answers_submitted}/{session.total_queries} complete"
            )
            return session

    def get_answers(self, session_id: str) -> Optional[List[str]]:
        """Get all answers in order for a session."""
        with self._lock:
            session = self._sessions.get(session_id)
            if not session or not session.is_complete:
                return None

            return [
                session.answers[i]
                for i in range(session.total_queries)
            ]

    def set_result(
        self,
        session_id: str,
        result: Dict[str, Any]
    ) -> bool:
        """Store fingerprinting result for a session."""
        with self._lock:
            session = self._sessions.get(session_id)
            if not session:
                return False
            session.result = result
            return True

    def delete_session(self, session_id: str) -> bool:
        """Delete a session."""
        with self._lock:
            if session_id in self._sessions:
                del self._sessions[session_id]
                logger.info(f"Deleted session: {session_id}")
                return True
            return False

    def get_active_sessions_count(self) -> int:
        """Get count of active (non-expired) sessions."""
        with self._lock:
            return sum(
                1 for s in self._sessions.values()
                if not s.is_expired()
            )

    def _maybe_cleanup(self):
        """Trigger cleanup if enough time has passed."""
        now = datetime.utcnow()
        if (now - self._last_cleanup).total_seconds() > self._cleanup_interval:
            self._cleanup_expired()
            self._last_cleanup = now

    def _cleanup_expired(self):
        """Remove expired sessions."""
        expired = [
            sid for sid, session in self._sessions.items()
            if session.is_expired()
        ]
        for sid in expired:
            del self._sessions[sid]
        if expired:
            logger.info(f"Cleaned up {len(expired)} expired sessions")


# Global session manager instance
_session_manager: Optional[SessionManager] = None


def get_session_manager() -> SessionManager:
    """Get the global session manager instance."""
    global _session_manager
    if _session_manager is None:
        from ..core.config import settings
        _session_manager = SessionManager(
            max_sessions=settings.MAX_CONCURRENT_SESSIONS,
            session_timeout_seconds=settings.SESSION_TIMEOUT_SECONDS
        )
    return _session_manager
