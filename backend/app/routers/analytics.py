from typing import Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.entities import User
from app.schemas.schemas import AnalyzeIncidentRequest, IncidentDetailResponse, AttackGraph
from app.security.auth import get_current_analyst
from app.ai.coordinator import AICorrelationCoordinator
from app.ai.baseline_engine import BehavioralBaselineEngine
from app.ai.agents.forensics_agent import ForensicsAgent

router = APIRouter(prefix="/analytics", tags=["AI Analytics & Correlation Engine"])

@router.post("/analyze-incident", response_model=IncidentDetailResponse)
def trigger_analysis(
    payload: AnalyzeIncidentRequest,
    current_user: User = Depends(get_current_analyst),
    db: Session = Depends(get_db)
):
    """Triggers the full multi-agent correlation pipeline on actual database entities."""
    return AICorrelationCoordinator.run_analysis(
        db=db,
        account_number=payload.account_number,
        transaction_ref=payload.transaction_ref,
        ip_address=payload.ip_address,
        device_ref=payload.device_ref,
        trigger_reason=payload.trigger_reason or "Security Analyst Investigation"
    )

@router.get("/baseline/{account_number}")
def get_account_baseline(
    account_number: str,
    current_user: User = Depends(get_current_analyst),
    db: Session = Depends(get_db)
):
    """Calculates live behavioral baseline for account. Returns 'Insufficient historical data' if < threshold."""
    return BehavioralBaselineEngine.calculate_account_baseline(db, account_number)

@router.get("/correlation-graph/{account_number}", response_model=AttackGraph)
def get_correlation_graph(
    account_number: str,
    current_user: User = Depends(get_current_analyst),
    db: Session = Depends(get_db)
):
    """Reconstructs real entity graph without executing a new incident generation."""
    _, _, graph = ForensicsAgent.run(db, account_number=account_number)
    return graph
