import datetime
import uuid
from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.entities import (
    Account, UserProfile, Device, IPAddress, Server, LoginEvent, Transaction,
    SecurityEvent, ThreatIndicator, AuditLog, User
)
from app.schemas.schemas import (
    AccountCreate, AccountResponse,
    UserProfileCreate, UserProfileResponse,
    DeviceCreate, DeviceResponse,
    IPAddressCreate, IPAddressResponse,
    ServerCreate, ServerResponse,
    LoginEventCreate, LoginEventResponse,
    TransactionCreate, TransactionResponse,
    SecurityEventCreate, SecurityEventResponse,
    ThreatIndicatorCreate, ThreatIndicatorResponse
)
from app.security.auth import get_current_analyst, verify_api_key_or_user

router = APIRouter(prefix="/ingestion", tags=["Data Ingestion & Telemetry Center"])

def _log_ingestion(db: Session, username: str, entity_type: str, entity_id: str, client_ip: str):
    audit = AuditLog(
        user_username=username,
        action=f"INGEST_{entity_type.upper()}",
        entity_type=entity_type.upper(),
        entity_id=entity_id,
        details_json={"source": "MANUAL_INGESTION_CENTER"},
        ip_address=client_ip,
        status="SUCCESS"
    )
    db.add(audit)
    db.commit()

# 1. Account Ingestion
@router.post("/account", response_model=AccountResponse)
def ingest_account(
    payload: AccountCreate,
    request: Request,
    auth_identity: Any = Depends(verify_api_key_or_user),
    db: Session = Depends(get_db)
):
    existing = db.query(Account).filter(Account.account_number == payload.account_number).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Account number already registered.")
        
    acc = Account(
        account_number=payload.account_number,
        customer_ref=payload.customer_ref,
        account_type=payload.account_type,
        status=payload.status,
        branch=payload.branch,
        risk_classification=payload.risk_classification,
        balance=payload.balance,
        currency=payload.currency,
        source_type=payload.source_type,
        source_id=payload.source_id
    )
    db.add(acc)
    db.commit()
    db.refresh(acc)
    
    username = auth_identity.username if isinstance(auth_identity, User) else "API_SYSTEM"
    client_ip = request.client.host if request.client else "127.0.0.1"
    _log_ingestion(db, username, "ACCOUNT", acc.account_number, client_ip)
    
    return acc

@router.get("/accounts", response_model=List[AccountResponse])
def list_accounts(
    current_user: User = Depends(get_current_analyst),
    db: Session = Depends(get_db)
):
    return db.query(Account).order_by(Account.created_at.desc()).all()

# 2. User Profile Ingestion
@router.post("/user-profile", response_model=UserProfileResponse)
def ingest_user_profile(
    payload: UserProfileCreate,
    request: Request,
    auth_identity: Any = Depends(verify_api_key_or_user),
    db: Session = Depends(get_db)
):
    existing = db.query(UserProfile).filter(UserProfile.user_id_ref == payload.user_id_ref).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="User ID reference already exists.")
        
    usr = UserProfile(
        user_id_ref=payload.user_id_ref,
        employee_ref=payload.employee_ref,
        role=payload.role,
        department=payload.department,
        status=payload.status,
        source_type=payload.source_type
    )
    db.add(usr)
    db.commit()
    db.refresh(usr)
    
    username = auth_identity.username if isinstance(auth_identity, User) else "API_SYSTEM"
    client_ip = request.client.host if request.client else "127.0.0.1"
    _log_ingestion(db, username, "USER_PROFILE", usr.user_id_ref, client_ip)
    
    return usr

# 3. Device Ingestion
@router.post("/device", response_model=DeviceResponse)
def ingest_device(
    payload: DeviceCreate,
    request: Request,
    auth_identity: Any = Depends(verify_api_key_or_user),
    db: Session = Depends(get_db)
):
    dev = Device(
        device_id_ref=payload.device_id_ref,
        account_number=payload.account_number,
        customer_ref=payload.customer_ref,
        device_type=payload.device_type,
        os=payload.os,
        browser=payload.browser,
        fingerprint=payload.fingerprint,
        is_trusted=payload.is_trusted,
        source_type=payload.source_type
    )
    db.add(dev)
    db.commit()
    db.refresh(dev)
    
    username = auth_identity.username if isinstance(auth_identity, User) else "API_SYSTEM"
    client_ip = request.client.host if request.client else "127.0.0.1"
    _log_ingestion(db, username, "DEVICE", dev.device_id_ref, client_ip)
    
    return dev

# 4. IP Ingestion
@router.post("/ip-address", response_model=IPAddressResponse)
def ingest_ip_address(
    payload: IPAddressCreate,
    request: Request,
    auth_identity: Any = Depends(verify_api_key_or_user),
    db: Session = Depends(get_db)
):
    ip_rec = IPAddress(
        ip_address=payload.ip_address,
        account_number=payload.account_number,
        country=payload.country,
        city=payload.city,
        isp=payload.isp,
        reputation_score=payload.reputation_score,
        indicator_type=payload.indicator_type,
        source_type=payload.source_type
    )
    db.add(ip_rec)
    db.commit()
    db.refresh(ip_rec)
    
    username = auth_identity.username if isinstance(auth_identity, User) else "API_SYSTEM"
    client_ip = request.client.host if request.client else "127.0.0.1"
    _log_ingestion(db, username, "IP_ADDRESS", ip_rec.ip_address, client_ip)
    
    return ip_rec

# 5. Server Ingestion
@router.post("/server", response_model=ServerResponse)
def ingest_server(
    payload: ServerCreate,
    request: Request,
    auth_identity: Any = Depends(verify_api_key_or_user),
    db: Session = Depends(get_db)
):
    existing = db.query(Server).filter(Server.server_id_ref == payload.server_id_ref).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Server ID reference already exists.")
        
    srv = Server(
        server_id_ref=payload.server_id_ref,
        server_name=payload.server_name,
        environment=payload.environment,
        ip_address=payload.ip_address,
        os=payload.os,
        department=payload.department,
        criticality=payload.criticality,
        monitoring_status=payload.monitoring_status,
        risk_level=payload.risk_level,
        source_type=payload.source_type
    )
    db.add(srv)
    db.commit()
    db.refresh(srv)
    
    username = auth_identity.username if isinstance(auth_identity, User) else "API_SYSTEM"
    client_ip = request.client.host if request.client else "127.0.0.1"
    _log_ingestion(db, username, "SERVER", srv.server_id_ref, client_ip)
    
    return srv

# 6. Login Event Ingestion
@router.post("/login", response_model=LoginEventResponse)
def ingest_login_event(
    payload: LoginEventCreate,
    request: Request,
    auth_identity: Any = Depends(verify_api_key_or_user),
    db: Session = Depends(get_db)
):
    login = LoginEvent(
        account_number=payload.account_number,
        user_ref=payload.user_ref,
        ip_address=payload.ip_address,
        device_ref=payload.device_ref,
        location=payload.location,
        auth_result=payload.auth_result,
        mfa_result=payload.mfa_result,
        failure_reason=payload.failure_reason,
        session_id=payload.session_id or f"SES-{uuid.uuid4().hex[:8].upper()}",
        timestamp=payload.timestamp or datetime.datetime.utcnow(),
        source_type=payload.source_type,
        source_id=payload.source_id,
        correlation_id=payload.correlation_id
    )
    db.add(login)
    db.commit()
    db.refresh(login)
    
    username = auth_identity.username if isinstance(auth_identity, User) else "API_SYSTEM"
    client_ip = request.client.host if request.client else "127.0.0.1"
    _log_ingestion(db, username, "LOGIN_EVENT", f"Login #{login.id} ({login.auth_result})", client_ip)
    
    return login

# 7. Transaction Ingestion
@router.post("/transaction", response_model=TransactionResponse)
def ingest_transaction(
    payload: TransactionCreate,
    request: Request,
    auth_identity: Any = Depends(verify_api_key_or_user),
    db: Session = Depends(get_db)
):
    tx_ref = payload.transaction_ref or f"TXN-{uuid.uuid4().hex[:10].upper()}"
    existing = db.query(Transaction).filter(Transaction.transaction_ref == tx_ref).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Transaction reference already exists.")
        
    tx = Transaction(
        transaction_ref=tx_ref,
        account_number=payload.account_number,
        amount=payload.amount,
        currency=payload.currency,
        transaction_type=payload.transaction_type,
        beneficiary_ref=payload.beneficiary_ref,
        is_new_beneficiary=payload.is_new_beneficiary,
        source_channel=payload.source_channel,
        destination_ref=payload.destination_ref,
        device_ref=payload.device_ref,
        ip_address=payload.ip_address,
        location=payload.location,
        status=payload.status,
        timestamp=payload.timestamp or datetime.datetime.utcnow(),
        source_type=payload.source_type,
        source_id=payload.source_id,
        correlation_id=payload.correlation_id
    )
    db.add(tx)
    db.commit()
    db.refresh(tx)
    
    username = auth_identity.username if isinstance(auth_identity, User) else "API_SYSTEM"
    client_ip = request.client.host if request.client else "127.0.0.1"
    _log_ingestion(db, username, "TRANSACTION", tx.transaction_ref, client_ip)
    
    return tx

# 8. Security Event Ingestion
@router.post("/security-event", response_model=SecurityEventResponse)
def ingest_security_event(
    payload: SecurityEventCreate,
    request: Request,
    auth_identity: Any = Depends(verify_api_key_or_user),
    db: Session = Depends(get_db)
):
    event_ref = payload.event_ref or f"SEC-{uuid.uuid4().hex[:8].upper()}"
    sec_ev = SecurityEvent(
        event_ref=event_ref,
        event_type=payload.event_type,
        severity=payload.severity,
        source_system=payload.source_system,
        account_number=payload.account_number,
        ip_address=payload.ip_address,
        device_ref=payload.device_ref,
        server_ref=payload.server_ref,
        description=payload.description,
        raw_payload=payload.raw_payload,
        timestamp=payload.timestamp or datetime.datetime.utcnow(),
        source_type=payload.source_type,
        correlation_id=payload.correlation_id
    )
    db.add(sec_ev)
    db.commit()
    db.refresh(sec_ev)
    
    username = auth_identity.username if isinstance(auth_identity, User) else "API_SYSTEM"
    client_ip = request.client.host if request.client else "127.0.0.1"
    _log_ingestion(db, username, "SECURITY_EVENT", sec_ev.event_ref, client_ip)
    
    return sec_ev

# 9. Threat Indicator Ingestion
@router.post("/threat-indicator", response_model=ThreatIndicatorResponse)
def ingest_threat_indicator(
    payload: ThreatIndicatorCreate,
    request: Request,
    auth_identity: Any = Depends(verify_api_key_or_user),
    db: Session = Depends(get_db)
):
    existing = db.query(ThreatIndicator).filter(ThreatIndicator.indicator_value == payload.indicator_value).first()
    if existing:
        existing.reputation = payload.reputation
        existing.severity = payload.severity
        existing.description = payload.description
        existing.last_seen = datetime.datetime.utcnow()
        db.commit()
        db.refresh(existing)
        return existing
        
    thr = ThreatIndicator(
        indicator_type=payload.indicator_type,
        indicator_value=payload.indicator_value,
        source=payload.source,
        reputation=payload.reputation,
        severity=payload.severity,
        description=payload.description,
        source_type=payload.source_type
    )
    db.add(thr)
    db.commit()
    db.refresh(thr)
    
    username = auth_identity.username if isinstance(auth_identity, User) else "API_SYSTEM"
    client_ip = request.client.host if request.client else "127.0.0.1"
    _log_ingestion(db, username, "THREAT_INDICATOR", thr.indicator_value, client_ip)
    
    return thr
