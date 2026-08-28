import datetime
from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.entities import (
    Account, Incident, Transaction, ThreatIndicator, DataSource,
    ResponseAction, SecurityEvent, LoginEvent, User
)
from app.schemas.schemas import DashboardStatsResponse
from app.security.auth import get_current_user

router = APIRouter(prefix="/dashboard", tags=["SOC Dashboard"])

@router.get("/stats", response_model=DashboardStatsResponse)
def get_dashboard_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    accounts_count = db.query(Account).count()
    active_incidents = db.query(Incident).filter(Incident.status.in_(["OPEN", "UNDER_INVESTIGATION"])).count()
    
    suspicious_tx_count = db.query(Transaction).filter(
        Transaction.status.in_(["FLAGGED", "FROZEN", "REJECTED"])
    ).count()
    
    critical_threats_count = db.query(ThreatIndicator).filter(
        ThreatIndicator.severity.in_(["CRITICAL", "HIGH"])
    ).count()
    
    financial_exposure_sum = db.query(func.sum(Incident.financial_exposure)).filter(
        Incident.status.in_(["OPEN", "UNDER_INVESTIGATION"])
    ).scalar() or 0.0
    
    connected_sources = db.query(DataSource).filter(DataSource.status == "CONNECTED").count()
    total_sources = 7  # 7 production adapters
    
    unresolved_responses = db.query(ResponseAction).filter(
        ResponseAction.status == "PENDING_APPROVAL"
    ).count()
    
    # Check last event timestamp across transactions, logins, security events
    last_tx = db.query(Transaction.timestamp).order_by(Transaction.timestamp.desc()).first()
    last_login = db.query(LoginEvent.timestamp).order_by(LoginEvent.timestamp.desc()).first()
    last_sec = db.query(SecurityEvent.timestamp).order_by(SecurityEvent.timestamp.desc()).first()
    
    timestamps = [t[0] for t in [last_tx, last_login, last_sec] if t and t[0]]
    latest_ts = max(timestamps) if timestamps else None

    return DashboardStatsResponse(
        monitored_accounts_count=accounts_count,
        active_incidents_count=active_incidents,
        suspicious_transactions_count=suspicious_tx_count,
        critical_threats_count=critical_threats_count,
        financial_exposure_total=float(financial_exposure_sum),
        currency="INR",
        connected_data_sources_count=connected_sources,
        total_data_sources_count=total_sources,
        unresolved_responses_count=unresolved_responses,
        last_event_timestamp=latest_ts
    )

@router.get("/recent-feed")
def get_recent_feed(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Returns combined chronological feed of genuine telemetry events."""
    feed = []
    
    # Fetch recent transactions
    txs = db.query(Transaction).order_by(Transaction.timestamp.desc()).limit(10).all()
    for t in txs:
        feed.append({
            "id": f"tx_{t.id}",
            "type": "TRANSACTION",
            "title": f"Transaction {t.transaction_ref}",
            "subtitle": f"{t.currency} {t.amount:,.2f} to {t.beneficiary_ref or 'Direct'}",
            "severity": "HIGH" if t.status in ["FLAGGED", "FROZEN"] or t.amount >= 200000 else "LOW",
            "timestamp": t.timestamp.isoformat(),
            "source": t.source_type
        })
        
    # Fetch recent logins
    logins = db.query(LoginEvent).order_by(LoginEvent.timestamp.desc()).limit(10).all()
    for l in logins:
        feed.append({
            "id": f"login_{l.id}",
            "type": "LOGIN",
            "title": f"Login {l.auth_result}",
            "subtitle": f"IP: {l.ip_address} | Account: {l.account_number or 'N/A'}",
            "severity": "HIGH" if l.auth_result != "SUCCESS" else "LOW",
            "timestamp": l.timestamp.isoformat(),
            "source": l.source_type
        })
        
    # Fetch recent security alerts
    secs = db.query(SecurityEvent).order_by(SecurityEvent.timestamp.desc()).limit(10).all()
    for s in secs:
        feed.append({
            "id": f"sec_{s.id}",
            "type": "SECURITY_EVENT",
            "title": f"Alert: {s.event_type}",
            "subtitle": s.description,
            "severity": s.severity,
            "timestamp": s.timestamp.isoformat(),
            "source": s.source_system
        })
        
    feed.sort(key=lambda x: x["timestamp"], reverse=True)
    return feed[:15]
