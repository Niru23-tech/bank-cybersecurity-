# Bank Cybersecurity & Fraud Correlation Platform - Architectural Specification

## 1. Executive Summary
This platform is a specialized internal banking cybersecurity intelligence, anomaly detection, and fraud correlation system. It operates above authoritative banking transaction switches and IT infrastructure to provide real-time graph correlation, multi-agent AI threat analysis, and human-in-the-loop mitigation.

---

## 2. Core Architectural Principles

### Principle 1: Zero Demo Data Baseline
- The relational database starts completely empty.
- No artificial accounts, customers, devices, or transaction histories are seeded.
- Dashboards and analytics gracefully handle empty states without inventing numbers.

### Principle 2: Dual-Mode Operation
1. **Development / Test Mode**:
   - Authorized security analysts manually input real or test telemetry via the **Manual Data Ingestion Center** or the **Investigation Simulator**.
   - Immediate deterministic and statistical evaluation without mock third-party dependencies.
2. **Production Adapter Mode**:
   - Clean, decoupled integration adapters (`backend/app/integrations/`) interface directly with bank core systems (Finacle, ISO 8583 switch, Active Directory / Keycloak, SIEM, Firewalls).
   - Marked `NOT CONFIGURED` until valid mTLS certificates or API tokens are configured.

### Principle 3: Explainable AI & Multi-Agent Intelligence
- All risk scores are itemized with explicit contributing factor weights:
  - `+25` Known Threat Indicator Match
  - `+20` Amount Deviation (>300% from baseline)
  - `+18` Suspicious IP Classifier (TOR / VPN / Proxy)
  - `+18` Preceding Credential / Password Change (Account Takeover Indicator)
  - `+15` Unrecognized Hardware Fingerprint / Device
  - `+12` Geographic Access Deviation
  - `+10` New Beneficiary Transfer
  - `+8` Off-Hours Operation Window (01:00 - 05:00)
- 6 Specialized Logical Multi-Agents:
  1. **Threat Analyst**: Edge IOCs, network reputation, server criticality tiers.
  2. **Fraud Analyst**: Velocity spikes, financial exposure, rapid fund draining.
  3. **Behaviour Analyst**: Historical baseline comparison (reports *"Insufficient historical data"* if `< 3` historical samples exist).
  4. **Digital Forensics Agent**: Traverses relational hops and constructs exact dynamic node graphs and chronological timelines.
  5. **Response Agent**: Formulates context-aware containment proposals requiring human sign-off.
  6. **Executive Report Agent**: Generates audit-ready markdown dossiers from live database evidence.

### Principle 4: Human-in-the-Loop Governance
- Destructive containment actions (`LOCK_ACCOUNT`, `FREEZE_TRANSACTION`, `BLOCK_IP`, `FORCE_MFA`, `ISOLATE_DEVICE`) are **NEVER** executed autonomously.
- Proposed actions enter `PENDING_APPROVAL` queue.
- Security analyst must review evidence, provide justification notes, and authorize execution.
- All actions generate immutable audit log records.

---

## 3. Data Flow Pipeline

```
[ Ingested Telemetry / External Adapters ]
                     │
                     ▼
       [ Normalization & Provenance ]
                     │
                     ▼
          [ Baseline Assessment ]
       (Calculates Account Baseline)
                     │
                     ▼
       [ Deterministic Rule Engine ]
                     │
                     ▼
     [ Isolation Forest Anomaly Engine ]
                     │
                     ▼
        [ 6 Multi-Agent Analysts ]
                     │
                     ▼
       [ Additive Explainable Risk ]
                     │
                     ▼
       [ Incident & Graph Generation ]
                     │
                     ▼
    [ Human-In-The-Loop Approval Gate ]
                     │
                     ▼
        [ Immutable Audit Trail ]
```
