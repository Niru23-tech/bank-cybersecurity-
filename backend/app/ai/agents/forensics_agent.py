from typing import Dict, Any, List, Optional, Tuple, Set
from sqlalchemy.orm import Session
from app.models.entities import (
    Account, UserProfile, Device, IPAddress, Server,
    LoginEvent, Transaction, SecurityEvent, ThreatIndicator
)
from app.schemas.schemas import AgentFinding, AttackGraph, GraphNode, GraphEdge, AttackTimeline, TimelineEvent

class ForensicsAgent:
    """
    Digital Forensics Agent:
    Correlates stored entities and constructs exact chronological attack timeline and entity relationship graph.
    Never invents nodes, edges, or timestamps not present in the database.
    """
    
    @staticmethod
    def run(
        db: Session,
        account_number: Optional[str] = None,
        transaction_ref: Optional[str] = None,
        ip_address: Optional[str] = None
    ) -> Tuple[AgentFinding, AttackTimeline, AttackGraph]:
        nodes_dict: Dict[str, GraphNode] = {}
        edges_list: List[GraphEdge] = []
        timeline_events: List[TimelineEvent] = []
        
        # 1. Fetch Account
        account = db.query(Account).filter(Account.account_number == account_number).first() if account_number else None
        if account:
            nodes_dict[f"acc_{account.account_number}"] = GraphNode(
                id=f"acc_{account.account_number}",
                label=f"Account: {account.account_number}",
                type="ACCOUNT",
                risk_level=account.risk_classification,
                properties={"type": account.account_type, "status": account.status, "branch": account.branch}
            )
            
            # Fetch User Profile
            user_prof = db.query(UserProfile).filter(UserProfile.user_id_ref == account.customer_ref).first()
            if user_prof:
                nodes_dict[f"usr_{user_prof.user_id_ref}"] = GraphNode(
                    id=f"usr_{user_prof.user_id_ref}",
                    label=f"User: {user_prof.user_id_ref}",
                    type="USER",
                    risk_level="LOW",
                    properties={"role": user_prof.role, "dept": user_prof.department}
                )
                edges_list.append(GraphEdge(
                    source=f"acc_{account.account_number}",
                    target=f"usr_{user_prof.user_id_ref}",
                    label="OWNED_BY",
                    relationship="ASSOCIATED_WITH"
                ))

        # 2. Fetch Devices
        dev_query = db.query(Device)
        if account_number:
            dev_query = dev_query.filter(Device.account_number == account_number)
        devices = dev_query.all()
        for d in devices:
            d_id = f"dev_{d.device_id_ref}"
            nodes_dict[d_id] = GraphNode(
                id=d_id,
                label=f"Device: {d.device_id_ref}",
                type="DEVICE",
                risk_level="LOW" if d.is_trusted else "MEDIUM",
                properties={"os": d.os, "type": d.device_type, "trusted": d.is_trusted}
            )
            if account_number:
                edges_list.append(GraphEdge(
                    source=f"acc_{account_number}",
                    target=d_id,
                    label="LINKED_DEVICE",
                    relationship="CONNECTED"
                ))

        # 3. Fetch IPs & Threat Indicators
        ip_query = db.query(IPAddress)
        if account_number:
            ip_query = ip_query.filter(IPAddress.account_number == account_number)
        elif ip_address:
            ip_query = ip_query.filter(IPAddress.ip_address == ip_address)
        ips = ip_query.all()
        for ip in ips:
            ip_id = f"ip_{ip.ip_address}"
            is_mal = ip.indicator_type != "CLEAN" or ip.reputation_score > 50
            nodes_dict[ip_id] = GraphNode(
                id=ip_id,
                label=f"IP: {ip.ip_address}",
                type="IP",
                risk_level="HIGH" if is_mal else "LOW",
                properties={"country": ip.country, "type": ip.indicator_type, "reputation": ip.reputation_score}
            )
            if account_number:
                edges_list.append(GraphEdge(
                    source=f"acc_{account_number}",
                    target=ip_id,
                    label="ACCESS_FROM",
                    relationship="NETWORK_ORIGIN"
                ))
                
            # Check Threat Indicator table
            threat = db.query(ThreatIndicator).filter(ThreatIndicator.indicator_value == ip.ip_address).first()
            if threat:
                th_id = f"thr_{threat.id}"
                nodes_dict[th_id] = GraphNode(
                    id=th_id,
                    label=f"Threat: {threat.indicator_value}",
                    type="THREAT_INDICATOR",
                    risk_level=threat.severity,
                    properties={"reputation": threat.reputation, "source": threat.source}
                )
                edges_list.append(GraphEdge(
                    source=ip_id,
                    target=th_id,
                    label="FLAGGED_IOC",
                    relationship="MATCHES_THREAT"
                ))

        # 4. Fetch Logins
        login_query = db.query(LoginEvent)
        if account_number:
            login_query = login_query.filter(LoginEvent.account_number == account_number)
        logins = login_query.order_by(LoginEvent.timestamp.asc()).all()
        for l in logins:
            timeline_events.append(TimelineEvent(
                id=f"login_{l.id}",
                timestamp=l.timestamp.isoformat(),
                entity_type="LOGIN_EVENT",
                event_name=f"Login Attempt ({l.auth_result})",
                severity="HIGH" if l.auth_result != "SUCCESS" else "LOW",
                description=f"Auth {l.auth_result} via IP {l.ip_address} from {l.location or 'Unknown'}{' [Device: '+l.device_ref+']' if l.device_ref else ''}",
                source=l.source_type,
                raw_ref=l.session_id
            ))
            if l.device_ref and f"dev_{l.device_ref}" in nodes_dict and f"ip_{l.ip_address}" in nodes_dict:
                edges_list.append(GraphEdge(
                    source=f"ip_{l.ip_address}",
                    target=f"dev_{l.device_ref}",
                    label="AUTH_SESSION",
                    relationship="SESSION_CHANNEL"
                ))

        # 5. Fetch Transactions
        tx_query = db.query(Transaction)
        if account_number:
            tx_query = tx_query.filter(Transaction.account_number == account_number)
        elif transaction_ref:
            tx_query = tx_query.filter(Transaction.transaction_ref == transaction_ref)
        txs = tx_query.order_by(Transaction.timestamp.asc()).all()
        for t in txs:
            tx_id = f"tx_{t.transaction_ref}"
            is_suspicious = t.status in ["FLAGGED", "FROZEN"] or t.amount >= 200000 or t.is_new_beneficiary
            nodes_dict[tx_id] = GraphNode(
                id=tx_id,
                label=f"Tx: {t.currency} {t.amount:,.2f}",
                type="TRANSACTION",
                risk_level="HIGH" if is_suspicious else "LOW",
                properties={"ref": t.transaction_ref, "amount": t.amount, "beneficiary": t.beneficiary_ref, "status": t.status}
            )
            if account_number:
                edges_list.append(GraphEdge(
                    source=f"acc_{account_number}",
                    target=tx_id,
                    label="DISPATCHED_TX",
                    relationship="FINANCIAL_TRANSFER"
                ))
            if t.ip_address and f"ip_{t.ip_address}" in nodes_dict:
                edges_list.append(GraphEdge(
                    source=f"ip_{t.ip_address}",
                    target=tx_id,
                    label="ORIGINATED_AT",
                    relationship="NETWORK_PATH"
                ))
                
            timeline_events.append(TimelineEvent(
                id=f"tx_{t.id}",
                timestamp=t.timestamp.isoformat(),
                entity_type="TRANSACTION",
                event_name=f"Transaction: {t.transaction_type} ({t.currency} {t.amount:,.2f})",
                severity="HIGH" if is_suspicious else "LOW",
                description=f"Transfer to '{t.beneficiary_ref or 'Direct'}' ({'New Beneficiary' if t.is_new_beneficiary else 'Standard'}). Status: {t.status}",
                source=t.source_type,
                raw_ref=t.transaction_ref
            ))

        # 6. Fetch Security Events
        sec_query = db.query(SecurityEvent)
        if account_number:
            sec_query = sec_query.filter(SecurityEvent.account_number == account_number)
        sec_events = sec_query.order_by(SecurityEvent.timestamp.asc()).all()
        for se in sec_events:
            se_id = f"sec_{se.id}"
            nodes_dict[se_id] = GraphNode(
                id=se_id,
                label=f"Alert: {se.event_type}",
                type="SECURITY_EVENT",
                risk_level=se.severity,
                properties={"type": se.event_type, "system": se.source_system}
            )
            if account_number:
                edges_list.append(GraphEdge(
                    source=se_id,
                    target=f"acc_{account_number}",
                    label="TARGETED_ACCOUNT",
                    relationship="SECURITY_IMPACT"
                ))
            if se.server_ref:
                server = db.query(Server).filter(Server.server_id_ref == se.server_ref).first()
                if server:
                    srv_id = f"srv_{server.server_id_ref}"
                    nodes_dict[srv_id] = GraphNode(
                        id=srv_id,
                        label=f"Server: {server.server_name}",
                        type="SERVER",
                        risk_level=server.criticality,
                        properties={"env": server.environment, "ip": server.ip_address}
                    )
                    edges_list.append(GraphEdge(
                        source=srv_id,
                        target=se_id,
                        label="GENERATED_ON",
                        relationship="INFRASTRUCTURE_ALERT"
                    ))
            timeline_events.append(TimelineEvent(
                id=f"sec_{se.id}",
                timestamp=se.timestamp.isoformat(),
                entity_type="SECURITY_EVENT",
                event_name=f"Security Alert: {se.event_type}",
                severity=se.severity,
                description=se.description,
                source=se.source_system,
                raw_ref=se.event_ref
            ))

        # Sort timeline chronologically
        timeline_events.sort(key=lambda x: x.timestamp)
        
        # Deduplicate edges
        unique_edges: List[GraphEdge] = []
        seen_edges: Set[Tuple[str, str, str]] = set()
        for e in edges_list:
            pair = (e.source, e.target, e.label)
            if pair not in seen_edges and e.source in nodes_dict and e.target in nodes_dict:
                seen_edges.add(pair)
                unique_edges.append(e)

        attack_graph = AttackGraph(nodes=list(nodes_dict.values()), edges=unique_edges)
        attack_timeline = AttackTimeline(events=timeline_events)
        
        key_findings = [
            f"Correlated {len(nodes_dict)} distinct entities and {len(unique_edges)} verified relationships across infrastructure.",
            f"Constructed chronological event trajectory comprising {len(timeline_events)} telemetry checkpoints."
        ]
        
        forensics_summary = (
            f"Digital Forensics Agent reconstructed complete entity graph with {len(nodes_dict)} nodes and timeline with {len(timeline_events)} events."
            if timeline_events else
            "No historical correlations identified for entity."
        )

        agent_finding = AgentFinding(
            agent_name="Digital Forensics Agent",
            status="COMPLETED",
            score=min(100, len(unique_edges) * 10),
            summary=forensics_summary,
            key_findings=key_findings,
            recommendations=["Examine chronological attack trajectory and cross-entity hops in the investigation workspace."],
            metadata={"nodes_count": len(nodes_dict), "edges_count": len(unique_edges), "timeline_count": len(timeline_events)}
        )
        
        return agent_finding, attack_timeline, attack_graph
