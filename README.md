# AI-Driven Bank Cybersecurity & Fraud Correlation Platform

An enterprise-grade bank-internal cybersecurity intelligence, anomaly detection, and fraud correlation platform built with **zero demo data**, **explainable multi-agent AI**, and **human-in-the-loop mitigation governance**.

---

## Key Features

1. **Zero Seed Data Architectural Baseline**:
   - The database starts completely empty (0 accounts, 0 transactions, 0 incidents).
   - Dashboards render graceful empty states ("No security telemetry available", "No monitored accounts").
2. **Dual Operating Modes**:
   - **Development / Test Mode**: Manual Ingestion Center & Guided Investigation Simulator.
   - **Production Mode**: Clean integration adapters (`backend/app/integrations/`) for Core Banking (Finacle/Temenos), Payment Switches, IAM/SSO, SIEM, Firewalls, Endpoint EDR, and Threat Intel feeds.
3. **Behavioral Baseline Engine**:
   - Accurately reports *"Insufficient historical behaviour available for anomaly comparison"* until sufficient legitimate transactions and logins exist.
4. **6 Logical Multi-Agents**:
   - **Threat Analyst**: IP indicators, network reputation, and server criticality.
   - **Fraud Analyst**: Transaction volume spikes, high velocity, and beneficiary deviations.
   - **Behaviour Analyst**: Device, location, and operating system shifts against baseline.
   - **Digital Forensics Agent**: Traverses relational links and builds dynamic entity graphs & timelines.
   - **Response Agent**: Formulates context-aware mitigation proposals.
   - **Executive Report Agent**: Synthesizes audit-ready incident dossiers.
5. **Explainable Risk Scoring**:
   - Itemized additive score with explicit weights (`+25` Threat IOC, `+20` Amount Deviation, `+18` ATO Password Change, `+15` New Device, etc.).
6. **Human-In-The-Loop Security**:
   - AI proposes mitigations (`FREEZE_TRANSACTION`, `LOCK_ACCOUNT`, `BLOCK_IP`, `FORCE_MFA`, `ISOLATE_DEVICE`), but execution strictly requires analyst review, audit notes, and authorization.
7. **Professional Dark SOC UI**:
   - High-contrast cyber SOC aesthetic built with React, TypeScript, Tailwind CSS, Lucide Icons, and Recharts.

---

## Directory Structure

```
├── backend/
│   ├── app/
│   │   ├── ai/              # Baseline engine, rule matrix, isolation forest, 6 multi-agents
│   │   ├── integrations/    # Core banking, switch, IAM, SIEM, firewall adapters
│   │   ├── models/          # SQLAlchemy entity models (starts with 0 records)
│   │   ├── routers/         # Auth, Ingestion, Dashboard, Analytics, Incidents, Responses, Simulator
│   │   ├── schemas/         # Pydantic v2 validation models
│   │   ├── security/        # JWT, Bcrypt hashing, RBAC, data masking
│   │   ├── config.py
│   │   ├── database.py
│   │   └── main.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/      # Badges, Graph Visualizer, Timeline, Multi-Agent card, Approval modal
│   │   ├── contexts/        # Auth Context
│   │   ├── pages/           # Dashboard, Ingestion Center, Simulator, Incidents, Responses, Servers, Integrations, Audit, Login
│   │   ├── services/        # API client
│   │   └── types/
│   └── package.json
├── docs/                    # Architecture, Integration Guide, Setup Guide
├── scripts/                 # CLI initial admin creator
└── tests/                   # Backend unit and integration test suite
```

---

## Quickstart

### 1. Backend Server
```bash
python -m venv backend/venv
.\backend\venv\Scripts\Activate.ps1
pip install -r backend/requirements.txt
.\backend\venv\Scripts\python -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000 --reload
```

### 2. Frontend Application
```bash
cd frontend
npm install
npm run dev
```
Navigate to `http://localhost:5173`. If first time, complete the Master Admin Setup Wizard.

### 3. Run Automated Tests
```bash
.\backend\venv\Scripts\pytest tests/ -v
```
