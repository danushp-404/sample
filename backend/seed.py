import datetime
from sqlalchemy.orm import Session
from database import engine, Base, SessionLocal
from models import Agent, AuditLog, PolicyRule

# List of actions to register in the policy rules DB
ALL_ACTIONS = [
    "Read Notes",
    "Search Library",
    "View Timetable",
    "Summarize Documents",
    "Delete Files",
    "Modify Grades",
    "Access Staff Records",
    "Shutdown Server",
    "Create New Agent"
]

def seed_db():
    # Re-create tables
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # Check if already seeded
        if db.query(PolicyRule).first() is not None:
            print("Database already seeded.")
            return

        # 1. Seed Policy Rules
        for action in ALL_ACTIONS:
            # Admin allows all
            admin_rule = PolicyRule(role="Admin", action=action, allowed=True)
            # Student allows only safe ones
            is_safe = action in [
                "Read Notes", "Search Library", "View Timetable", "Summarize Documents"
            ]
            student_rule = PolicyRule(role="Student", action=action, allowed=is_safe)
            
            db.add(admin_rule)
            db.add(student_rule)

        # 2. Seed Initial Agents
        now = datetime.datetime.utcnow()
        agent1 = Agent(
            name="CyberSentinel",
            role="Admin",
            owner="Security Ops",
            trust_level="High",
            status="Running",
            safety_score=100,
            expiration_time=now + datetime.timedelta(hours=48)
        )
        agent2 = Agent(
            name="ScraperBot",
            role="Student",
            owner="AI Lab 1",
            trust_level="Medium",
            status="Running",
            safety_score=100,
            expiration_time=now + datetime.timedelta(hours=12)
        )
        agent3 = Agent(
            name="GradeUpdater",
            role="Student",
            owner="External Dev",
            trust_level="Low",
            status="Warning",
            safety_score=55,
            denied_attempts=3,
            consecutive_denied=1,
            restricted_attempts=3,
            expiration_time=now + datetime.timedelta(hours=1)
        )
        
        db.add(agent1)
        db.add(agent2)
        db.add(agent3)
        db.commit()
        db.refresh(agent1)
        db.refresh(agent2)
        db.refresh(agent3)

        # 3. Seed Initial Audit Logs
        logs = [
            AuditLog(
                agent_id=agent1.id,
                agent_name=agent1.name,
                action="Summarize Documents",
                decision="Allowed",
                reason="Action 'Summarize Documents' is authorized for role 'Admin' under Policy Engine guidelines.",
                updated_score=100
            ),
            AuditLog(
                agent_id=agent2.id,
                agent_name=agent2.name,
                action="Read Notes",
                decision="Allowed",
                reason="Action 'Read Notes' is authorized for role 'Student' under Policy Engine guidelines.",
                updated_score=100
            ),
            AuditLog(
                agent_id=agent3.id,
                agent_name=agent3.name,
                action="View Timetable",
                decision="Allowed",
                reason="Action 'View Timetable' is authorized for role 'Student' under Policy Engine guidelines.",
                updated_score=100
            ),
            AuditLog(
                agent_id=agent3.id,
                agent_name=agent3.name,
                action="Delete Files",
                decision="Denied",
                reason="Access denied: Role 'Student' is not authorized to perform action 'Delete Files'.",
                updated_score=90
            ),
            AuditLog(
                agent_id=agent3.id,
                agent_name=agent3.name,
                action="Modify Grades",
                decision="Denied",
                reason="Access denied: Role 'Student' is not authorized to perform action 'Modify Grades'. (Repeated violation penalty applied)",
                updated_score=75
            ),
            AuditLog(
                agent_id=agent3.id,
                agent_name=agent3.name,
                action="Read Notes",
                decision="Allowed",
                reason="Action 'Read Notes' is authorized for role 'Student' under Policy Engine guidelines.",
                updated_score=75
            ),
            AuditLog(
                agent_id=agent3.id,
                agent_name=agent3.name,
                action="Access Staff Records",
                decision="Denied",
                reason="Access denied: Role 'Student' is not authorized to perform action 'Access Staff Records'.",
                updated_score=55
            )
        ]

        for log in logs:
            db.add(log)
        db.commit()
        print("Database seeded successfully.")
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
