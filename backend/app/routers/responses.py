import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.entities import ResponseAction, Account, Transaction, IPAddress, AuditLog, User
from app.schemas.schemas import ResponseActionResponse, ResponseActionDecision
from app.security.auth import get_current_analyst

router = APIRouter(prefix="/responses", tags=["Human-in-the-Loop Response Actions"])

@router.get("/", response_model=List[ResponseActionResponse])
def list_response_actions(
    status_filter: Optional[str] = None,
    current_user: User = Depends(get_current_analyst),
    db: Session = Depends(get_db)
):
    query = db.query(ResponseAction)
    if status_filter:
        query = query.filter(ResponseAction.status == status_filter)
    return query.order_by(ResponseAction.created_at.desc()).all()

@router.post("/{action_id}/decision", response_model=ResponseActionResponse)
def decide_response_action(
    action_id: int,
    decision_in: ResponseActionDecision,
    request: Request,
    current_user: User = Depends(get_current_analyst),
    db: Session = Depends(get_db)
):
    action = db.query(ResponseAction).filter(ResponseAction.id == action_id).first()
    if not action:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Response action not found.")
        
    if action.status != "PENDING_APPROVAL":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Action is already processed with status: {action.status}"
        )
        
    action.approved_by = current_user.username
    action.approved_at = datetime.datetime.utcnow()
    action.audit_comment = decision_in.comment
    
    if decision_in.decision == "APPROVE":
        action.status = "EXECUTED"
        
        # Execute target mitigation
        if action.action_type == "LOCK_ACCOUNT":
            acc = db.query(Account).filter(Account.account_number == action.target_entity).first()
            if acc:
                acc.status = "FROZEN"
        elif action.action_type == "FREEZE_TRANSACTION":
            tx = db.query(Transaction).filter(Transaction.transaction_ref == action.target_entity).first()
            if tx:
                tx.status = "FROZEN"
        elif action.action_type == "BLOCK_IP":
            ip_rec = db.query(IPAddress).filter(IPAddress.ip_address == action.target_entity).first()
            if ip_rec:
                ip_rec.indicator_type = "MALICIOUS"
                ip_rec.reputation_score = 95.0
    else:
        action.status = "REJECTED"
        
    db.commit()
    db.refresh(action)
    
    # Audit log
    audit = AuditLog(
        user_username=current_user.username,
        action=f"HUMAN_DECISION_{decision_in.decision}",
        entity_type="RESPONSE_ACTION",
        entity_id=str(action.id),
        details_json={
            "action_type": action.action_type,
            "target_entity": action.target_entity,
            "decision": decision_in.decision,
            "comment": decision_in.comment
        },
        ip_address=request.client.host if request.client else "127.0.0.1",
        status="SUCCESS"
    )
    db.add(audit)
    db.commit()
    
    return action
