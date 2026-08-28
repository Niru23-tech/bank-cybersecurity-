import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.entities import Server, SecurityEvent, AuditLog, User
from app.schemas.schemas import ServerResponse, SecurityEventResponse
from app.security.auth import get_current_analyst

router = APIRouter(prefix="/servers", tags=["Server & Infrastructure Monitoring"])

@router.get("/", response_model=List[ServerResponse])
def list_servers(
    current_user: User = Depends(get_current_analyst),
    db: Session = Depends(get_db)
):
    return db.query(Server).order_by(Server.criticality.desc(), Server.created_at.desc()).all()

@router.get("/{server_id}/events", response_model=List[SecurityEventResponse])
def get_server_security_events(
    server_id: str,
    current_user: User = Depends(get_current_analyst),
    db: Session = Depends(get_db)
):
    return db.query(SecurityEvent).filter(SecurityEvent.server_ref == server_id).order_by(SecurityEvent.timestamp.desc()).all()

@router.post("/{server_id}/ping", response_model=ServerResponse)
def ping_server(
    server_id: str,
    request: Request,
    current_user: User = Depends(get_current_analyst),
    db: Session = Depends(get_db)
):
    """Sends telemetry heartbeat ping to server and updates last telemetry timestamp."""
    server = db.query(Server).filter(Server.server_id_ref == server_id).first()
    if not server:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Server not found.")
        
    server.last_telemetry_at = datetime.datetime.utcnow()
    server.monitoring_status = "ACTIVE"
    db.commit()
    db.refresh(server)
    
    audit = AuditLog(
        user_username=current_user.username,
        action="SERVER_TELEMETRY_PING",
        entity_type="SERVER",
        entity_id=server.server_id_ref,
        details_json={"server_name": server.server_name, "status": "ACTIVE"},
        ip_address=request.client.host if request.client else "127.0.0.1",
        status="SUCCESS"
    )
    db.add(audit)
    db.commit()
    
    return server

@router.post("/{server_id}/scan")
def trigger_server_scan(
    server_id: str,
    request: Request,
    current_user: User = Depends(get_current_analyst),
    db: Session = Depends(get_db)
):
    """Runs a simulated vulnerability / compliance check on server infrastructure."""
    server = db.query(Server).filter(Server.server_id_ref == server_id).first()
    if not server:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Server not found.")
        
    sec_events_count = db.query(SecurityEvent).filter(SecurityEvent.server_ref == server_id).count()
    server.last_telemetry_at = datetime.datetime.utcnow()
    db.commit()
    
    audit = AuditLog(
        user_username=current_user.username,
        action="SERVER_SECURITY_SCAN",
        entity_type="SERVER",
        entity_id=server.server_id_ref,
        details_json={"events_detected": sec_events_count},
        ip_address=request.client.host if request.client else "127.0.0.1",
        status="SUCCESS"
    )
    db.add(audit)
    db.commit()
    
    return {
        "status": "COMPLETED",
        "server_id": server.server_id_ref,
        "server_name": server.server_name,
        "security_events_found": sec_events_count,
        "compliance_status": "COMPLIANT" if sec_events_count == 0 else "SECURITY_ALERTS_DETECTED",
        "scanned_at": datetime.datetime.utcnow().isoformat()
    }
