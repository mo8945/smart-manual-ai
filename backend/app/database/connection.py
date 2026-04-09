from sqlalchemy import create_engine  # ext_engine이 아니라 create_engine입니다.
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os

# 환경 변수에서 DB 주소를 가져옵니다 (Docker 환경 대응)
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://user:password@db:5432/robot_db")

# 1. 엔진 생성
engine = create_engine(DATABASE_URL)

# 2. 세션 설정 (DB와 대화하는 창구)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 3. 모델 작성을 위한 기본 클래스
Base = declarative_base()

# DB 세션 의존성 주입 (FastAPI에서 사용)
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()