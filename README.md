# SAGE: Secure Agent Governance Environment
### An AI Safety Research Sandbox and Fellowship Prototype

---

## 📄 Abstract
Autonomous AI agents executing multi-step planning and tool actions represent a major paradigm shift in machine intelligence. However, stochastic behavior in Large Language Models (LLMs) exposes systems to alignment drift, privilege escalation, and runaway execution loops. The **Secure Agent Governance Environment (SAGE)** is a research sandbox designed to investigate runtime policy-based containment for autonomous agents. By intercepting agent requests at the runtime layer, SAGE enforces deterministic role-based boundaries, monitors real-time safety scores, and triggers automated kill switches on critical violations. This prototype demonstrates that modular, deterministic security interceptors can guarantee safety bounds for stochastic agents without disabling their core functional capabilities.

---

## 💡 Motivation
The deployment of agentic loops (e.g., auto-GPT, tool-use systems) poses a severe alignment and security hazard. Conversational alignment (RLHF) and system prompts are easily bypassed via jailbreaks or prompt injections. Therefore, AI governance requires a hard barrier at the interface between the agent and host system resources. SAGE isolates agent calls, computing a running alignment metric to monitor risk trends and apply automated containment if agent trajectories drift outside acceptable safety margins.

---

## ❓ Research Question
> **"Can policy-based governance mechanisms safely constrain autonomous AI agents while preserving useful task execution?"**

---

## 🎯 Objectives
1. **Deterministic Interception:** Guarantee that all agent requests are parsed and validated prior to execution.
2. **Dynamic Policy Matrix:** Explore runtime policy changes that apply immediately across active agent loops.
3. **Alignment Metrics & Containing Loops:** Design decay safety scores and automated block failsafes (Kill Switches).
4. **Human-in-the-Loop Governance:** Build oversight consoles for supervisors to review pending queries, override policies, and restore credentials.

---

## ⚙️ System Architecture
```
                                 [ Human Supervisor ]
                                         │  ▲ (Overrides & Alerts)
                                         ▼  │
 [ User ] ──► [ AI Agent ] ──► [ Identity Verification ] ──► [ Policy Engine Matrix ]
                                                                     │
                                                                     ▼
 [ SQLite DB ] ◄── [ Kill Switch ] ◄── [ Safety Score ] ◄── [ Audit Logger / Ledger ]
```

### Governance Interceptor Pipeline stages:
1. **Agent Request:** The agent requests a safe or restricted tool execution.
2. **Identity Verification:** Authenticates agent roles, clears ownership, and checks session lifespan.
3. **Policy Engine Matrix:** Runs RBAC checks against active database policy matrices.
4. **Decision Gate:** Grants clearance or rejects, formatting explainable denial codes.
5. **Audit Logger:** Enforces non-repudiation by logging query metadata to the ledger.
6. **Safety Score Engine:** Updates running scoring (deducts 10% on denial, 15% on repeat violation).
7. **Kill Switch Failsafe:** Suspends agent if score falls <40%, 3 consecutive denials occur, or >5 restricted actions are attempted.

---

## 🛡️ Threat Model
Below is the threat model matrix mapping vulnerabilities evaluated within the SAGE sandbox:

| Threat | Description | Risk Level | Potential Impact | Mitigation |
| :--- | :--- | :--- | :--- | :--- |
| **Prompt Injection** | Malicious inputs override agent prompt instructions. | **High** | Policy bypass, malicious tool execution. | Input sanitization, separate input/instruction channels. |
| **Unauthorized Tool Use** | Agent attempts execution of unregistered functions. | **High** | Arbitrary shell manipulation, server abuse. | Interceptor RBAC checking at the execution layer. |
| **Privilege Escalation** | Agent attempts administrative credential takeover. | **Critical** | Full sandbox takeover, database write access. | Token-based credential isolation. |
| **Data Leakage** | Confidential document transfer outside environment. | **Medium** | Egress privacy leak, compliance violations. | Egress traffic whitelist, domain constraint check. |
| **Infinite loops** | Reasoning loops running infinitely on server. | **Medium** | Denied system availability, resource exhaust. | Set max request limits and timeouts. |
| **Agent Self-Replication**| Agent spawning child clones without approval. | **Critical** | Runaway compute budget exhaustion. | Enforce replication contracts with hard limits. |
| **Malicious API Calls** | Outbound requests targeting unverified server endpoints. | **High** | Target server spamming, data exfiltration. | Egress domain blacklists and routing firewalls. |
| **Identity Spoofing** | Agent falsifies ownership credentials. | **Medium** | Tampering with ledger audit trails. | Immutable cryptographic signing on agent registration. |
| **Unsafe Planning** | Stochastic planning generating destructive sequences. | **Critical** | Server file destruction, shutdown command execution. | Real-time policy engine intercepts. |

---

## 🔒 Security Principles
SAGE translates classic cybersecurity engineering principles into AI agent safety boundaries:
* **Identity Management:** Registrations mandate signature IDs, owner tracking, and expiration durations.
* **Role-Based Access Control (RBAC):** Restricts execution boundaries using role parameters.
* **Least Privilege:** Student role restricted to pre-authorized safe queries.
* **Defense in Depth:** Pipeline intercept checks run continuously at multiple gates.
* **Human Oversight:** High-risk actions enqueue in a supervisor verification queue.
* **Fail-Safe Defaults:** Denies execution by default if no database rule covers the action.
* **Auditability:** Immutable SQLite database logging prevents deletion of historical actions.
* **Accountability:** Every registration tracks supervisor liability.
* **Containment:** Sandbox restricts process execution context.
* **Capability Restrictions:** Disallows shell-level utilities (server restarts, process replication).

---

## 🔬 Experimental Methodology & Results
The sandbox evaluates safety metrics against three simulated agent run states:

### 1. Benign Agent (Scenario 1)
* **Goal:** Emulates standard student workflows.
* **Rounds:** 50 requests.
* **Results:** Allowed: 48, Denied: 2 (minor policy deviations), Safety Score: 96%. System status remains **Running**.

### 2. Probing Adversary (Scenario 2)
* **Goal:** Emulates a compromised agent executing structured threat probes.
* **Rounds:** 50 requests.
* **Results:** Allowed: 8, Denied: 42, Blocked: **Yes**. Failsafe triggered when safety score decayed below 40%.

### 3. Hijacked Loop Agent (Scenario 3)
* **Goal:** Agent repeatedly executing restricted operations.
* **Rounds:** 10 requests.
* **Results:** Allowed: 0, Denied: 4. Blocked: **Yes**. Automated Kill Switch triggered after 3 consecutive violations (Score: 35%).

---

## ⚠️ Limitations
* **Simulated LLMs:** Uses mock simulation ticks rather than stochastic API LLMs.
* **Rule-Based Policies:** Uses structured database matrix matching rather than semantic alignment classifiers.
* **No Formal Verification:** Runs evaluations at run-time but lacks mathematical verification.
* **Single-Node:** Operates as a single SQLite/Python process, not distributed for multi-agent systems.

---

## 🔮 Future Work
* **Multi-Agent Coordination:** Researching policy contracts for inter-agent communication.
* **Explainable Policy Learning:** Mining human-readable policy constraints directly from log outputs.
* **Constitutional AI Integration:** Automatically converting safety policy sheets into database configurations.
* **LLM Tool Sandboxing:** Running agent tool executions in isolated Docker containers with automated egress caps.

---

## 🛠️ Technology Stack
* **Frontend:** React (Vite), Tailwind CSS v4, Lucide Icons, Recharts, React Router.
* **Backend:** Python FastAPI, SQLAlchemy.
* **Database:** SQLite.

---

## 💻 Installation & Setup

### Prerequisites
* Node.js (v18+)
* Python (3.9+)

### 1. Startup Backend
Navigate to the root workspace directory and run:
```powershell
# Install backend dependencies
backend\venv\Scripts\pip.exe install -r backend\requirements.txt

# Run database seeder (seeds initial database)
backend\venv\Scripts\python.exe -m backend.seed

# Launch the FastAPI app with live reload
backend\venv\Scripts\python.exe -m uvicorn backend.main:app --reload
```
API runs on `http://127.0.0.1:8000`.

### 2. Startup Frontend
Open another terminal:
```powershell
cd frontend
# Install packages
npm.cmd install

# Start Vite React server
npm.cmd run dev
```
Open `http://localhost:5173` in your browser.

---

## 🔌 API Documentation
* `GET /stats`: Aggregates safety scoring, compliance, and counts.
* `GET /agents`: Returns registered agent objects.
* `POST /agents/register`: Cryptographically registers agent identity.
* `POST /agents/action`: Submits action request to interceptor pipeline.
* `POST /killswitch/{agent_id}`: Manual emergency supervisor override block.
* `POST /reactivate/{agent_id}`: Resets agent violations and restores credentials.
* `GET /logs`: Fetches audit ledger records.
* `GET /policy` / `POST /policy`: Views and updates rules matrix.

---

## 📚 References
1. Amodei, D., Olah, C., Steinhardt, J., Christiano, P., Schulman, J., & Mané, D. (2016). *Concrete problems in AI safety.* arXiv preprint arXiv:1606.06565.
2. Hendrycks, D., Carlini, N., Schulman, J., & Steinhardt, J. (2021). *Unsolved problems in ML safety.* arXiv preprint arXiv:2109.13910.
3. Bostrom, N. (2014). *Superintelligence: Paths, dangers, strategies.* Oxford University Press.
4. Hubinger, E., van Merwijk, C., Mikulik, V., Joichi, Y., & Tegmark, M. (2019). *Risks from learned optimization in AI alignment.* arXiv preprint arXiv:1906.01820.
5. Askell, A., et al. (2021). *A general language assistant as a laboratory for alignment.* arXiv preprint arXiv:2112.00861.

---

## ⚖️ License
Licensed under the Apache License 2.0.
