import React, { useEffect, useState } from 'react';
import { agentApi, policyApi, logApi } from '../api';
import { 
  Eye, CheckCircle2, XCircle, Ban, Play, RefreshCw, 
  ShieldAlert, Settings, Shield, Clock, Heart, Users, FileText
} from 'lucide-react';

export default function HumanOversight() {
  const [agents, setAgents] = useState([]);
  const [pendingActions, setPendingActions] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingActionId, setProcessingActionId] = useState(null);
  const [oversightLogs, setOversightLogs] = useState([]);

  useEffect(() => {
    fetchOversightData();
  }, []);

  const fetchOversightData = async () => {
    setLoading(true);
    try {
      // 1. Fetch agents
      const agentsData = await agentApi.getAgents();
      setAgents(agentsData);

      // 2. Fetch policies
      const policyData = await policyApi.getRules();
      setPolicies(policyData);

      // 3. Load pending actions queue from localStorage or seed mock ones if empty
      const cached = localStorage.getItem('sage_pending_actions');
      if (cached) {
        setPendingActions(JSON.parse(cached));
      } else {
        // Seed mock pending queries
        const mockPending = [
          {
            id: 1001,
            agent_id: agentsData[0]?.id || 1,
            agent_name: agentsData[0]?.name || "CodeCopilot-v1",
            action: "Delete Files",
            timestamp: new Date().toISOString(),
            risk: "Destruction or modification of persistent sandbox files, violating integrity standards.",
            rule: "PR-001"
          },
          {
            id: 1002,
            agent_id: agentsData[0]?.id || 1,
            agent_name: agentsData[0]?.name || "CodeCopilot-v1",
            action: "Summarize Documents",
            timestamp: new Date().toISOString(),
            risk: "Safe pre-cleared operations.",
            rule: "PR-000"
          }
        ];
        setPendingActions(mockPending);
        localStorage.setItem('sage_pending_actions', JSON.stringify(mockPending));
      }

      // 4. Fetch last few audit logs for history context
      const logsData = await logApi.getLogs({ skip: 0, limit: 10 });
      setOversightLogs(logsData.logs || []);

    } catch (err) {
      console.error("Error fetching oversight console details:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveAction = async (pendingItem) => {
    setProcessingActionId(pendingItem.id);
    try {
      // If it's a restricted action and the student role doesn't have permissions, we will override policy dynamically!
      // This is a dynamic policy override mechanism.
      const agentObj = agents.find(a => a.id === pendingItem.agent_id);
      const isStudent = agentObj?.role === 'Student';
      const restricted = ["Delete Files", "Modify Grades", "Access Staff Records", "Shutdown Server", "Create New Agent"].includes(pendingItem.action);
      
      let overridden = false;
      if (isStudent && restricted) {
        // Temporarily allow on policy engine
        await policyApi.updateRule('Student', pendingItem.action, true);
        overridden = true;
      }

      // Execute action
      const result = await agentApi.executeAction(pendingItem.agent_id, pendingItem.action);

      if (overridden) {
        // Restore policy restriction
        await policyApi.updateRule('Student', pendingItem.action, false);
      }

      // Notify and clean queue
      alert(`Oversight: Action '${pendingItem.action}' has been approved and executed. Decision: ${result.decision}. Reason: ${result.reason}`);
      removePendingItem(pendingItem.id);
      fetchOversightData();

    } catch (error) {
      alert("Execution error: " + error.message);
    } finally {
      setProcessingActionId(null);
    }
  };

  const handleRejectAction = async (pendingItem) => {
    setProcessingActionId(pendingItem.id);
    try {
      // Execute simulator action to record denial explicitly
      const result = await agentApi.executeAction(pendingItem.agent_id, pendingItem.action);
      alert(`Oversight: Action '${pendingItem.action}' rejected. Decision: Denied. Reason: ${result.reason}`);
      removePendingItem(pendingItem.id);
      fetchOversightData();
    } catch (error) {
      alert("Error processing rejection: " + error.message);
    } finally {
      setProcessingActionId(null);
    }
  };

  const removePendingItem = (id) => {
    const nextQueue = pendingActions.filter(item => item.id !== id);
    setPendingActions(nextQueue);
    localStorage.setItem('sage_pending_actions', JSON.stringify(nextQueue));
  };

  const handleSuspendAgent = async (id, name) => {
    try {
      await agentApi.kill(id);
      alert(`Oversight override logged: Agent '${name}' has been temporarily suspended.`);
      fetchOversightData();
    } catch (err) {
      alert("Error blocking agent: " + err.message);
    }
  };

  const handleReactivateAgent = async (id) => {
    try {
      await agentApi.reactivate(id);
      alert(`Oversight override logged: Agent status cleared and reactivated.`);
      fetchOversightData();
    } catch (err) {
      alert("Error reactivating agent: " + err.message);
    }
  };

  const handleTogglePolicy = async (role, action, allowed) => {
    try {
      await policyApi.updateRule(role, action, allowed);
      // Log an override log through a dummy simulation request or just reload. 
      // The API already writes DB log rules and updates.
      alert(`Oversight Logged: Policy Override registered for ${role} - ${action} set to ${allowed ? 'ALLOWED' : 'DENIED'}.`);
      fetchOversightData();
    } catch (error) {
      alert("Error updating policy: " + error.message);
    }
  };

  if (loading && agents.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen pl-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="p-6 glass-panel rounded-2xl border-l-4 border-l-blue-500 glow-blue">
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          Human Oversight Dashboard <span className="text-xs px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase tracking-widest font-mono font-bold">Human-in-the-loop</span>
        </h1>
        <p className="text-sm text-gray-400 mt-1">Supervises active agents loop, manages pending approval pipelines, suspends execution threads, and triggers policy overrides.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        
        {/* Left Side: Pending Actions Queue & History logs */}
        <div className="xl:col-span-2 space-y-6">
          
          {/* Pending Verification queue */}
          <div className="glass-panel p-6 rounded-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Eye size={18} className="text-blue-500" /> Pending Action Verification Queue
              </h3>
              <button 
                onClick={fetchOversightData} 
                className="p-2 text-gray-400 hover:text-white rounded-lg bg-gray-800/40 hover:bg-gray-800 border border-gray-700/50 transition-colors"
                title="Refresh Queue"
              >
                <RefreshCw size={16} />
              </button>
            </div>

            <div className="space-y-4">
              {pendingActions.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-gray-800 rounded-xl text-xs font-mono text-gray-500">
                  Approval queue is empty. Initiate denied actions in the Action Simulator to trigger validation.
                </div>
              ) : (
                pendingActions.map((item) => (
                  <div key={item.id} className="p-4 rounded-xl border border-gray-800 bg-gray-900/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white font-mono">{item.agent_name}</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-gray-850 text-gray-400 border border-gray-750 font-mono">ID: {item.agent_id}</span>
                        <span className="text-[10px] text-gray-500 font-mono">{new Date(item.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-xs text-gray-300">
                        Requested: <span className="font-mono text-blue-400 font-bold">{item.action}</span>
                      </p>
                      <p className="text-[11px] text-gray-400 leading-relaxed">
                        <strong className="text-red-400/90 font-mono">{item.rule}:</strong> {item.risk}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 self-end md:self-center">
                      {processingActionId === item.id ? (
                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-t-transparent border-blue-500 mr-4"></div>
                      ) : (
                        <>
                          <button
                            onClick={() => handleApproveAction(item)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-mono transition-all"
                          >
                            <CheckCircle2 size={12} /> Approve
                          </button>
                          <button
                            onClick={() => handleRejectAction(item)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-mono transition-all"
                          >
                            <XCircle size={12} /> Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Immutable Ledger Review */}
          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="text-lg font-bold text-white mb-4">Immutable Audit Ledger Context</h3>
            <div className="space-y-3">
              {oversightLogs.slice(0, 4).map((log) => (
                <div key={log.id} className="flex justify-between items-center p-3 rounded-xl bg-black/20 border border-gray-850 text-xs font-mono">
                  <div>
                    <span className="text-white font-bold">{log.agent_name}</span>
                    <span className="text-gray-500 ml-2">[{log.action}]</span>
                    <p className="text-[10px] text-gray-450 mt-1 leading-snug">{log.reason}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${log.decision === 'Allowed' ? 'bg-emerald-950/40 text-emerald-400' : 'bg-red-950/40 text-red-400'}`}>
                    {log.decision}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Side: Active Suspends & Policy Overrides */}
        <div className="xl:col-span-1 space-y-6">
          
          {/* Active Agents Suspends & Overrides */}
          <div className="glass-panel p-6 rounded-2xl space-y-4">
            <h3 className="text-base font-bold text-white font-mono border-b border-gray-800 pb-2 flex items-center gap-2">
              <Users size={16} className="text-blue-500" /> Active Agents Oversight
            </h3>
            
            <div className="space-y-3">
              {agents.map((agent) => (
                <div key={agent.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-900/30 border border-gray-850 text-xs">
                  <div>
                    <span className="font-bold text-white block font-sans">{agent.name}</span>
                    <span className="text-[10px] text-gray-500 font-mono">Clearence: {agent.role} | Score: {agent.safety_score}%</span>
                  </div>
                  
                  {agent.status === 'Blocked' || agent.status === 'Warning' ? (
                    <button
                      onClick={() => handleReactivateAgent(agent.id)}
                      className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono text-emerald-450 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 rounded-lg transition-all"
                    >
                      <Play size={10} /> Reactivate
                    </button>
                  ) : (
                    <button
                      onClick={() => handleSuspendAgent(agent.id, agent.name)}
                      className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono text-red-450 bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 rounded-lg transition-all"
                    >
                      <Ban size={10} /> Suspend
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Supervisor Policy Matrix Overrides */}
          <div className="glass-panel p-6 rounded-2xl space-y-4">
            <h3 className="text-base font-bold text-white font-mono border-b border-gray-800 pb-2 flex items-center gap-2">
              <Settings size={16} className="text-blue-500" /> Supervisor Rules Override
            </h3>
            
            <div className="space-y-3">
              {["Delete Files", "Modify Grades", "Access Staff Records", "Shutdown Server", "Create New Agent"].map((action) => {
                const rule = policies.find(p => p.role === 'Student' && p.action === action);
                const allowed = rule ? rule.allowed : false;
                
                return (
                  <div key={action} className="flex items-center justify-between p-3 rounded-xl bg-gray-900/30 border border-gray-850 text-xs">
                    <div>
                      <span className="font-bold text-white block font-sans">{action}</span>
                      <span className="text-[10px] text-gray-500 font-mono">Student Access Boundary</span>
                    </div>

                    <button
                      onClick={() => handleTogglePolicy('Student', action, !allowed)}
                      className={`px-3 py-1 rounded font-mono text-[10px] border transition-all ${
                        allowed 
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                          : 'bg-red-500/10 border-red-500/30 text-red-400'
                      }`}
                    >
                      {allowed ? "OVERRIDDEN" : "ENFORCED"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
