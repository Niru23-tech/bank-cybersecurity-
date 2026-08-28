from typing import Dict, Any, List, Optional
import datetime
from app.schemas.schemas import AgentFinding, RiskBreakdown, AttackTimeline, AttackGraph

class ExecutiveReportAgent:
    """
    Generates an executive incident report derived solely from verified database evidence.
    """
    
    @staticmethod
    def run(
        incident_ref: str,
        account_number: Optional[str],
        risk_breakdown: RiskBreakdown,
        agent_findings: List[AgentFinding],
        timeline: AttackTimeline,
        graph: AttackGraph,
        financial_exposure: float = 0.0,
        currency: str = "INR"
    ) -> AgentFinding:
        lines = []
        lines.append(f"# BANK CYBERSECURITY & FRAUD INCIDENT DOSSIER: {incident_ref}")
        lines.append(f"**Generated**: {datetime.datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S UTC')}")
        lines.append(f"**Risk Classification**: {risk_breakdown.risk_level} (Score: {risk_breakdown.total_score}/100)")
        lines.append(f"**Target Account**: {account_number or 'Multiple / Infrastructure'}")
        lines.append(f"**Financial Exposure At Risk**: {currency} {financial_exposure:,.2f}")
        lines.append(f"**Baseline Readiness**: {risk_breakdown.baseline_status}")
        lines.append("\n## 1. Executive Summary")
        lines.append(
            f"The multi-agent correlation engine detected a {risk_breakdown.risk_level} severity incident "
            f"involving {len(graph.nodes)} infrastructure & entity nodes and {len(timeline.events)} correlated events. "
            f"Risk was evaluated across Threat Intelligence, Behavioral Analytics, ML Anomaly Detection, and Transaction Outflow."
        )
        
        lines.append("\n## 2. Contributing Risk Factors & Evidence")
        if risk_breakdown.factors:
            for idx, factor in enumerate(risk_breakdown.factors, 1):
                lines.append(f"{idx}. **{factor.title}** (+{factor.points} pts) [{factor.severity}]")
                lines.append(f"   - *Category*: {factor.category}")
                lines.append(f"   - *Evidence*: {factor.evidence}")
        else:
            lines.append("No adverse risk factors identified.")
            
        lines.append("\n## 3. Specialized Multi-Agent Intelligence Summaries")
        for ag in agent_findings:
            if ag.agent_name != "Executive Report Agent":
                lines.append(f"### {ag.agent_name} (Score: {ag.score}/100)")
                lines.append(f"{ag.summary}")
                for kf in ag.key_findings:
                    lines.append(f"- {kf}")
                    
        lines.append("\n## 4. Chronological Event Trajectory")
        for ev in timeline.events:
            lines.append(f"- `[{ev.timestamp}]` **{ev.event_name}** ({ev.severity}) - {ev.description} *(Source: {ev.source})*")
            
        lines.append("\n## 5. Governance & Human-In-The-Loop Signoff")
        lines.append("All proposed mitigation actions are currently staged for mandatory security analyst approval.")
        
        synthesis_text = "\n".join(lines)
        
        return AgentFinding(
            agent_name="Executive Report Agent",
            status="COMPLETED",
            score=risk_breakdown.total_score,
            summary="Executive Report Agent generated a comprehensive, audit-ready incident dossier from live evidence.",
            key_findings=[
                f"Generated formal incident dossier for {incident_ref}.",
                f"Documented {len(risk_breakdown.factors)} verified evidence factors and {len(timeline.events)} timeline events."
            ],
            recommendations=["Export PDF/Markdown dossier for Internal Audit and SOC management review."],
            metadata={"synthesis_markdown": synthesis_text}
        )
