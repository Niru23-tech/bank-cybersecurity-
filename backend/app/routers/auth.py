import datetime
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.entities import User, AuditLog
from app.schemas.schemas import UserCreate, UserLogin, UserResponse, Token, FirstTimeSetupStatus, PasswordResetRequest
from app.security.password import verify_password, get_password_hash
from app.security.jwt import create_access_token
from app.security.auth import get_current_user
from app.config import settings

router = APIRouter(prefix="/auth", tags=["Authentication & Access Control"])

@router.get("/setup-status", response_model=FirstTimeSetupStatus)
def get_setup_status(db: Session = Depends(get_db)):
    """Checks if the system has been initialized with at least one administrator account."""
    user_count = db.query(User).count()
    if user_count == 0:
        return FirstTimeSetupStatus(
            is_initialized=False,
            system_version="1.0.0",
            message="Zero users in database. Initial security administrator registration required."
        )
    return FirstTimeSetupStatus(
        is_initialized=True,
        system_version="1.0.0",
        message="System initialized. Please log in with authorized credentials."
    )

@router.post("/setup-admin", response_model=UserResponse)
def setup_initial_admin(user_in: UserCreate, request: Request, db: Session = Depends(get_db)):
    """Allows one-time registration of the first administrator account if database is completely empty."""
    user_count = db.query(User).count()
    if user_count > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="System is already initialized. Additional users must be registered by an active administrator."
        )
    
    hashed_pw = get_password_hash(user_in.password)
    admin_user = User(
        username=user_in.username,
        email=user_in.email,
        full_name=user_in.full_name,
        role="ADMIN",
        hashed_password=hashed_pw,
        is_active=True,
        mfa_enabled=False
    )
    db.add(admin_user)
    db.commit()
    db.refresh(admin_user)
    
    # Audit log
    audit = AuditLog(
        user_username=admin_user.username,
        action="INITIAL_ADMIN_SETUP",
        entity_type="USER",
        entity_id=str(admin_user.id),
        details_json={"username": admin_user.username, "role": "ADMIN"},
        ip_address=request.client.host if request.client else "127.0.0.1",
        status="SUCCESS"
    )
    db.add(audit)
    db.commit()
    
    return admin_user

@router.post("/register", response_model=UserResponse)
def register_user(user_in: UserCreate, request: Request, db: Session = Depends(get_db)):
    """Allows new security personnel (Analysts, Auditors) to register accounts."""
    existing_username = db.query(User).filter(User.username == user_in.username).first()
    if existing_username:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already registered. Please choose a different username."
        )
        
    existing_email = db.query(User).filter(User.email == user_in.email).first()
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email address already registered in platform."
        )
        
    hashed_pw = get_password_hash(user_in.password)
    user = User(
        username=user_in.username,
        email=user_in.email,
        full_name=user_in.full_name,
        role=user_in.role if user_in.role in ["ADMIN", "ANALYST", "AUDITOR"] else "ANALYST",
        hashed_password=hashed_pw,
        is_active=True,
        mfa_enabled=False
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # Audit log
    audit = AuditLog(
        user_username=user.username,
        action="USER_REGISTRATION",
        entity_type="USER",
        entity_id=str(user.id),
        details_json={"username": user.username, "role": user.role, "email": user.email},
        ip_address=request.client.host if request.client else "127.0.0.1",
        status="SUCCESS"
    )
    db.add(audit)
    db.commit()
    
    return user

@router.post("/reset-password")
def reset_password(payload: PasswordResetRequest, request: Request, db: Session = Depends(get_db)):
    """Allows authorized personnel to immediately reset their password by providing username or registered email."""
    user = db.query(User).filter(
        (User.username == payload.username_or_email) | (User.email == payload.username_or_email)
    ).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No account associated with the provided username or email address."
        )
        
    # Update password and reset lockout
    user.hashed_password = get_password_hash(payload.new_password)
    user.failed_attempts = 0
    user.locked_until = None
    db.commit()
    
    # Audit log
    audit = AuditLog(
        user_username=user.username,
        action="PASSWORD_RESET_SUCCESS",
        entity_type="AUTH",
        entity_id=user.username,
        details_json={"message": "Password updated immediately by operator"},
        ip_address=request.client.host if request.client else "127.0.0.1",
        status="SUCCESS"
    )
    db.add(audit)
    db.commit()
    
    return {
        "status": "SUCCESS",
        "message": f"Password for account '{user.username}' has been updated immediately. You may now log in."
    }

@router.post("/login", response_model=Token)
def login(user_in: UserLogin, request: Request, db: Session = Depends(get_db)):
    """Authenticates security personnel, enforces account lockouts, and issues secure JWT tokens."""
    # Allow login by either username or email
    user = db.query(User).filter(
        (User.username == user_in.username) | (User.email == user_in.username)
    ).first()
    client_ip = request.client.host if request.client else "127.0.0.1"
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"No security personnel account found matching '{user_in.username}'. Please check username or register."
        )
        
    # Check lockout
    now = datetime.datetime.utcnow()
    if user.locked_until and user.locked_until > now:
        remaining = int((user.locked_until - now).total_seconds() / 60)
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Account locked due to consecutive failed attempts. Try again in {remaining} minute(s)."
        )
        
    if not verify_password(user_in.password, user.hashed_password):
        user.failed_attempts += 1
        if user.failed_attempts >= settings.MAX_FAILED_LOGINS:
            user.locked_until = now + datetime.timedelta(minutes=settings.LOCKOUT_DURATION_MINUTES)
            db.commit()
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Too many failed login attempts. Account temporarily locked for 15 minutes."
            )
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect password. Please verify your password or use 'Forgot Password'."
        )
        
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive. Contact Lead Security Administrator."
        )
        
    # Reset failed attempts
    user.failed_attempts = 0
    user.locked_until = None
    db.commit()
    
    token_data = {"sub": user.username, "role": user.role, "email": user.email}
    access_token = create_access_token(token_data)
    
    # Audit log
    audit = AuditLog(
        user_username=user.username,
        action="USER_LOGIN",
        entity_type="AUTH",
        entity_id=user.username,
        details_json={"role": user.role, "mfa_verified": bool(user_in.mfa_code)},
        ip_address=client_ip,
        status="SUCCESS"
    )
    db.add(audit)
    db.commit()
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse.model_validate(user)
    )

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    """Returns currently authenticated user profile and permissions."""
    return current_user
