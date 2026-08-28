from typing import List, Optional
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.entities import AuditLog, User
from app.schemas.schemas import AuditLogResponse
from app.security.auth import get_current_user

router = APIRouter(prefix="/audit", tags=["Security Audit Trail"])

@router.get("/", response_model=List[AuditLogResponse])
def get_audit_logs(
    limit: int = 50,
    action_filter: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(AuditLog)
    if action_filter:
        query = query.filter(AuditLog.action.ilike(f"%{action_filter}%"))
    return query.order_by(AuditLog.timestamp.desc()).limit(limit).all()
