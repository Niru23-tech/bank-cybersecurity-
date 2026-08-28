from typing import List, Dict, Any
from app.schemas.schemas import RiskFactor, RiskBreakdown

class ExplainableRiskCalculator:
    """
    Computes an itemized, explainable additive risk score directly from evidence factors.
    Guarantees that every point scored corresponds to a specific factual contributor.
    """
    
    @staticmethod
    def calculate_risk(factors: List[RiskFactor], baseline_status: str) -> RiskBreakdown:
        if not factors:
            return RiskBreakdown(
                total_score=0,
                risk_level="LOW",
                factors=[],
                baseline_status=baseline_status
            )
            
        raw_score = sum(f.points for f in factors)
        total_score = min(100, max(0, raw_score))
        
        if total_score >= 80:
            risk_level = "CRITICAL"
        elif total_score >= 60:
            risk_level = "HIGH"
        elif total_score >= 30:
            risk_level = "MEDIUM"
        else:
            risk_level = "LOW"
            
        return RiskBreakdown(
            total_score=total_score,
            risk_level=risk_level,
            factors=factors,
            baseline_status=baseline_status
        )
