import uuid
import datetime
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session
from app.models.entities import (
    Incident, IncidentEntity, AgentResult, ResponseAction, Transaction, LoginEvent, AuditLog
)
from app.schemas.schemas import (
    AnalyzeIncidentRequest, IncidentDetailResponse, IncidentResponse, RiskBreakdown,
    AttackGraph, AttackTimeline, AgentFinding, ResponseActionResponse
)
from app.ai.baseline_engine import BehavioralBaselineEngine
from app.ai.rule_engine import BankingRuleEngine
from app.ai.anomaly_detector import MLAnomalyDetector
from app.ai.risk_calculator import ExplainableRiskCalculator
from app.ai.agents.threat_analyst import ThreatAnalystAgent
from app.ai.agents.fraud_analyst import FraudAnalystAgent
from app.ai.agents.behaviour_analyst import BehaviourAnalystAgent
from app.ai.agents.forensics_agent import ForensicsAgent
from app.ai.agents.response_agent import ResponseAgent
from app.ai.agents.executive_report_agent import ExecutiveReportAgent

class AICorrelationCoordinator:
    """
    Orchestrates the 11-stage AI and Correlation Engine pipeline.
    Creates or updates real Incident records with explainable risk, dynamic attack graph, and timeline.
    """
    
    @staticmethod
    def run_analysis(
        db: Session,
        account_number: Optional[str] = None,
        transaction_ref: Optional[str] = None,
        ip_address: Optional[str] = None,
        device_ref: Optional[str] = None,
        trigger_reason: str = "Manual Investigation Trigger"
    ) -> IncidentDetailResponse:
        
        # 1. Fetch Target Entities
        target_tx = db.query(Transaction).filter(Transaction.transaction_ref == transaction_ref).first() if transaction_ref else None
        if not target_tx and account_number:
            target_tx = db.query(Transaction).filter(Transaction.account_number == account_number).order_by(Transaction.timestamp.desc()).first()
            
        target_login = db.query(LoginEvent).filter(LoginEvent.account_number == account_number).order_by(LoginEvent.timestamp.desc()).first() if account_number else None
        
        if target_tx and not ip_address:
            ip_address = target_tx.ip_address
        if target_login and not ip_address:
            ip_address = target_login.ip_address
            
        # 2. Behavioral Baseline Engine
        baseline = BehavioralBaselineEngine.calculate_account_baseline(db, account_number) if account_number else None
        baseline_status = baseline.get("status") if baseline else "Insufficient historical data"

        # 3. Rule Engine
        rule_factors = BankingRuleEngine.evaluate_rules(
            db=db,
            account_number=account_number,
            target_tx=target_tx,
            target_login=target_login,
            baseline=baseline
        )

        # 4. ML Anomaly Detector
        ml_factors = MLAnomalyDetector.detect_transaction_anomalies(db, account_number, target_tx) if account_number else []
        all_factors = rule_factors + ml_factors

        # 5. Risk Scoring Engine
        risk_breakdown = ExplainableRiskCalculator.calculate_risk(all_factors, baseline_status)

        # 6. Multi-Agent Analysis
        # Threat Analyst
        threat_finding = ThreatAnalystAgent.run(db, account_number=account_number, ip_address=ip_address)
        # Fraud Analyst
        fraud_finding = FraudAnalystAgent.run(db, account_number=account_number, target_tx=target_tx, baseline=baseline)
        # Behaviour Analyst
        behaviour_finding = BehaviourAnalystAgent.run(db, account_number=account_number, target_login=target_login, target_tx=target_tx, baseline=baseline)
        # Digital Forensics Agent (Constructs real graph & timeline)
        forensics_finding, timeline, graph = ForensicsAgent.run(db, account_number=account_number, transaction_ref=transaction_ref, ip_address=ip_address)
        # Response Agent
        response_finding, recommended_actions = ResponseAgent.run(
            risk_breakdown=risk_breakdown,
            account_number=account_number,
            transaction_ref=target_tx.transaction_ref if target_tx else None,
            ip_address=ip_address,
            device_ref=device_ref
        )
        
        # Calculate financial exposure
        financial_exposure = target_tx.amount if target_tx else 0.0
        currency = target_tx.currency if target_tx else "INR"

        agent_findings = [threat_finding, fraud_finding, behaviour_finding, forensics_finding, response_finding]

        # Executive Report Agent
        incident_ref = f"INC-{datetime.datetime.utcnow().strftime('%Y%m%d')}-{uuid.uuid4().hex[:6].upper()}"
        exec_finding = ExecutiveReportAgent.run(
            incident_ref=incident_ref,
            account_number=account_number,
            risk_breakdown=risk_breakdown,
            agent_findings=agent_findings,
            timeline=timeline,
            graph=graph,
            financial_exposure=financial_exposure,
            currency=currency
        )
        agent_findings.append(exec_finding)

        # 7. Persist Incident & Entities to Database if risk >= 30 or manually triggered
        incident_title = f"Cyber Fraud Anomaly: {risk_breakdown.risk_level} Risk on Account {account_number or 'Telemetry'}"
        
        incident_db = Incident(
            incident_ref=incident_ref,
            title=incident_title,
            severity=risk_breakdown.risk_level,
            status="OPEN" if risk_breakdown.total_score >= 30 else "RESOLVED",
            risk_score=risk_breakdown.total_score,
            financial_exposure=financial_exposure,
            affected_account=account_number,
            description=exec_finding.metadata.get("synthesis_markdown", f"Trigger: {trigger_reason}"),
            timeline_json=timeline.model_dump(),
            graph_json=graph.model_dump(),
            risk_breakdown_json=risk_breakdown.model_dump(),
            ai_synthesis=exec_finding.metadata.get("synthesis_markdown", "")
        )
        db.add(incident_db)
        db.commit()
        db.refresh(incident_db)

        # Save Incident Entities
        for n in graph.nodes:
            inc_ent = IncidentEntity(
                incident_id=incident_db.id,
                entity_type=n.type,
                entity_value=n.id,
                role_in_incident=n.risk_level
            )
            db.add(inc_ent)

        # Save Agent Results
        for af in agent_findings:
            ag_res = AgentResult(
                incident_id=incident_db.id,
                agent_name=af.agent_name,
                status=af.status,
                summary=af.summary,
                findings_json={"key_findings": af.key_findings},
                score=af.score,
                recommendations_json={"recommendations": af.recommendations}
            )
            db.add(ag_res)

        # Save Response Actions requiring Human Approval
        saved_actions = []
        for ra in recommended_actions:
            ra_db = ResponseAction(
                incident_id=incident_db.id,
                action_type=ra.action_type,
                target_entity=ra.target_entity,
                rationale=ra.rationale,
                status="PENDING_APPROVAL",
                recommended_by="AI_RESPONSE_AGENT"
            )
            db.add(ra_db)
            db.commit()
            db.refresh(ra_db)
            saved_actions.append(ra_db)

        db.commit()

        return IncidentDetailResponse(
            id=incident_db.id,
            incident_ref=incident_db.incident_ref,
            title=incident_db.title,
            severity=incident_db.severity,
            status=incident_db.status,
            risk_score=incident_db.risk_score,
            financial_exposure=incident_db.financial_exposure,
            affected_account=incident_db.affected_account,
            description=incident_db.description,
            created_at=incident_db.created_at,
            updated_at=incident_db.updated_at,
            timeline=timeline.events,
            graph=graph,
            risk_breakdown=risk_breakdown,
            ai_synthesis=incident_db.ai_synthesis,
            agent_results=agent_findings,
            response_actions=[ResponseActionResponse.model_validate(ra) for ra in saved_actions]
        )
