import os
import sys
import pytest
from fastapi.testclient import TestClient

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend")))

from app.main import app
from app.database import Base, engine, SessionLocal
from app.models.entities import Account, Transaction, Incident, AuditLog, ResponseAction

@pytest.fixture(autouse=True)
def clean_db():
    # Recreate tables fresh for test suite
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)

@pytest.fixture
def client():
    return TestClient(app)

def test_empty_database_and_setup_flow(client):
    # 1. Verify system starts with 0 users and is not initialized
    res = client.get("/api/v1/auth/setup-status")
    assert res.status_code == 200
    assert res.json()["is_initialized"] is False

    # 2. Register initial admin
    admin_payload = {
        "username": "sec_lead",
        "email": "sec_lead@bank.internal",
        "full_name": "Chief Security Analyst",
        "password": "BankSecurityMaster2026!",
        "role": "ADMIN"
    }
    res = client.post("/api/v1/auth/setup-admin", json=admin_payload)
    assert res.status_code == 200
    assert res.json()["username"] == "sec_lead"

    # 3. Subsequent registration should be blocked
    res = client.post("/api/v1/auth/setup-admin", json=admin_payload)
    assert res.status_code == 400

    # 4. Login
    login_res = client.post("/api/v1/auth/login", json={
        "username": "sec_lead",
        "password": "BankSecurityMaster2026!"
    })
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 5. Dashboard should show strictly 0 counts from DB
    stats_res = client.get("/api/v1/dashboard/stats", headers=headers)
    assert stats_res.status_code == 200
    data = stats_res.json()
    assert data["monitored_accounts_count"] == 0
    assert data["active_incidents_count"] == 0
    assert data["suspicious_transactions_count"] == 0
    assert data["financial_exposure_total"] == 0.0

def test_manual_ingestion_and_explainable_ai(client):
    # Setup admin & login
    client.post("/api/v1/auth/setup-admin", json={
        "username": "sec_analyst",
        "email": "analyst@bank.internal",
        "full_name": "Senior SOC Analyst",
        "password": "SuperSecretPassword123!",
        "role": "ADMIN"
    })
    login_res = client.post("/api/v1/auth/login", json={
        "username": "sec_analyst",
        "password": "SuperSecretPassword123!"
    })
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Ingest Account
    acc_res = client.post("/api/v1/ingestion/account", json={
        "account_number": "ACC-TEST-777",
        "customer_ref": "CUST-777",
        "account_type": "SAVINGS",
        "status": "ACTIVE",
        "branch": "Mumbai Central",
        "risk_classification": "LOW",
        "balance": 500000.0,
        "currency": "INR"
    }, headers=headers)
    assert acc_res.status_code == 200

    # 2. Check Baseline: should explicitly report 'Insufficient historical data'
    baseline_res = client.get("/api/v1/analytics/baseline/ACC-TEST-777", headers=headers)
    assert baseline_res.status_code == 200
    assert baseline_res.json()["is_baseline_ready"] is False
    assert "Insufficient" in baseline_res.json()["message"]

    # 3. Ingest Threat Indicator
    thr_res = client.post("/api/v1/ingestion/threat-indicator", json={
        "indicator_type": "IP",
        "indicator_value": "185.220.101.5",
        "source": "FS-ISAC",
        "reputation": "MALICIOUS",
        "severity": "CRITICAL",
        "description": "Known TOR exit node used for financial credential stuffing"
    }, headers=headers)
    assert thr_res.status_code == 200

    # 4. Ingest Suspicious Transaction with Threat IP and New Beneficiary
    tx_res = client.post("/api/v1/ingestion/transaction", json={
        "transaction_ref": "TXN-TEST-9999",
        "account_number": "ACC-TEST-777",
        "amount": 450000.0,
        "currency": "INR",
        "transaction_type": "WIRE",
        "beneficiary_ref": "BEN-OVERSEAS-99",
        "is_new_beneficiary": True,
        "source_channel": "INTERNET_BANKING",
        "ip_address": "185.220.101.5",
        "device_ref": "DEV-UNKNOWN-01",
        "location": "Moscow"
    }, headers=headers)
    assert tx_res.status_code == 200

    # 5. Run AI Correlation Analysis
    analysis_res = client.post("/api/v1/analytics/analyze-incident", json={
        "account_number": "ACC-TEST-777",
        "transaction_ref": "TXN-TEST-9999",
        "trigger_reason": "High-Value Transaction on Unrecognized IP"
    }, headers=headers)
    assert analysis_res.status_code == 200
    analysis_data = analysis_res.json()

    # Verify explainable risk & multi-agent breakdown
    assert analysis_data["risk_score"] >= 50
    assert analysis_data["severity"] in ["MEDIUM", "HIGH", "CRITICAL"]
    assert len(analysis_data["risk_breakdown"]["factors"]) > 0
    
    # Verify graph and timeline nodes exist and match actual entities
    assert len(analysis_data["graph"]["nodes"]) >= 2
    assert len(analysis_data["timeline"]) >= 1

    # Verify 6 Multi-Agents ran
    agent_names = [a["agent_name"] for a in analysis_data["agent_results"]]
    assert "Threat Analyst" in agent_names
    assert "Fraud Analyst" in agent_names
    assert "Behaviour Analyst" in agent_names
    assert "Digital Forensics Agent" in agent_names
    assert "Response Agent" in agent_names
    assert "Executive Report Agent" in agent_names

    # 6. Human-In-The-Loop Response Action Approval
    responses_list = client.get("/api/v1/responses/", headers=headers).json()
    assert len(responses_list) > 0
    first_action_id = responses_list[0]["id"]

    approval_res = client.post(f"/api/v1/responses/{first_action_id}/decision", json={
        "decision": "APPROVE",
        "comment": "Confirmed by SOC Senior Analyst Suresh"
    }, headers=headers)
    assert approval_res.status_code == 200
    assert approval_res.json()["status"] == "EXECUTED"
    assert approval_res.json()["approved_by"] == "sec_analyst"

    # Verify Audit log was recorded
    audit_res = client.get("/api/v1/audit/", headers=headers)
    assert audit_res.status_code == 200
    assert len(audit_res.json()) > 0

def test_user_registration_and_immediate_forgot_password(client):
    # 1. Setup initial admin
    client.post("/api/v1/auth/setup-admin", json={
        "username": "lead_admin",
        "email": "lead@bank.internal",
        "full_name": "Lead Admin",
        "password": "MasterAdminPassword123!",
        "role": "ADMIN"
    })

    # 2. Register a new user (Sign In / Register tab)
    reg_res = client.post("/api/v1/auth/register", json={
        "username": "analyst_priya",
        "email": "priya@bank.internal",
        "full_name": "Priya Sharma",
        "password": "PriyaOriginalPassword123!",
        "role": "ANALYST"
    })
    assert reg_res.status_code == 200
    assert reg_res.json()["username"] == "analyst_priya"
    assert reg_res.json()["role"] == "ANALYST"

    # 3. Log in with original credentials
    login_orig = client.post("/api/v1/auth/login", json={
        "username": "analyst_priya",
        "password": "PriyaOriginalPassword123!"
    })
    assert login_orig.status_code == 200
    assert "access_token" in login_orig.json()

    # 4. Immediate Forgot Password Reset
    reset_res = client.post("/api/v1/auth/reset-password", json={
        "username_or_email": "priya@bank.internal",
        "new_password": "PriyaBrandNewPassword456!"
    })
    assert reset_res.status_code == 200
    assert reset_res.json()["status"] == "SUCCESS"

    # 5. Verify old password no longer works
    fail_login = client.post("/api/v1/auth/login", json={
        "username": "analyst_priya",
        "password": "PriyaOriginalPassword123!"
    })
    assert fail_login.status_code == 401

    # 6. Verify new password immediately authorizes login
    new_login = client.post("/api/v1/auth/login", json={
        "username": "analyst_priya",
        "password": "PriyaBrandNewPassword456!"
    })
    assert new_login.status_code == 200
    assert "access_token" in new_login.json()
