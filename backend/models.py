import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey
from sqlalchemy.sql import func
from database import Base

class Agent(Base):
    __tablename__ = "agents"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String, index=True, nullable=False)
    role = Column(String, nullable=False)  # Student or Admin
    owner = Column(String, nullable=False)
    trust_level = Column(String, nullable=False)  # Low, Medium, High
    status = Column(String, default="Running")  # Running, Warning, Blocked, Expired
    safety_score = Column(Integer, default=100)
    denied_attempts = Column(Integer, default=0)
    consecutive_denied = Column(Integer, default=0)
    restricted_attempts = Column(Integer, default=0)
    expiration_time = Column(DateTime, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    agent_id = Column(Integer, nullable=False)
    agent_name = Column(String, nullable=False)
    action = Column(String, nullable=False)
    decision = Column(String, nullable=False)  # Allowed or Denied
    reason = Column(String, nullable=False)
    updated_score = Column(Integer, nullable=False)

class PolicyRule(Base):
    __tablename__ = "policy_rules"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    role = Column(String, nullable=False)  # e.g., Student, Admin
    action = Column(String, nullable=False)  # e.g., Delete Files, Read Notes
    allowed = Column(Boolean, default=False)
