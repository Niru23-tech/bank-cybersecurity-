from typing import Dict, Any, List, Optional
import numpy as np
from sklearn.ensemble import IsolationForest
from sqlalchemy.orm import Session
from app.models.entities import Transaction
from app.schemas.schemas import RiskFactor

class MLAnomalyDetector:
    """
    Applies Isolation Forest & robust statistics to detect numerical/multivariate anomalies.
    Gracefully handles empty and low-count datasets without generating synthetic records.
    """
    
    @staticmethod
    def detect_transaction_anomalies(db: Session, account_number: str, current_tx: Optional[Transaction] = None) -> List[RiskFactor]:
        factors: List[RiskFactor] = []
        
        all_txs = db.query(Transaction).filter(
            Transaction.account_number == account_number
        ).all()
        
        if len(all_txs) < 5:
            # Not enough data for statistical model fitting
            return factors
            
        amounts = [t.amount for t in all_txs]
        hours = [t.timestamp.hour for t in all_txs]
        is_new_ben = [1 if t.is_new_beneficiary else 0 for t in all_txs]
        
        X = np.column_stack([amounts, hours, is_new_ben])
        
        try:
            iso = IsolationForest(contamination=0.15, random_state=42)
            preds = iso.fit_predict(X)
            
            # If current_tx is provided, check its score
            if current_tx:
                cur_x = np.array([[current_tx.amount, current_tx.timestamp.hour, 1 if current_tx.is_new_beneficiary else 0]])
                pred = iso.predict(cur_x)[0]
                if pred == -1:
                    score = float(iso.score_samples(cur_x)[0])
                    factors.append(RiskFactor(
                        category="ML_ISOLATION_FOREST",
                        title="Multivariate Transaction Anomaly (Isolation Forest)",
                        points=15,
                        evidence=f"Isolation Forest model classified multivariate vector [Amount: {current_tx.amount}, Hour: {current_tx.timestamp.hour}, NewBen: {current_tx.is_new_beneficiary}] as anomalous (Anomaly score: {score:.3f}).",
                        severity="HIGH"
                    ))
        except Exception:
            pass
            
        return factors
