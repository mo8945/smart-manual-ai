from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
# connection.py에서 정의한 Base를 가져옵니다. (중복 정의 제거)
from app.database.connection import Base

# 1. 로봇 장비 테이블
class Equipment(Base):
    __tablename__ = "equipments"
    
    id = Column(Integer, primary_key=True, index=True)
    model_name = Column(String(50), nullable=False) # 예: UR10e
    serial_number = Column(String(100), unique=True) # 고유 번호
    location = Column(String(100)) # 설치 위치 (A라인, B라인 등)
    
    # 역참조 설정 (선택 사항이지만 역량 어필에 좋음)
    logs = relationship("ChatLog", back_populates="equipment")

# 2. 채팅 로그 테이블
class ChatLog(Base):
    __tablename__ = "chat_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    user_query = Column(Text, nullable=False)
    ai_response = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    equipment_id = Column(Integer, ForeignKey("equipments.id"))
    
    # 관계 설정
    equipment = relationship("Equipment", back_populates="logs")