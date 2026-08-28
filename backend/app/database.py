from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from app.config import settings

db_url = settings.DATABASE_URL.strip()

if not db_url or db_url.startswith("sqlite"):
    raise RuntimeError(
        "SQLite is disabled. PostgreSQL connection string must be provided in backend/.env via DATABASE_URL "
        "using psycopg 3 (e.g. postgresql+psycopg://user:password@localhost:5432/bank_cybersecurity)."
    )

# Ensure postgresql+psycopg driver prefix if standard postgresql:// was provided
if db_url.startswith("postgresql://"):
    db_url = db_url.replace("postgresql://", "postgresql+psycopg://", 1)

try:
    engine = create_engine(
        db_url,
        pool_pre_ping=True,
        pool_size=10,
        max_overflow=20
    )
except Exception as e:
    raise RuntimeError(f"Failed to initialize PostgreSQL engine: {e}")

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
