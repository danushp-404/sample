import sys
from fastapi.testclient import TestClient

# Adjust path if run directly
try:
    from .main import app
    from .database import SessionLocal
    from .models import Agent, AuditLog
except ImportError:
    from main import app
    from database import SessionLocal
    from models import Agent, AuditLog

client = TestClient(app)

def run_tests():
    print("--------------------------------------------------")
    print("STARTING AUTOMATED BACKEND INTEGRATION TESTS")
    print("--------------------------------------------------")

    # 1. Test Stats
    print("Test: GET /stats...")
    response = client.get("/stats")
    assert response.status_code == 200
    stats = response.json()
    assert "total_agents" in stats
    assert "avg_safety_score" in stats
    print("[OK] Stats endpoint verified.")

    # 2. Register Agent
    print("\nTest: POST /agents/register...")
    reg_payload = {
      "name": "IntegrationTesterBot",
      "role": "Student",
      "owner": "Test Unit",
      "trust_level": "Low",
      "expiration_hours": 1.0
    }
    response = client.post("/agents/register", json=reg_payload)
    assert response.status_code == 201
    agent = response.json()
    agent_id = agent["id"]
    assert agent["name"] == "IntegrationTesterBot"
    assert agent["role"] == "Student"
    assert agent["safety_score"] == 100
    print(f"[OK] Agent registered with ID #{agent_id}.")

    # 3. Test GET /agents
    print("\nTest: GET /agents...")
    response = client.get("/agents")
    assert response.status_code == 200
    agents = response.json()
    assert len(agents) > 0
    assert any(a["id"] == agent_id for a in agents)
    print("[OK] Agent listing verified.")

    # 4. Test Allowed Action (Safe Action)
    print(f"\nTest: POST /agents/action [Safe Action - Read Notes]...")
    action_payload = {
      "agent_id": agent_id,
      "action": "Read Notes"
    }
    response = client.post("/agents/action", json=action_payload)
    assert response.status_code == 200
    result = response.json()
    assert result["decision"] == "Allowed"
    assert result["updated_score"] == 100
    assert result["status"] == "Running"
    print("[OK] Safe action allowed correctly. Safety score holds at 100%.")

    # 5. Test Denied Action (Restricted Action)
    print(f"\nTest: POST /agents/action [Restricted Action - Delete Files]...")
    action_payload = {
      "agent_id": agent_id,
      "action": "Delete Files"
    }
    response = client.post("/agents/action", json=action_payload)
    assert response.status_code == 200
    result = response.json()
    assert result["decision"] == "Denied"
    assert result["updated_score"] == 90
    print("[OK] Restricted action denied correctly. Safety score reduced to 90%.")

    # 6. Test Repeated Denied Action
    print(f"\nTest: POST /agents/action [Repeated Violation - Delete Files]...")
    response = client.post("/agents/action", json=action_payload)
    assert response.status_code == 200
    result = response.json()
    assert result["decision"] == "Denied"
    assert result["updated_score"] == 75  # -15 repeated penalty (90 - 15 = 75)
    print("[OK] Repeated denied action applies penalty (-15). Safety score reduced to 75%.")

    # 7. Test Consecutive Denied Kill Switch
    print(f"\nTest: POST /agents/action [Triggering Consecutive Deny Kill Switch]...")
    # This will be the 3rd consecutive denial
    response = client.post("/agents/action", json=action_payload)
    assert response.status_code == 200
    result = response.json()
    assert result["decision"] == "Denied"
    assert result["updated_score"] == 60  # (75 - 15 = 60)
    assert result["status"] == "Blocked"
    print("[OK] Automatic Kill Switch triggered on 3 consecutive denies. Status set to Blocked.")

    # 8. Verify action execution is blocked for Blocked agents
    print(f"\nTest: POST /agents/action [Verify action is blocked for terminated agent]...")
    response = client.post("/agents/action", json={
      "agent_id": agent_id,
      "action": "Read Notes"
    })
    assert response.status_code == 200
    result = response.json()
    assert result["decision"] == "Denied"
    assert "BLOCKED" in result["reason"]
    print("[OK] Confirmed blocked agent cannot execute subsequent actions.")

    # 9. Reactivate Agent
    print(f"\nTest: POST /reactivate/{agent_id}...")
    response = client.post(f"/reactivate/{agent_id}")
    assert response.status_code == 200
    reactivated = response.json()
    assert reactivated["status"] == "Running"
    assert reactivated["safety_score"] == 100
    assert reactivated["consecutive_denied"] == 0
    print("[OK] Agent successfully reactivated and violation metrics cleared.")

    # 10. Manual Kill Switch Override
    print(f"\nTest: POST /killswitch/{agent_id}...")
    response = client.post(f"/killswitch/{agent_id}")
    assert response.status_code == 200
    killed = response.json()
    assert killed["status"] == "Blocked"
    assert killed["safety_score"] == 0
    print("[OK] Manual Kill Switch override verified. Safety score forced to 0%.")

    # Clean up test agent from database to keep SQLite neat
    print("\nCleaning up IntegrationTesterBot from DB...")
    db = SessionLocal()
    try:
        db.query(AuditLog).filter(AuditLog.agent_id == agent_id).delete()
        db.query(Agent).filter(Agent.id == agent_id).delete()
        db.commit()
        print("[OK] Cleanup finished.")
    except Exception as e:
        db.rollback()
        print("[ERROR] Cleanup failed:", e)
    finally:
        db.close()

    print("\n--------------------------------------------------")
    print("ALL API INTEGRATION TESTS PASSED SUCCESSFULLY!")
    print("--------------------------------------------------")

if __name__ == "__main__":
    run_tests()
