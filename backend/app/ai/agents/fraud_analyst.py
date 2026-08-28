from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session
from app.models.entities import Transaction
from app.schemas.schemas import AgentFinding

class FraudAnalystAgent:
    """
    Analyzes transactions, amounts, velocity, beneficiary changes, and financial patterns.
    """
    
    @staticmethod
    def run(
        db: Session,
        account_number: Optional[str] = None,
        target_tx: Optional[Transaction] = None,
        baseline: Optional[Dict[str, Any]] = None
    ) -> AgentFinding:
        key_findings: List[str] = []
        recommendations: List[str] = []
        fraud_score = 0
        
        txs = db.query(Transaction).filter(
            Transaction.account_number == account_number
        ).order_by(Transaction.timestamp.desc()).all() if account_number else []
        
        if target_tx:
            key_findings.append(f"Evaluating Transaction {target_tx.transaction_ref}: Amount {target_tx.currency} {target_tx.amount:,.2f} via {target_tx.source_channel}.")
            
            # High amount check
            if target_tx.amount >= 200000:
                fraud_score += 35
                key_findings.append(f"Financial Exposure: High-value transfer of {target_tx.currency} {target_tx.amount:,.2f} detected.")
                recommendations.append("Require manual secondary supervisor approval or place temporary 2-hour settlement hold.")
                
            # New beneficiary check
            if target_tx.is_new_beneficiary:
                fraud_score += 25
                key_findings.append(f"Beneficiary Alert: Destination '{target_tx.beneficiary_ref or 'Unknown'}' is a newly registered beneficiary.")
                recommendations.append("Enforce out-of-band SMS/voice verification for new beneficiary addition.")
                
            # Baseline deviation
            if baseline and baseline.get("is_baseline_ready"):
                avg_amt = baseline.get("metrics", {}).get("average_amount", 0.0)
                if avg_amt > 0 and target_tx.amount > (avg_amt * 2.5):
                    fraud_score += 30
                    key_findings.append(f"Volume Surge: Amount is {(target_tx.amount/avg_amt):.1f}x higher than historical average ({target_tx.currency} {avg_amt:,.2f}).")
        
        # Velocity check
        if len(txs) > 1:
            total_sum = sum(t.amount for t in txs)
            key_findings.append(f"Account cumulative transaction volume: {len(txs)} transactions totaling {txs[0].currency if txs else 'INR'} {total_sum:,.2f}.")
            if len(txs) >= 4:
                fraud_score += 15
                key_findings.append(f"High velocity: {len(txs)} transactions executed in observed telemetry window.")

        fraud_score = min(100, fraud_score)
        
        summary = (
            f"Fraud Analyst flagged {len(key_findings)} financial risk indicators. "
            f"Calculated fraud risk score of {fraud_score}/100."
            if key_findings else
            "No financial transaction anomalies detected."
        )
        
        return AgentFinding(
            agent_name="Fraud Analyst",
            status="COMPLETED",
            score=fraud_score,
            summary=summary,
            key_findings=key_findings if key_findings else ["No suspicious transaction patterns found."],
            recommendations=recommendations if recommendations else ["Standard transaction processing allowed."],
            metadata={"transactions_analyzed": len(txs)}
        )
