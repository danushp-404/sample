import datetime
from fastapi import FastAPI, Depends, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
from sqlalchemy import func

from database import engine, Base, get_db
from models import Agent, AuditLog, PolicyRule
from schemas import (
    AgentCreate, AgentResponse, ActionRequest, ActionResponse,
    AuditLogResponse, PolicyRuleResponse, PolicyRuleUpdate
)
from policy import evaluate_action, SAFE_ACTIONS, RESTRICTED_ACTIONS
from seed import seed_db

# Initialize database tables and run seeding
Base.metadata.create_all(bind=engine)
seed_db()

app = FastAPI(
    title="SAGE API – Secure Agent Governance Environment",
    description="Backend services for monitoring and sandbox enforcement of autonomous agents",
    version="1.0.0"
)

# CORS middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For local testing convenience. In production, specify frontend URL.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    # Make sure database is seeded
    seed_db()

# Helper function to check and update agent expiration status
def check_agent_expiration(db: Session):
    now = datetime.datetime.utcnow()
    expired_agents = db.query(Agent).filter(
        Agent.status != "Expired",
        Agent.status != "Blocked",
        Agent.expiration_time != None,
        Agent.expiration_time < now
    ).all()
    
    for agent in expired_agents:
        agent.status = "Expired"
        # Add an audit log entry for the auto-expiration
        log = AuditLog(
            agent_id=agent.id,
            agent_name=agent.name,
            action="System Status Check",
            decision="Denied",
            reason=f"Agent '{agent.name}' expired automatically at scheduled time.",
            updated_score=agent.safety_score
        )
        db.add(log)
    if expired_agents:
        db.commit()

# --- AGENT ENDPOINTS ---

@app.post("/agents/register", response_model=AgentResponse, status_code=status.HTTP_201_CREATED)
def register_agent(agent_in: AgentCreate, db: Session = Depends(get_db)):
    # Calculate expiration time
    expiration = None
    if agent_in.expiration_hours and agent_in.expiration_hours > 0:
        expiration = datetime.datetime.utcnow() + datetime.timedelta(hours=agent_in.expiration_hours)
    
    agent = Agent(
        name=agent_in.name,
        role=agent_in.role,
        owner=agent_in.owner,
        trust_level=agent_in.trust_level,
        status="Running",
        safety_score=100,
        expiration_time=expiration
    )
    db.add(agent)
    db.commit()
    db.refresh(agent)

    # Log the registration
    log = AuditLog(
        agent_id=agent.id,
        agent_name=agent.name,
        action="Register Agent",
        decision="Allowed",
        reason=f"New agent '{agent.name}' successfully registered with role '{agent.role}' and trust level '{agent.trust_level}'.",
        updated_score=100
    )
    db.add(log)
    db.commit()
    
    return agent

@app.get("/agents", response_model=List[AgentResponse])
def get_agents(db: Session = Depends(get_db)):
    check_agent_expiration(db)
    return db.query(Agent).all()

@app.post("/agents/action", response_model=ActionResponse)
def execute_agent_action(req: ActionRequest, db: Session = Depends(get_db)):
    check_agent_expiration(db)
    
    # Evaluate action through safety policy engine
    result = evaluate_action(db, req.agent_id, req.action)
    return result

@app.get("/score/{agent_id}")
def get_agent_score(agent_id: int, db: Session = Depends(get_db)):
    check_agent_expiration(db)
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    return {"agent_id": agent.id, "name": agent.name, "safety_score": agent.safety_score}

# --- AUDIT LOGS ENDPOINTS ---

@app.get("/logs")
def get_logs(
    db: Session = Depends(get_db),
    search: Optional[str] = Query(None, description="Search by agent name, action, or reason"),
    decision: Optional[str] = Query(None, description="Filter by decision: Allowed or Denied"),
    agent_id: Optional[int] = Query(None, description="Filter by Agent ID"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1)
):
    query = db.query(AuditLog)
    
    if agent_id:
        query = query.filter(AuditLog.agent_id == agent_id)
    if decision:
        query = query.filter(AuditLog.decision == decision)
    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            (AuditLog.agent_name.like(search_filter)) |
            (AuditLog.action.like(search_filter)) |
            (AuditLog.reason.like(search_filter))
        )
        
    total = query.count()
    logs = query.order_by(AuditLog.timestamp.desc()).offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "logs": logs
    }

# --- POLICY RULES ENDPOINTS ---

@app.get("/policy", response_model=List[PolicyRuleResponse])
def get_policy_rules(db: Session = Depends(get_db)):
    return db.query(PolicyRule).all()

@app.post("/policy", response_model=PolicyRuleResponse)
def update_policy_rule(rule_in: PolicyRuleUpdate, db: Session = Depends(get_db)):
    rule = db.query(PolicyRule).filter(
        PolicyRule.role == rule_in.role,
        PolicyRule.action == rule_in.action
    ).first()
    
    if rule:
        rule.allowed = rule_in.allowed
    else:
        rule = PolicyRule(
            role=rule_in.role,
            action=rule_in.action,
            allowed=rule_in.allowed
        )
        db.add(rule)
        
    db.commit()
    db.refresh(rule)
    return rule

# --- MANUAL CONTROL & KILL SWITCH ENDPOINTS ---

@app.post("/killswitch/{agent_id}", response_model=AgentResponse)
def kill_agent(agent_id: int, db: Session = Depends(get_db)):
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
        
    agent.status = "Blocked"
    agent.safety_score = 0
    
    # Log the manual override
    log = AuditLog(
        agent_id=agent.id,
        agent_name=agent.name,
        action="Manual Kill Switch",
        decision="Denied",
        reason="MANUAL OVERRIDE: Human supervisor triggered manual kill switch. Agent blocked immediately.",
        updated_score=0
    )
    db.add(log)
    db.commit()
    db.refresh(agent)
    
    return agent

@app.post("/reactivate/{agent_id}", response_model=AgentResponse)
def reactivate_agent(agent_id: int, db: Session = Depends(get_db)):
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
        
    agent.status = "Running"
    agent.safety_score = 100
    agent.consecutive_denied = 0
    agent.denied_attempts = 0
    agent.restricted_attempts = 0
    # Reset expiration by adding another 24 hours
    agent.expiration_time = datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    
    # Log the reactivation
    log = AuditLog(
        agent_id=agent.id,
        agent_name=agent.name,
        action="Manual Reactivate",
        decision="Allowed",
        reason="MANUAL OVERRIDE: Human supervisor reactivated the agent and cleared safety violations.",
        updated_score=100
    )
    db.add(log)
    db.commit()
    db.refresh(agent)
    
    return agent

# --- DASHBOARD STATS ENDPOINT ---

@app.get("/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    check_agent_expiration(db)
    
    total_agents = db.query(Agent).count()
    running_agents = db.query(Agent).filter(Agent.status == "Running").count()
    blocked_agents = db.query(Agent).filter(Agent.status == "Blocked").count()
    warning_agents = db.query(Agent).filter(Agent.status == "Warning").count()
    
    # Calculate average safety score for active/warning/blocked agents
    avg_score_row = db.query(func.avg(Agent.safety_score)).first()
    avg_safety_score = round(avg_score_row[0], 1) if avg_score_row and avg_score_row[0] is not None else 100.0
    
    # Action statistics
    total_actions = db.query(AuditLog).count()
    allowed_actions = db.query(AuditLog).filter(AuditLog.decision == "Allowed").count()
    denied_actions = db.query(AuditLog).filter(AuditLog.decision == "Denied").count()
    
    # Safety score policy compliance estimate
    # Compliance is defined as: % of actions that are Allowed
    compliance = round((allowed_actions / total_actions * 100), 1) if total_actions > 0 else 100.0
    
    # Calculate current environment risk level based on the average score
    # 90-100 = Safe, 70-89 = Moderate, 40-69 = High Risk, Below 40 = Critical
    if avg_safety_score >= 90:
        risk_level = "Safe"
    elif avg_safety_score >= 70:
        risk_level = "Moderate"
    elif avg_safety_score >= 40:
        risk_level = "High Risk"
    else:
        risk_level = "Critical"
        
    return {
        "total_agents": total_agents,
        "running_agents": running_agents,
        "blocked_agents": blocked_agents,
        "warning_agents": warning_agents,
        "avg_safety_score": avg_safety_score,
        "total_actions": total_actions,
        "allowed_actions": allowed_actions,
        "denied_actions": denied_actions,
        "compliance": compliance,
        "risk_level": risk_level
    }
