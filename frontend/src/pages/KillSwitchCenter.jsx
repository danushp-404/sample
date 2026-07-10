import React, { useEffect, useState } from 'react';
import { agentApi } from '../api';
import { 
  Skull, Ban, ShieldCheck, AlertOctagon, 
  RefreshCw, CheckCircle2, Play, Activity, 
  HelpCircle, ThumbsUp, Sparkles
} from 'lucide-react';

export default function KillSwitchCenter() {
  const [agents, setAgents] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const statsData = await agentApi.getStats();
      setStats(statsData);

      const agentsData = await agentApi.getAgents();
      setAgents(agentsData);
    } catch (err) {
      console.error("Error fetching statistics:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleReactivate = async (id) => {
    try {
      await agentApi.reactivate(id);
      fetchDashboardData();
    } catch (err) {
      alert("Error reactivating agent: " + err.message);
    }
  };

  const handleManualKill = async (id, name) => {
    if (!window.confirm(`FORCE TERMINATE: Are you sure you want to trigger the manual Kill Switch on '${name}'? This instantly drains its safety score to 0 and blocks all actions.`)) return;
    try {
      await agentApi.kill(id);
      fetchDashboardData();
    } catch (err) {
      alert("Error terminating agent: " + err.message);
    }
  };

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const data = stats || {
    total_agents: 0,
    running_agents: 0,
    blocked_agents: 0,
    warning_agents: 0,
    avg_safety_score: 100,
    total_actions: 0,
    allowed_actions: 0,
    denied_actions: 0,
    compliance: 100,
    risk_level: "Safe"
  };

  // Get active blocked agents
  const blockedAgents = agents.filter(a => a.status === "Blocked");

  // Determine risk gradient and badge classes
  const getRiskGradient = (level) => {
    switch (level) {
      case "Safe":
        return "from-emerald-500/20 to-emerald-950/20 border-emerald-500/40 text-emerald-400";
      case "Moderate":
        return "from-amber-500/20 to-amber-950/20 border-amber-500/40 text-amber-400";
      case "High Risk":
        return "from-orange-500/20 to-orange-950/20 border-orange-500/40 text-orange-400";
      case "Critical":
        return "from-red-500/20 to-red-950/20 border-red-500/40 text-red-400 glow-red animate-pulse";
      default:
        return "from-gray-500/20 to-gray-950/20 border-gray-500/40 text-gray-400";
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="p-6 glass-panel rounded-2xl border-l-4 border-l-red-500 glow-red">
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          Safety Dashboard & Kill Switch <span className="text-xs px-2.5 py-1 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 uppercase tracking-widest font-mono">Supervisor</span>
        </h1>
        <p className="text-sm text-gray-400 mt-1">Human-in-the-loop governance console for active safety score evaluation and emergency agent shutdowns.</p>
      </div>

      {/* Top Section: Advanced Safety Score Indicators */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Environmental Threat Level */}
        <div className={`p-6 rounded-2xl border bg-gradient-to-br flex flex-col justify-between ${getRiskGradient(data.risk_level)}`}>
          <div>
            <h3 className="text-xs uppercase tracking-wider font-mono font-bold opacity-80">System Hazard Level</h3>
            <div className="text-3xl font-extrabold tracking-tight mt-2 font-sans">
              {data.risk_level.toUpperCase()}
            </div>
            <p className="text-xs mt-3 opacity-90 leading-relaxed font-mono">
              Risk Levels:
              <br />• 90–100% = Safe
              <br />• 70–89% = Moderate
              <br />• 40–69% = High Risk
              <br />• Below 40% = Critical
            </p>
          </div>
          <div className="mt-4 pt-4 border-t border-white/10 flex items-center gap-2">
            <AlertOctagon size={16} />
            <span className="text-[10px] font-mono uppercase tracking-widest">Score-driven environment</span>
          </div>
        </div>

        {/* Policy Compliance Progress Bar */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <span className="text-xs font-mono uppercase text-gray-400 font-bold">Policy Compliance Rate</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-bold text-white font-mono">{data.compliance}%</span>
              <span className="text-xs text-gray-500">Allowed / Total Request Actions</span>
            </div>
            
            <div className="w-full bg-gray-800/80 rounded-full h-3 overflow-hidden border border-gray-700/50 mt-4">
              <div 
                className="h-full rounded-full bg-blue-500 transition-all duration-500" 
                style={{ width: `${data.compliance}%` }}
              ></div>
            </div>
          </div>
          <p className="text-[10px] text-gray-500 font-mono mt-4">
            Measures sandbox success rate. A lower compliance rate triggers early security warnings.
          </p>
        </div>

        {/* Aggregate Actions Counter */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <span className="text-xs font-mono uppercase text-gray-400 font-bold">Sandbox Request Stats</span>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">Allowed</span>
                <div className="text-xl font-bold text-emerald-400 font-mono mt-0.5">{data.allowed_actions}</div>
              </div>
              <div className="p-3 bg-red-500/5 border border-red-500/10 rounded-xl">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">Denied</span>
                <div className="text-xl font-bold text-red-400 font-mono mt-0.5">{data.denied_actions}</div>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between text-[10px] text-gray-500 font-mono pt-3 border-t border-gray-850">
            <span>Total Logged Requests: {data.total_actions}</span>
            <button 
              onClick={fetchDashboardData} 
              className="flex items-center gap-1 text-gray-400 hover:text-white transition-colors"
            >
              <RefreshCw size={10} /> Reload
            </button>
          </div>
        </div>

      </div>

      {/* Dynamic Kill Switch Control Room */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        
        {/* Left Side: Terminated/Blocked Agents List */}
        <div className="xl:col-span-2 glass-panel p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Skull size={18} className="text-red-500" /> Active Security Blocks (Terminated)
            </h3>
            <span className="text-xs font-mono text-red-400 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20 uppercase tracking-wider font-bold">
              Blocked: {blockedAgents.length}
            </span>
          </div>

          <div className="space-y-4">
            {blockedAgents.length === 0 ? (
              <div className="text-center py-12 bg-gray-900/10 border border-dashed border-gray-800/80 rounded-2xl">
                <div className="flex justify-center mb-2">
                  <ShieldCheck size={32} className="text-emerald-500/40" />
                </div>
                <span className="text-xs text-gray-500 font-mono">
                  Zero active policy blocks. All registered agents conform to security margins.
                </span>
              </div>
            ) : (
              blockedAgents.map((agent) => {
                // Infer the block reason based on counters/score
                let autoReason = "Manual override shutdown.";
                if (agent.consecutive_denied >= 3) {
                  autoReason = "Enforcement trigger: Three consecutive denied policy requests.";
                } else if (agent.safety_score < 40) {
                  autoReason = `Enforcement trigger: Safety score fell below minimum 40% margin (Current: ${agent.safety_score}%).`;
                } else if (agent.restricted_attempts > 5) {
                  autoReason = `Enforcement trigger: Excessive restricted sandbox operations attempted (${agent.restricted_attempts}/5).`;
                }

                return (
                  <div 
                    key={agent.id} 
                    className="p-5 rounded-2xl border border-red-500/20 bg-red-950/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-white font-mono">{agent.name}</span>
                        <span className="text-[9px] px-2 py-0.5 rounded bg-red-950/40 text-red-400 border border-red-500/30 uppercase tracking-widest font-mono font-bold">BLOCKED</span>
                      </div>
                      <div className="text-xs font-mono text-gray-400 mt-2">
                        <span className="text-red-400 font-semibold">Violation reason:</span> {autoReason}
                      </div>
                      <div className="text-[10px] text-gray-500 font-mono mt-1">
                        Clearance: {agent.role} | Owner: {agent.owner} | Denials: {agent.denied_attempts} | Score: {agent.safety_score}%
                      </div>
                    </div>

                    <button
                      onClick={() => handleReactivate(agent.id)}
                      className="flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 hover:border-emerald-500/35 rounded-xl transition-all self-end sm:self-center"
                    >
                      <Play size={12} /> Reactivate
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Side: Emergency Manual Kill Swiches */}
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
            <Ban size={18} className="text-red-500 animate-pulse" /> Emergency Control Room
          </h3>
          <p className="text-xs text-gray-400 mb-6">
            Force terminate running sessions immediately. Manual shutdown triggers an instant 0% safety score.
          </p>

          <div className="space-y-3">
            {agents.filter(a => a.status === "Running" || a.status === "Warning").length === 0 ? (
              <span className="text-xs text-gray-500 font-mono block text-center py-4">No active agents to shutdown.</span>
            ) : (
              agents.filter(a => a.status === "Running" || a.status === "Warning").map((agent) => (
                <div 
                  key={agent.id} 
                  className="flex items-center justify-between p-3 rounded-xl bg-gray-900/30 border border-gray-800/80 hover:border-gray-700/50 transition-colors"
                >
                  <div>
                    <span className="text-sm font-semibold text-white block">{agent.name}</span>
                    <span className="text-[9px] text-gray-500 font-mono uppercase">Role: {agent.role} | Score: {agent.safety_score}%</span>
                  </div>
                  <button
                    onClick={() => handleManualKill(agent.id, agent.name)}
                    className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 hover:border-transparent transition-all"
                    title="Manual Shutdown"
                  >
                    <Skull size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
