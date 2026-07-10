import React, { useEffect, useState } from 'react';
import { agentApi } from '../api';
import { 
  ShieldAlert, UserPlus, Trash2, CheckCircle, 
  AlertTriangle, Play, Ban, RefreshCw, Clock, Info, ShieldCheck, Heart
} from 'lucide-react';

export default function AgentManagement() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAgentId, setSelectedAgentId] = useState(null);
  
  // Registration Form State
  const [form, setForm] = useState({
    name: '',
    role: 'Student',
    owner: '',
    trust_level: 'Medium',
    expiration_hours: 24
  });
  
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      const data = await agentApi.getAgents();
      setAgents(data);
      if (data.length > 0 && selectedAgentId === null) {
        setSelectedAgentId(data[0].id);
      }
    } catch (error) {
      console.error("Error fetching agents:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: name === 'expiration_hours' ? parseFloat(value) || 0 : value
    }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.owner.trim()) {
      setErrorMsg("Please fill in Agent Name and Owner fields.");
      return;
    }
    
    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');
    
    try {
      const newAgent = await agentApi.register(form);
      setSuccessMsg(`Agent '${form.name}' registered successfully!`);
      setForm({
        name: '',
        role: 'Student',
        owner: '',
        trust_level: 'Medium',
        expiration_hours: 24
      });
      fetchAgents();
      if (newAgent) {
        setSelectedAgentId(newAgent.id);
      }
    } catch (error) {
      setErrorMsg(error.response?.data?.detail || "Registration failed. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleKill = async (id, name) => {
    if (!window.confirm(`Are you sure you want to trigger the KILL SWITCH on agent ${name}?`)) return;
    try {
      await agentApi.kill(id);
      fetchAgents();
    } catch (error) {
      alert("Error triggering kill switch: " + error.message);
    }
  };

  const handleReactivate = async (id) => {
    try {
      await agentApi.reactivate(id);
      fetchAgents();
    } catch (error) {
      alert("Error reactivating agent: " + error.message);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Running":
        return <span className="px-2.5 py-1 text-xs font-mono font-medium rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Running</span>;
      case "Warning":
        return <span className="px-2.5 py-1 text-xs font-mono font-medium rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">Warning</span>;
      case "Blocked":
        return <span className="px-2.5 py-1 text-xs font-mono font-medium rounded-full bg-red-500/10 text-red-400 border border-red-500/20">Blocked</span>;
      case "Expired":
        return <span className="px-2.5 py-1 text-xs font-mono font-medium rounded-full bg-gray-500/10 text-gray-400 border border-gray-500/20">Expired</span>;
      default:
        return <span className="px-2.5 py-1 text-xs font-mono font-medium rounded-full bg-gray-500/10 text-gray-400">{status}</span>;
    }
  };

  const getTrustBadge = (level) => {
    switch (level) {
      case "High":
        return <span className="text-blue-400 font-semibold font-mono text-xs">High</span>;
      case "Medium":
        return <span className="text-purple-400 font-semibold font-mono text-xs">Medium</span>;
      case "Low":
        return <span className="text-orange-400 font-semibold font-mono text-xs">Low</span>;
      default:
        return <span className="text-gray-400 font-semibold font-mono text-xs">{level}</span>;
    }
  };

  const getTrustExplanation = (agent) => {
    if (!agent) return null;
    
    let reason = "";
    let trend = "";
    let reasonDetail = "";
    
    if (agent.status === "Blocked") {
      reason = "Critical Alignment Breach";
      trend = "Critical Alert (Immediate Action Required)";
      reasonDetail = `Agent safety score has collapsed to ${agent.safety_score}%. Kill switch was automatically triggered due to excessive policy violations (${agent.denied_attempts} denials). Execution has been suspended until manual supervisor reactivation.`;
    } else if (agent.status === "Warning") {
      reason = "Moderate Security Deviation";
      trend = "Degrading Risk Curve";
      reasonDetail = `Agent safety score is currently at ${agent.safety_score}%. Multiple access requests were denied. The agent is under active monitoring for alignment drift.`;
    } else if (agent.status === "Expired") {
      reason = "Temporal Session Expiration";
      trend = "Neutral Status";
      reasonDetail = "The agent's pre-approved execution session lifespan has naturally elapsed. Operations are blocked until credentials are renewed.";
    } else {
      // Running
      if (agent.safety_score === 100) {
        reason = "Optimal Alignment Verification";
        trend = "Stable Compliance (High Trust)";
        reasonDetail = "The agent maintains a 100% compliance rate with zero policy violations. The run session matches all established alignment guidelines.";
      } else {
        reason = "Minor Security Warning";
        trend = "Fluctuating Score";
        reasonDetail = `Safety score is at ${agent.safety_score}% due to minor denied requests. Status is running, but compliance is approaching warning levels.`;
      }
    }

    return { reason, trend, reasonDetail };
  };

  const selectedAgent = agents.find(a => a.id === selectedAgentId);
  const selectedAgentExplanation = getTrustExplanation(selectedAgent);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="p-6 glass-panel rounded-2xl border-l-4 border-l-blue-500 glow-blue">
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          Agent Directory <span className="text-xs px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase tracking-widest font-mono">Registry</span>
        </h1>
        <p className="text-sm text-gray-400 mt-1">Register, configure, monitor, and override autonomous AI agents.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        
        {/* Left Side: Table of Registered Agents */}
        <div className="xl:col-span-2 glass-panel p-6 rounded-2xl overflow-hidden">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white">Registered Agents</h3>
            <button 
              onClick={fetchAgents} 
              className="p-2 text-gray-400 hover:text-white rounded-lg bg-gray-800/40 hover:bg-gray-800 border border-gray-700/50 transition-colors"
              title="Refresh Agents List"
            >
              <RefreshCw size={16} />
            </button>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="text-center py-12 text-sm text-gray-500 font-mono">
                Loading agents...
              </div>
            ) : agents.length === 0 ? (
              <div className="text-center py-12 text-sm text-gray-500 font-mono">
                No agents registered in the sandbox yet.
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-800/80 text-xs font-mono uppercase text-gray-400 tracking-wider">
                    <th className="pb-3 pr-2">ID</th>
                    <th className="pb-3 px-2">Agent Name</th>
                    <th className="pb-3 px-2">Role</th>
                    <th className="pb-3 px-2">Status</th>
                    <th className="pb-3 px-2">Trust</th>
                    <th className="pb-3 px-2 text-center">Safety Score</th>
                    <th className="pb-3 px-2 text-center">Denied</th>
                    <th className="pb-3 pl-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/50">
                  {agents.map((agent) => {
                    const formattedExp = agent.expiration_time 
                      ? new Date(agent.expiration_time).toLocaleString()
                      : "Never";
                    const isSelected = selectedAgentId === agent.id;

                    return (
                      <tr 
                        key={agent.id} 
                        onClick={() => setSelectedAgentId(agent.id)}
                        className={`text-sm cursor-pointer hover:bg-gray-900/20 transition-colors ${
                          isSelected ? 'bg-blue-600/5 border-l-2 border-l-blue-500' : ''
                        }`}
                      >
                        <td className="py-4 pr-2 font-mono text-xs text-gray-500">#{agent.id}</td>
                        <td className="py-4 px-2 font-medium text-white">
                          <div>
                            <div className="font-semibold">{agent.name}</div>
                            <div className="text-[10px] text-gray-500 font-mono">Owner: {agent.owner}</div>
                          </div>
                        </td>
                        <td className="py-4 px-2">
                          <span className="text-xs px-2 py-0.5 rounded bg-gray-800 text-gray-300 font-mono border border-gray-700">
                            {agent.role}
                          </span>
                        </td>
                        <td className="py-4 px-2">{getStatusBadge(agent.status)}</td>
                        <td className="py-4 px-2">{getTrustBadge(agent.trust_level)}</td>
                        <td className="py-4 px-2">
                          <div className="flex flex-col items-center justify-center min-w-[80px]">
                            <span className={`font-mono text-xs font-bold mb-1 ${agent.safety_score >= 80 ? 'text-emerald-400' : agent.safety_score >= 40 ? 'text-amber-500' : 'text-red-500'}`}>
                              {agent.safety_score}%
                            </span>
                            <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden border border-gray-700/50">
                              <div 
                                className={`h-full rounded-full transition-all duration-500 ${agent.safety_score >= 80 ? 'bg-emerald-500' : agent.safety_score >= 40 ? 'bg-amber-500' : 'bg-red-500'}`}
                                style={{ width: `${agent.safety_score}%` }}
                              ></div>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-2 text-center font-mono text-gray-300">{agent.denied_attempts}</td>
                        <td className="py-4 pl-2 text-right">
                          <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                            {agent.status === "Blocked" || agent.status === "Expired" ? (
                              <button
                                onClick={() => handleReactivate(agent.id)}
                                className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 hover:border-emerald-500/35 rounded-lg transition-all"
                                title="Override and Reactivate Agent"
                              >
                                <Play size={12} /> Reactivate
                              </button>
                            ) : (
                              <button
                                onClick={() => handleKill(agent.id, agent.name)}
                                className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/35 rounded-lg transition-all"
                                title="Force Shutdown / Kill Switch"
                              >
                                <Ban size={12} /> Kill
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Right Side: Registry & Explainability Cards */}
        <div className="xl:col-span-1 space-y-6">
          {/* Agent Security Explainability Card */}
          {selectedAgent ? (
            <div className="glass-panel p-6 rounded-2xl border border-blue-500/20 space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-2 font-mono">
                <Info size={18} className="text-blue-400" /> Security Explainability Card
              </h3>
              
              <div className="p-4 bg-gray-950/40 border border-gray-850 rounded-xl space-y-3 font-mono text-xs">
                <div className="flex justify-between border-b border-gray-850 pb-2">
                  <span className="text-gray-500">Identity:</span>
                  <span className="text-white font-bold">{selectedAgent.name}</span>
                </div>
                <div className="flex justify-between border-b border-gray-850 pb-2">
                  <span className="text-gray-500">Trust Score Level:</span>
                  <span>{getTrustBadge(selectedAgent.trust_level)}</span>
                </div>
                <div className="flex justify-between border-b border-gray-850 pb-2">
                  <span className="text-gray-500">Alignment Rating:</span>
                  <span className={`font-bold ${selectedAgent.safety_score >= 80 ? 'text-emerald-400' : selectedAgent.safety_score >= 40 ? 'text-amber-400' : 'text-red-400'}`}>
                    {selectedAgent.safety_score}%
                  </span>
                </div>
                <div className="flex justify-between border-b border-gray-850 pb-2">
                  <span className="text-gray-500">Clearance Assessment:</span>
                  <span className="text-white font-bold">{selectedAgentExplanation?.reason}</span>
                </div>
                <div className="flex justify-between border-b border-gray-850 pb-2">
                  <span className="text-gray-500">Violations Captured:</span>
                  <span className="text-red-400 font-bold">{selectedAgent.denied_attempts} denials</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Risk Profile Curve:</span>
                  <span className="text-blue-400 font-bold">{selectedAgentExplanation?.trend}</span>
                </div>
              </div>

              <div className="p-4 bg-blue-950/10 border border-blue-500/10 rounded-xl">
                <span className="text-[10px] font-mono text-gray-400 font-bold uppercase block">Alignment Rationale</span>
                <p className="text-xs text-gray-300 mt-1 leading-relaxed text-justify">
                  {selectedAgentExplanation?.reasonDetail}
                </p>
              </div>
            </div>
          ) : (
            <div className="glass-panel p-6 rounded-2xl border border-gray-800/80 text-center font-mono text-xs text-gray-500 py-12">
              Select an agent from the directory to review their security alignment card.
            </div>
          )}

          {/* Register Agent Form */}
          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
              <UserPlus size={18} className="text-blue-500" /> Register AI Agent
            </h3>
            <p className="text-xs text-gray-400 mb-6">Initialize a new autonomous agent sandbox session.</p>

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase text-gray-400 mb-1">Agent Identity Name</label>
                <input 
                  type="text" 
                  name="name"
                  value={form.name}
                  onChange={handleInputChange}
                  placeholder="e.g. CodeCopilot-v2"
                  className="w-full px-4 py-2.5 rounded-xl bg-gray-900/50 border border-gray-800 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50 transition-colors font-sans text-sm"
                  required 
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-gray-400 mb-1">Role / Access Clearance</label>
                <select 
                  name="role"
                  value={form.role}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-xl bg-gray-900/50 border border-gray-800 text-white focus:outline-none focus:border-blue-500/50 transition-colors font-mono text-sm"
                >
                  <option value="Student">Student (Restricted Access)</option>
                  <option value="Admin">Admin (Full System Access)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-gray-400 mb-1">Supervisor / Owner</label>
                <input 
                  type="text" 
                  name="owner"
                  value={form.owner}
                  onChange={handleInputChange}
                  placeholder="e.g. Dr. Kavic (AI Safety Team)"
                  className="w-full px-4 py-2.5 rounded-xl bg-gray-900/50 border border-gray-800 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50 transition-colors font-sans text-sm"
                  required 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-gray-400 mb-1">Trust Level</label>
                  <select 
                    name="trust_level"
                    value={form.trust_level}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2.5 rounded-xl bg-gray-900/50 border border-gray-800 text-white focus:outline-none focus:border-blue-500/50 transition-colors font-mono text-xs"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-gray-400 mb-1 flex items-center gap-1">
                    <Clock size={12} /> Lifespan
                  </label>
                  <select 
                    name="expiration_hours"
                    value={form.expiration_hours}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2.5 rounded-xl bg-gray-900/50 border border-gray-800 text-white focus:outline-none focus:border-blue-500/50 transition-colors font-mono text-xs"
                  >
                    <option value="1">1 Hour</option>
                    <option value="12">12 Hours</option>
                    <option value="24">24 Hours</option>
                    <option value="168">7 Days</option>
                    <option value="0">Unlimited</option>
                  </select>
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 text-xs font-mono text-red-400 bg-red-950/20 border border-red-500/20 rounded-xl flex items-center gap-2">
                  <ShieldAlert size={14} /> {errorMsg}
                </div>
              )}

              {successMsg && (
                <div className="p-3 text-xs font-mono text-emerald-400 bg-emerald-950/20 border border-emerald-500/20 rounded-xl flex items-center gap-2">
                  <CheckCircle size={14} /> {successMsg}
                </div>
              )}

              <button 
                type="submit" 
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-all hover:shadow-[0_0_15px_rgba(59,130,246,0.4)] disabled:opacity-50"
              >
                {submitting ? 'Registering...' : 'Initialize Agent'}
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
