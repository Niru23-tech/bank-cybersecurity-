#!/usr/bin/env python
"""
Secure Initial Admin Registration CLI
Creates the primary security administrator in the bank cybersecurity database.
Refuses to run if any administrator already exists, preventing duplicate backdoors.
"""
import sys
import os
import getpass

# Add backend directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend")))

from app.database import SessionLocal, engine, Base
from app.models.entities import User, AuditLog
from app.security.password import get_password_hash

def main():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    try:
        user_count = db.query(User).count()
        if user_count > 0:
            print("[!] System already contains registered user(s).")
            print("    Additional accounts must be provisioned via the Authenticated Admin Portal.")
            return
            
        print("=" * 60)
        print(" BANK CYBERSECURITY & FRAUD PLATFORM - INITIAL ADMIN SETUP")
        print("=" * 60)
        
        username = input("Enter Admin Username [e.g., sec_admin]: ").strip()
        if not username:
            print("[!] Username cannot be empty.")
            return
            
        email = input("Enter Admin Email [e.g., security@bank.internal]: ").strip()
        full_name = input("Enter Full Name: ").strip() or "Security Administrator"
        
        pw1 = getpass.getpass("Enter Secure Master Password: ")
        pw2 = getpass.getpass("Confirm Master Password: ")
        
        if pw1 != pw2:
            print("[!] Passwords do not match.")
            return
            
        if len(pw1) < 8:
            print("[!] Password must be at least 8 characters long.")
            return
            
        hashed_pw = get_password_hash(pw1)
        admin = User(
            username=username,
            email=email,
            full_name=full_name,
            role="ADMIN",
            hashed_password=hashed_pw,
            is_active=True,
            mfa_enabled=False
        )
        db.add(admin)
        db.commit()
        db.refresh(admin)
        
        audit = AuditLog(
            user_username=username,
            action="CLI_INITIAL_ADMIN_REGISTRATION",
            entity_type="USER",
            entity_id=str(admin.id),
            details_json={"username": username, "role": "ADMIN"},
            ip_address="127.0.0.1",
            status="SUCCESS"
        )
        db.add(audit)
        db.commit()
        
        print("\n[+] SUCCESS: Master Administrator account created successfully.")
        print(f"    User ID: {admin.id} | Username: {admin.username} | Role: {admin.role}")
        print("    You can now log in through the Web SOC Console.")
    finally:
        db.close()

if __name__ == "__main__":
    main()
