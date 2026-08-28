from typing import Dict, Any, List, Optional
import numpy as np
from sqlalchemy.orm import Session
from app.models.entities import Transaction, LoginEvent, Device, IPAddress

MIN_TRANSACTIONS_FOR_BASELINE = 3
MIN_LOGINS_FOR_BASELINE = 3

class BehavioralBaselineEngine:
    """
    Computes baseline profile exclusively from actual historical database events.
    Returns 'Insufficient historical data' if minimum statistical threshold is not met.
    Never invents artificial baselines.
    """
    
    @staticmethod
    def calculate_account_baseline(db: Session, account_number: str) -> Dict[str, Any]:
        tx_records = db.query(Transaction).filter(
            Transaction.account_number == account_number,
            Transaction.status.in_(["COMPLETED", "PENDING", "FLAGGED"])
        ).all()
        
        login_records = db.query(LoginEvent).filter(
            LoginEvent.account_number == account_number,
            LoginEvent.auth_result == "SUCCESS"
        ).all()
        
        device_records = db.query(Device).filter(
            Device.account_number == account_number
        ).all()
        
        tx_count = len(tx_records)
        login_count = len(login_records)
        device_count = len(device_records)
        
        if tx_count < MIN_TRANSACTIONS_FOR_BASELINE and login_count < MIN_LOGINS_FOR_BASELINE:
            return {
                "is_baseline_ready": False,
                "status": "Insufficient historical data",
                "message": "Insufficient historical behaviour available for anomaly comparison.",
                "tx_count": tx_count,
                "login_count": login_count,
                "device_count": device_count,
                "metrics": None
            }
            
        amounts = [t.amount for t in tx_records] if tx_records else []
        avg_amount = float(np.mean(amounts)) if amounts else 0.0
        max_amount = float(np.max(amounts)) if amounts else 0.0
        std_amount = float(np.std(amounts)) if len(amounts) > 1 else 0.0
        
        typical_locations = list(set([t.location for t in tx_records if t.location] + [l.location for l in login_records if l.location]))
        known_devices = list(set([d.device_id_ref for d in device_records] + [l.device_ref for l in login_records if l.device_ref]))
        known_ips = list(set([l.ip_address for l in login_records if l.ip_address] + [t.ip_address for t in tx_records if t.ip_address]))
        known_beneficiaries = list(set([t.beneficiary_ref for t in tx_records if t.beneficiary_ref]))
        
        return {
            "is_baseline_ready": True,
            "status": "Baseline established",
            "message": f"Baseline computed from {tx_count} transactions and {login_count} verified logins.",
            "tx_count": tx_count,
            "login_count": login_count,
            "device_count": device_count,
            "metrics": {
                "average_amount": avg_amount,
                "max_amount": max_amount,
                "std_amount": std_amount,
                "typical_locations": typical_locations,
                "known_devices": known_devices,
                "known_ips": known_ips,
                "known_beneficiaries": known_beneficiaries
            }
        }
