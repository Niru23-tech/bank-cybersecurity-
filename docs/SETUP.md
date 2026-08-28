# Platform Setup & Deployment Guide

## Prerequisites
- Python 3.10+ (tested on Python 3.13)
- Node.js 18+ and npm

---

## 1. Backend Setup

1. **Create and Activate Virtual Environment**:
   ```bash
   python -m venv backend/venv
   .\backend\venv\Scripts\Activate.ps1   # Windows PowerShell
   ```

2. **Install Dependencies**:
   ```bash
   pip install -r backend/requirements.txt
   ```

3. **Database Initialization**:
   - The SQLite database (`bank_cybersecurity.db`) initializes automatically with zero seed data on startup.

4. **Initial Administrator Registration (CLI or Web)**:
   - **Option A (CLI)**:
     ```bash
     python scripts/create_initial_admin.py
     ```
   - **Option B (Web UI)**:
     - Navigate to `http://localhost:5173/login`. The system automatically detects zero initialized users and presents the Master Admin Setup Wizard.

5. **Start Backend Server**:
   ```bash
   .\backend\venv\Scripts\python -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000 --reload
   ```

---

## 2. Frontend Setup

1. **Install Frontend Dependencies**:
   ```bash
   cd frontend
   npm install
   ```

2. **Start Frontend Development Server**:
   ```bash
   npm run dev
   ```
   - Access the SOC Console at `http://localhost:5173`.

---

## 3. Running Automated Verification Tests

```bash
.\backend\venv\Scripts\pytest tests/ -v
```
