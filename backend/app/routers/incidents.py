from typing import List, Optional
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.entities import Incident, AgentResult, ResponseAction, AuditLog, User
from app.schemas.schemas import (
    IncidentResponse, IncidentDetailResponse, AgentFinding, AttackGraph,
    TimelineEvent, RiskBreakdown, ResponseActionResponse
)
from app.security.auth import get_current_analyst

router = APIRouter(prefix="/incidents", tags=["Incident Management"])

class IncidentStatusUpdate(BaseModel):
    status: str  # OPEN, UNDER_INVESTIGATION, CONTAINED, RESOLVED, DISMISSED
    comment: Optional[str] = None

@router.get("/", response_model=List[IncidentResponse])
def list_incidents(
    status_filter: Optional[str] = None,
    current_user: User = Depends(get_current_analyst),
    db: Session = Depends(get_db)
):
    query = db.query(Incident)
    if status_filter:
        query = query.filter(Incident.status == status_filter)
    return query.order_by(Incident.created_at.desc()).all()

@router.get("/{incident_id}", response_model=IncidentDetailResponse)
def get_incident_detail(
    incident_id: int,
    current_user: User = Depends(get_current_analyst),
    db: Session = Depends(get_db)
):
    inc = db.query(Incident).filter(Incident.id == incident_id).first()
    if not inc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident not found.")
        
    # Fetch agent results
    agent_rows = db.query(AgentResult).filter(AgentResult.incident_id == inc.id).all()
    agent_findings = []
    for ar in agent_rows:
        kf = ar.findings_json.get("key_findings", []) if ar.findings_json else []
        recs = ar.recommendations_json.get("recommendations", []) if ar.recommendations_json else []
        agent_findings.append(AgentFinding(
            agent_name=ar.agent_name,
            status=ar.status,
            score=ar.score,
            summary=ar.summary,
            key_findings=kf,
            recommendations=recs
        ))
        
    # Fetch response actions
    actions = db.query(ResponseAction).filter(ResponseAction.incident_id == inc.id).all()
    
    # Parse graph & timeline
    graph_data = inc.graph_json or {"nodes": [], "edges": []}
    timeline_data = inc.timeline_json.get("events", []) if inc.timeline_json else []
    risk_breakdown = RiskBreakdown.model_validate(inc.risk_breakdown_json) if inc.risk_breakdown_json else None
    
    return IncidentDetailResponse(
        id=inc.id,
        incident_ref=inc.incident_ref,
        title=inc.title,
        severity=inc.severity,
        status=inc.status,
        risk_score=inc.risk_score,
        financial_exposure=inc.financial_exposure,
        affected_account=inc.affected_account,
        description=inc.description,
        created_at=inc.created_at,
        updated_at=inc.updated_at,
        timeline=[TimelineEvent.model_validate(e) for e in timeline_data],
        graph=AttackGraph.model_validate(graph_data),
        risk_breakdown=risk_breakdown,
        ai_synthesis=inc.ai_synthesis,
        agent_results=agent_findings,
        response_actions=[ResponseActionResponse.model_validate(a) for a in actions]
    )

@router.patch("/{incident_id}/status", response_model=IncidentResponse)
def update_incident_status(
    incident_id: int,
    payload: IncidentStatusUpdate,
    request: Request,
    current_user: User = Depends(get_current_analyst),
    db: Session = Depends(get_db)
):
    inc = db.query(Incident).filter(Incident.id == incident_id).first()
    if not inc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident not found.")
        
    old_status = inc.status
    inc.status = payload.status
    db.commit()
    db.refresh(inc)
    
    audit = AuditLog(
        user_username=current_user.username,
        action="UPDATE_INCIDENT_STATUS",
        entity_type="INCIDENT",
        entity_id=inc.incident_ref,
        details_json={"old_status": old_status, "new_status": inc.status, "comment": payload.comment},
        ip_address=request.client.host if request.client else "127.0.0.1",
        status="SUCCESS"
    )
    db.add(audit)
    db.commit()
    
    return inc
