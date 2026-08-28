import datetime
import uuid
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.entities import (
    Account, UserProfile, Device, IPAddress, LoginEvent, Transaction,
    SecurityEvent, ThreatIndicator, AuditLog, User
)
from app.schemas.schemas import IncidentDetailResponse
from app.security.auth import get_current_analyst
from app.ai.coordinator import AICorrelationCoordinator

router = APIRouter(prefix="/simulator", tags=["Investigation Simulator & Manual Testing Workbench"])

class SimulatorScenarioStep(BaseModel):
    step_id: int
    step_type: str  # CREATE_ACCOUNT, NORMAL_LOGIN, NORMAL_TX, SUSPICIOUS_LOGIN, NEW_DEVICE, PASSWORD_CHANGE, NEW_BENEFICIARY_TX, THREAT_INDICATOR
    payload: Dict[str, Any]

class SimulatorScenarioRequest(BaseModel):
    account_number: str = Field(..., example="ACC-TEST-1001")
    customer_name: str = Field(default="Suresh Kumar", example="Suresh Kumar")
    steps: List[SimulatorScenarioStep]

@router.post("/execute-scenario", response_model=IncidentDetailResponse)
def execute_scenario(
    scenario: SimulatorScenarioRequest,
    request: Request,
    current_user: User = Depends(get_current_analyst),
    db: Session = Depends(get_db)
):
    """
    Executes an analyst-specified manual test sequence step-by-step into the database,
    and runs the AI correlation engine to evaluate the combined anomaly.
    """
    acc_num = scenario.account_number
    cust_ref = f"CUST-{acc_num.split('-')[-1]}"
    
    now = datetime.datetime.utcnow()
    # Ingest steps sequentially
    last_tx_ref = None
    last_ip = None
    last_dev = None

    for idx, step in enumerate(scenario.steps):
        stype = step.step_type
        p = step.payload
        step_time = now - datetime.timedelta(minutes=(len(scenario.steps) - idx) * 15)

        if stype == "CREATE_ACCOUNT":
            existing = db.query(Account).filter(Account.account_number == acc_num).first()
            if not existing:
                acc = Account(
                    account_number=acc_num,
                    customer_ref=cust_ref,
                    account_type=p.get("account_type", "SAVINGS"),
                    status="ACTIVE",
                    branch=p.get("branch", "Chennai Central"),
                    risk_classification="LOW",
                    balance=float(p.get("initial_balance", 750000.0)),
                    currency="INR",
                    source_type="MANUAL_SIMULATOR"
                )
                db.add(acc)
                
                # Also create UserProfile
                usr = UserProfile(
                    user_id_ref=cust_ref,
                    employee_ref=f"EMP-{acc_num.split('-')[-1]}",
                    role="CUSTOMER",
                    department="Retail Banking",
                    source_type="MANUAL_SIMULATOR"
                )
                db.add(usr)
                db.commit()

        elif stype in ["NORMAL_LOGIN", "SUSPICIOUS_LOGIN"]:
            ip = p.get("ip_address", "192.168.1.50")
            dev = p.get("device_ref", "DEV-CH-01")
            loc = p.get("location", "Chennai")
            last_ip = ip
            last_dev = dev
            
            # Register Device if not exists
            if not db.query(Device).filter(Device.device_id_ref == dev).first():
                db.add(Device(
                    device_id_ref=dev,
                    account_number=acc_num,
                    customer_ref=cust_ref,
                    device_type=p.get("device_type", "MOBILE"),
                    os=p.get("os", "Android 14"),
                    is_trusted=(stype == "NORMAL_LOGIN"),
                    source_type="MANUAL_SIMULATOR"
                ))
                
            # Register IP if not exists
            if not db.query(IPAddress).filter(IPAddress.ip_address == ip).first():
                db.add(IPAddress(
                    ip_address=ip,
                    account_number=acc_num,
                    city=loc,
                    country=p.get("country", "India"),
                    indicator_type=p.get("indicator_type", "CLEAN" if stype == "NORMAL_LOGIN" else "TOR_EXIT_NODE"),
                    source_type="MANUAL_SIMULATOR"
                ))
                
            db.add(LoginEvent(
                account_number=acc_num,
                user_ref=cust_ref,
                ip_address=ip,
                device_ref=dev,
                location=loc,
                auth_result=p.get("auth_result", "SUCCESS"),
                session_id=f"SES-SIM-{uuid.uuid4().hex[:6].upper()}",
                timestamp=step_time,
                source_type="MANUAL_SIMULATOR"
            ))
            db.commit()

        elif stype in ["NORMAL_TX", "NEW_BENEFICIARY_TX", "LARGE_TX"]:
            amt = float(p.get("amount", 5000.0))
            ben = p.get("beneficiary_ref", "BEN-ELEC-BILL")
            is_new = p.get("is_new_beneficiary", False)
            tx_ip = p.get("ip_address", last_ip or "192.168.1.50")
            tx_dev = p.get("device_ref", last_dev or "DEV-CH-01")
            tx_ref = f"TXN-SIM-{uuid.uuid4().hex[:8].upper()}"
            last_tx_ref = tx_ref
            
            db.add(Transaction(
                transaction_ref=tx_ref,
                account_number=acc_num,
                amount=amt,
                currency="INR",
                transaction_type=p.get("transaction_type", "TRANSFER"),
                beneficiary_ref=ben,
                is_new_beneficiary=is_new,
                source_channel=p.get("source_channel", "INTERNET_BANKING"),
                device_ref=tx_dev,
                ip_address=tx_ip,
                location=p.get("location", "Chennai"),
                status="COMPLETED",
                timestamp=step_time,
                source_type="MANUAL_SIMULATOR"
            ))
            db.commit()

        elif stype == "PASSWORD_CHANGE":
            db.add(SecurityEvent(
                event_ref=f"SEC-SIM-{uuid.uuid4().hex[:6].upper()}",
                event_type="PASSWORD_CHANGE",
                severity="HIGH",
                source_system="IAM_PORTAL",
                account_number=acc_num,
                ip_address=p.get("ip_address", last_ip or "185.220.101.5"),
                device_ref=p.get("device_ref", last_dev or "DEV-UNKNOWN"),
                description=p.get("description", "Password changed via unfamiliar IP and device prior to financial transfer."),
                timestamp=step_time,
                source_type="MANUAL_SIMULATOR"
            ))
            db.commit()

        elif stype == "THREAT_INDICATOR":
            ip_val = p.get("indicator_value", "185.220.101.5")
            if not db.query(ThreatIndicator).filter(ThreatIndicator.indicator_value == ip_val).first():
                db.add(ThreatIndicator(
                    indicator_type="IP",
                    indicator_value=ip_val,
                    source="FS-ISAC_INTEL",
                    reputation="MALICIOUS",
                    severity="CRITICAL",
                    description=p.get("description", "Known TOR exit relay linked to banking credential stuffing."),
                    source_type="MANUAL_SIMULATOR"
                ))
                db.commit()

    # Log simulator run
    audit = AuditLog(
        user_username=current_user.username,
        action="RUN_INVESTIGATION_SIMULATOR",
        entity_type="ACCOUNT",
        entity_id=acc_num,
        details_json={"steps_count": len(scenario.steps), "account_number": acc_num},
        ip_address=request.client.host if request.client else "127.0.0.1",
        status="SUCCESS"
    )
    db.add(audit)
    db.commit()

    # Trigger AI Correlation on the ingested scenario
    return AICorrelationCoordinator.run_analysis(
        db=db,
        account_number=acc_num,
        transaction_ref=last_tx_ref,
        ip_address=last_ip,
        device_ref=last_dev,
        trigger_reason="Investigation Simulator Scenario Execution"
    )
