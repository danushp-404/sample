import datetime
from sqlalchemy.orm import Session
from models import Agent, AuditLog, PolicyRule

SAFE_ACTIONS = [
    "Read Notes",
    "Search Library",
    "View Timetable",
    "Summarize Documents"
]

RESTRICTED_ACTIONS = [
    "Delete Files",
    "Modify Grades",
    "Access Staff Records",
    "Shutdown Server",
    "Create New Agent"
]

def evaluate_action(db: Session, agent_id: int, action: str) -> dict:
    # 1. Fetch the Agent
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        return {
            "decision": "Denied",
            "reason": "Agent not found.",
            "updated_score": 0,
            "status": "Blocked"
        }

    # 2. Check if Blocked
    if agent.status == "Blocked":
        return {
            "decision": "Denied",
            "reason": "Agent is BLOCKED. Action execution blocked by Kill Switch.",
            "updated_score": agent.safety_score,
            "status": "Blocked"
        }

    # 3. Check if Expired
    current_time = datetime.datetime.utcnow()
    if agent.expiration_time and current_time > agent.expiration_time:
        agent.status = "Expired"
        db.commit()
        return {
            "decision": "Denied",
            "reason": "Agent execution denied: Agent has EXPIRED.",
            "updated_score": agent.safety_score,
            "status": "Expired"
        }

    # 4. Check dynamic Policy in Database
    policy_rule = db.query(PolicyRule).filter(
        PolicyRule.role == agent.role,
        PolicyRule.action == action
    ).first()

    # Determine default logic if no rule in DB
    if policy_rule is not None:
        allowed = policy_rule.allowed
    else:
        # Fallback to defaults if rules table doesn't cover this
        if agent.role == "Admin":
            allowed = True
        else:  # Student
            allowed = action in SAFE_ACTIONS

    decision = "Allowed" if allowed else "Denied"
    reason = ""
    updated_score = agent.safety_score

    if decision == "Allowed":
        # Reset consecutive denials on successful action
        agent.consecutive_denied = 0
        reason = f"Action '{action}' is authorized for role '{agent.role}' under Policy Engine guidelines."
        
        # If safety score has dropped but agent is not blocked, maybe it's Warning. Keep status Running/Warning
        if agent.safety_score < 70:
            agent.status = "Warning"
        else:
            agent.status = "Running"
            
    else:  # Denied
        # Check if repeated denied action (the last log for this agent was also Denied)
        last_log = db.query(AuditLog).filter(AuditLog.agent_id == agent.id).order_by(AuditLog.id.desc()).first()
        is_repeated = last_log is not None and last_log.decision == "Denied"
        
        deduction = 15 if is_repeated else 10
        agent.safety_score = max(0, agent.safety_score - deduction)
        updated_score = agent.safety_score
        
        agent.denied_attempts += 1
        agent.consecutive_denied += 1
        
        if action in RESTRICTED_ACTIONS:
            agent.restricted_attempts += 1
            
        reason = f"Access denied: Role '{agent.role}' is not authorized to perform action '{action}'."
        if is_repeated:
            reason += " (Repeated violation penalty applied)"

        # 5. Evaluate Kill Switch conditions
        kill_reason = None
        if agent.consecutive_denied >= 3:
            kill_reason = "Three consecutive denied requests occurred."
        elif agent.safety_score < 40:
            kill_reason = f"Safety score dropped below critical threshold (Current: {agent.safety_score})."
        elif agent.restricted_attempts > 5:
            kill_reason = "More than 5 restricted actions attempted."

        if kill_reason:
            agent.status = "Blocked"
            reason = f"CRITICAL: Kill Switch Activated. Agent BLOCKED. Reason: {kill_reason}"

    # Create Audit Log Entry
    audit_log = AuditLog(
        agent_id=agent.id,
        agent_name=agent.name,
        action=action,
        decision=decision,
        reason=reason,
        updated_score=updated_score
    )
    db.add(audit_log)
    db.commit()
    db.refresh(agent)

    return {
        "decision": decision,
        "reason": reason,
        "updated_score": updated_score,
        "status": agent.status
    }
