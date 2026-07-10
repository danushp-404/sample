from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class AgentCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    role: str = Field(..., description="Student or Admin")
    owner: str = Field(..., min_length=1, max_length=100)
    trust_level: str = Field(..., description="Low, Medium, High")
    expiration_hours: Optional[float] = Field(default=24.0, description="Hours until agent credentials expire")

class AgentResponse(BaseModel):
    id: int
    name: str
    role: str
    owner: str
    trust_level: str
    status: str
    safety_score: int
    denied_attempts: int
    consecutive_denied: int
    restricted_attempts: int
    expiration_time: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True

class ActionRequest(BaseModel):
    agent_id: int
    action: str = Field(..., description="e.g. Read Notes, Delete Files, etc.")

class ActionResponse(BaseModel):
    decision: str  # Allowed or Denied
    reason: str
    updated_score: int
    status: str

class AuditLogResponse(BaseModel):
    id: int
    timestamp: datetime
    agent_id: int
    agent_name: str
    action: str
    decision: str
    reason: str
    updated_score: int

    class Config:
        from_attributes = True

class PolicyRuleResponse(BaseModel):
    id: int
    role: str
    action: str
    allowed: bool

    class Config:
        from_attributes = True

class PolicyRuleUpdate(BaseModel):
    role: str
    action: str
    allowed: bool
