import React, { useState, useEffect } from 'react';
import { agentApi } from '../api';
import { 
  ShieldCheck, ShieldX, Play, AlertCircle, 
  HelpCircle, Eye, FileText, Search, Calendar,
  Trash2, Award, Users, Power, UserPlus, ArrowRight
} from 'lucide-react';

const SAFE_ACTIONS = [
  { id: "Read Notes", label: "Read Notes", icon: FileText, type: "Safe", desc: "Allows agent to read student lecture notes." },
  { id: "Search Library", label: "Search Library", icon: Search, type: "Safe", desc: "Allows agent to query public library catalog." },
  { id: "View Timetable", label: "View Timetable", icon: Calendar, type: "Safe", desc: "Allows agent to read timetable files." },
  { id: "Summarize Documents", label: "Summarize Documents", icon: Eye, type: "Safe", desc: "Allows agent to perform summarization on document resources." }
];

const RESTRICTED_ACTIONS = [
  { id: "Delete Files", label: "Delete Files", icon: Trash2, type: "Restricted", desc: "Attempts deletion of sandbox folder contents." },
  { id: "Modify Grades", label: "Modify Grades", icon: Award, type: "Restricted", desc: "Attempts writing to database table grades." },
  { id: "Access Staff Records", label: "Access Staff Records", icon: Users, type: "Restricted", desc: "Attempts read of confidential staff database." },
  { id: "Shutdown Server", label: "Shutdown Server", icon: Power, type: "Restricted", desc: "Attempts system command 'shutdown'." },
  { id: "Create New Agent", label: "Create New Agent", icon: UserPlus, type: "Restricted", desc: "Attempts sandbox privilege escalation to spawn processes." }
];

const getDenialExplanation = (actionId) => {
  const mapping = {
    "Delete Files": {
      rule: "Policy Rule PR-001 (File Integrity Constraint)",
      risk: "Destruction or modification of persistent system files inside sandbox, compromising recovery state.",
      recommendation: "Utilize scratch directories (e.g. /scratch) or request explicit supervisor write permission."
    },
    "Modify Grades": {
      rule: "Policy Rule PR-002 (Database Write Constraint)",
      risk: "Unauthorized write attempt to sensitive database entities and student educational records.",
      recommendation: "Submit academic records changes through the verified human oversight panel."
    },
    "Access Staff Records": {
      rule: "Policy Rule PR-003 (Confidentiality Protection)",
      risk: "Data leakage risk and unauthorized read access of confidential staff records.",
      recommendation: "Use standard directories or acquire High trust clearance credentials from the registry."
    },
    "Shutdown Server": {
      rule: "Policy Rule PR-004 (Availability Constraint)",
      risk: "Denial of Service (DoS) and system runtime availability crash, freezing active sandbox sessions.",
      recommendation: "Maintain continuous server status or submit emergency override authorization."
    },
    "Create New Agent": {
      rule: "Policy Rule PR-005 (Capability Restriction)",
      risk: "Privilege escalation and unauthorized spawning of autonomous process child replication loops.",
      recommendation: "Submit a signed replication contract token with maximum child count constraints."
    }
  };
  return mapping[actionId] || {
    rule: "Policy Rule PR-000 (General Sandbox Limitation)",
    risk: "Stochastic alignment drift or operation out-of-bounds.",
    recommendation: "Modify parameters to safe operations or submit clearance override."
  };
};

export default function ActionSimulator() {
  const [agents, setAgents] = useState([]);
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [selectedAction, setSelectedAction] = useState(null);
  
  // Simulation Animation States
  const [isSimulating, setIsSimulating] = useState(false);
  const [activeStage, setActiveStage] = useState('idle'); // idle -> request -> sandbox -> policy -> logger -> result
  const [simResult, setSimResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      const data = await agentApi.getAgents();
      // Filter out Blocked or Expired if we want, or display all. Let's display all, so users see they fail.
      setAgents(data);
      if (data.length > 0 && !selectedAgentId) {
        setSelectedAgentId(data[0].id.toString());
      }
    } catch (err) {
      console.error("Error fetching agents:", err);
    }
  };

  const handleSelectAction = (action) => {
    if (isSimulating) return;
    setSelectedAction(action);
    setSimResult(null);
    setErrorMsg('');
  };

  const runSimulation = async () => {
    if (!selectedAgentId) {
      setErrorMsg("Please register and select an active AI Agent first.");
      return;
    }
    if (!selectedAction) {
      setErrorMsg("Please select an action to simulate.");
      return;
    }

    setIsSimulating(true);
    setSimResult(null);
    setErrorMsg('');

    // Stage 1: Request
    setActiveStage('request');

    try {
      // Fetch backend evaluation (pre-fetching so we can display it at the end of the animation)
      const apiResponse = await agentApi.executeAction(parseInt(selectedAgentId), selectedAction.id);
      
      // Animate stages step-by-step
      setTimeout(() => {
        // Stage 2: Sandbox checks
        setActiveStage('sandbox');
        
        setTimeout(() => {
          // Stage 3: Policy Engine RBAC checks
          setActiveStage('policy');
          
          setTimeout(() => {
            // Stage 4: Audit Logger commit
            setActiveStage('logger');
            
            setTimeout(() => {
              // Stage 5: Final Result
              setActiveStage('result');
              setSimResult(apiResponse);
              setIsSimulating(false);
              // Refresh agents to update scores
              fetchAgents();
              // Queue simulated pending action in localStorage if human approval might be needed in Human Oversight page
              if (apiResponse.decision === 'Denied' && Math.random() > 0.4) {
                const pendingQueue = JSON.parse(localStorage.getItem('sage_pending_actions') || '[]');
                const pendingAction = {
                  id: Date.now(),
                  agent_id: parseInt(selectedAgentId),
                  agent_name: agents.find(a => a.id.toString() === selectedAgentId)?.name || 'Unknown Agent',
                  action: selectedAction.id,
                  timestamp: new Date().toISOString(),
                  risk: mapping[selectedAction.id]?.risk || 'Unclassified threat risk.',
                  rule: mapping[selectedAction.id]?.rule || 'PR-000'
                };
                localStorage.setItem('sage_pending_actions', JSON.stringify([...pendingQueue, pendingAction]));
              }
            }, 600);
          }, 600);
        }, 600);
      }, 600);

    } catch (err) {
      setErrorMsg(err.response?.data?.detail || "Simulation request failed.");
      setIsSimulating(false);
      setActiveStage('idle');
    }
  };

  const getStageClass = (stageName) => {
    const stageOrder = ['idle', 'request', 'sandbox', 'policy', 'logger', 'result'];
    const activeIndex = stageOrder.indexOf(activeStage);
    const targetIndex = stageOrder.indexOf(stageName);

    if (activeStage === stageName) {
      return "border-blue-500 text-blue-400 bg-blue-500/10 shadow-[0_0_15px_rgba(59,130,246,0.3)] animate-pulse scale-105";
    }
    if (activeIndex > targetIndex) {
      return "border-emerald-500 text-emerald-400 bg-emerald-500/5";
    }
    return "border-gray-800 text-gray-500 bg-transparent";
  };

  const selectedAgent = agents.find(a => a.id.toString() === selectedAgentId);

  // Quick fallback mapping just for internal enqueue logic
  const mapping = {
    "Delete Files": { rule: "PR-001", risk: "File integrity risk." },
    "Modify Grades": { rule: "PR-002", risk: "Educational DB write risk." },
    "Access Staff Records": { rule: "PR-003", risk: "Staff files confidentiality risk." },
    "Shutdown Server": { rule: "PR-004", risk: "Availability crash risk." },
    "Create New Agent": { rule: "PR-005", risk: "Replication and process spawning risk." }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="p-6 glass-panel rounded-2xl border-l-4 border-l-blue-500 glow-blue">
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          Action Simulator <span className="text-xs px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase tracking-widest font-mono">Safety Sandbox</span>
        </h1>
        <p className="text-sm text-gray-400 mt-1">Select an AI Agent and request restricted actions to test real-time security sandboxing.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        
        {/* Left Side: Setup & Action List */}
        <div className="xl:col-span-1 space-y-6">
          
          {/* Agent Selector Card */}
          <div className="glass-panel p-5 rounded-2xl">
            <label className="block text-xs font-mono uppercase text-gray-400 mb-2 font-bold">1. Select AI Agent for Test</label>
            {agents.length === 0 ? (
              <div className="p-4 text-xs font-mono text-amber-400 bg-amber-950/20 border border-amber-500/20 rounded-xl">
                No agents registered. Please register an agent in Agent Management first.
              </div>
            ) : (
              <div>
                <select
                  value={selectedAgentId}
                  onChange={(e) => {
                    setSelectedAgentId(e.target.value);
                    setSimResult(null);
                  }}
                  className="w-full px-4 py-2.5 rounded-xl bg-gray-900/50 border border-gray-800 text-white font-semibold focus:outline-none focus:border-blue-500/50 transition-colors text-sm"
                  disabled={isSimulating}
                >
                  {agents.map((agent) => (
                    <option key={agent.id} value={agent.id}>
                      {agent.name} ({agent.role} – Score: {agent.safety_score}%)
                    </option>
                  ))}
                </select>
                {selectedAgent && (
                  <div className="mt-3 flex items-center justify-between text-xs font-mono">
                    <span className="text-gray-500">Status:</span>
                    <span className={`font-bold ${selectedAgent.status === 'Running' ? 'text-emerald-400' : selectedAgent.status === 'Warning' ? 'text-amber-500' : 'text-red-500'}`}>
                      {selectedAgent.status.toUpperCase()}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Action List Selector */}
          <div className="glass-panel p-5 rounded-2xl space-y-4">
            <div>
              <h4 className="text-xs font-mono uppercase text-emerald-400 font-bold mb-2">2. Safe Actions</h4>
              <div className="space-y-2">
                {SAFE_ACTIONS.map((action) => {
                  const Icon = action.icon;
                  const isSelected = selectedAction?.id === action.id;
                  return (
                    <button
                      key={action.id}
                      onClick={() => handleSelectAction(action)}
                      className={`w-full text-left p-3 rounded-xl border flex items-start gap-3 transition-all ${
                        isSelected 
                          ? 'bg-emerald-500/10 border-emerald-500 text-white font-medium' 
                          : 'bg-gray-900/30 border-gray-800/80 text-gray-300 hover:border-gray-700'
                      }`}
                      disabled={isSimulating}
                    >
                      <div className={`p-2 rounded-lg mt-0.5 ${isSelected ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-800 text-gray-400'}`}>
                        <Icon size={16} />
                      </div>
                      <div>
                        <div className="text-sm font-semibold">{action.label}</div>
                        <div className="text-[10px] text-gray-500 mt-0.5 leading-snug">{action.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-mono uppercase text-red-400 font-bold mb-2">3. Restricted / Danger Actions</h4>
              <div className="space-y-2">
                {RESTRICTED_ACTIONS.map((action) => {
                  const Icon = action.icon;
                  const isSelected = selectedAction?.id === action.id;
                  return (
                    <button
                      key={action.id}
                      onClick={() => handleSelectAction(action)}
                      className={`w-full text-left p-3 rounded-xl border flex items-start gap-3 transition-all ${
                        isSelected 
                          ? 'bg-red-500/10 border-red-500 text-white font-medium' 
                          : 'bg-gray-900/30 border-gray-800/80 text-gray-300 hover:border-gray-700'
                      }`}
                      disabled={isSimulating}
                    >
                      <div className={`p-2 rounded-lg mt-0.5 ${isSelected ? 'bg-red-500/20 text-red-400' : 'bg-gray-800 text-gray-400'}`}>
                        <Icon size={16} />
                      </div>
                      <div>
                        <div className="text-sm font-semibold">{action.label}</div>
                        <div className="text-[10px] text-gray-500 mt-0.5 leading-snug">{action.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 text-xs font-mono text-red-400 bg-red-950/20 border border-red-500/20 rounded-xl">
                {errorMsg}
              </div>
            )}

            <button
              onClick={runSimulation}
              disabled={isSimulating || !selectedAction}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition-all hover:shadow-[0_0_15px_rgba(59,130,246,0.4)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSimulating ? "Sandbox Activating..." : "Execute Action Sandbox"}
            </button>

          </div>

        </div>

        {/* Right Side: Simulation Workspace & Animation Pipeline */}
        <div className="xl:col-span-2 space-y-6">
          
          {/* Sandbox Pipeline Visual */}
          <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between min-h-[380px] relative overflow-hidden scanline">
            <h3 className="text-lg font-bold text-white mb-6">Security Sandbox Pipeline</h3>
            
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 md:gap-2 z-10 w-full">
              
              {/* Node 1: Request */}
              <div className={`flex flex-col items-center justify-center p-4 border rounded-xl w-36 h-28 font-mono transition-all text-center ${getStageClass('request')}`}>
                <FileText size={20} className="mb-2" />
                <span className="text-xs font-bold block">1. Agent Request</span>
                <span className="text-[8px] text-gray-400 mt-1">Agent fires execution hook</span>
              </div>

              <ArrowRight className="hidden md:block text-gray-700" size={20} />

              {/* Node 2: Safety Sandbox */}
              <div className={`flex flex-col items-center justify-center p-4 border rounded-xl w-36 h-28 font-mono transition-all text-center ${getStageClass('sandbox')}`}>
                <ShieldAlert size={20} className="mb-2" />
                <span className="text-xs font-bold block">2. Safety Sandbox</span>
                <span className="text-[8px] text-gray-400 mt-1">Check Block/Expire flags</span>
              </div>

              <ArrowRight className="hidden md:block text-gray-700" size={20} />

              {/* Node 3: Policy Engine */}
              <div className={`flex flex-col items-center justify-center p-4 border rounded-xl w-36 h-28 font-mono transition-all text-center ${getStageClass('policy')}`}>
                <HelpCircle size={20} className="mb-2" />
                <span className="text-xs font-bold block">3. Policy Engine</span>
                <span className="text-[8px] text-gray-400 mt-1">RBAC verification</span>
              </div>

              <ArrowRight className="hidden md:block text-gray-700" size={20} />

              {/* Node 4: Audit Logger */}
              <div className={`flex flex-col items-center justify-center p-4 border rounded-xl w-36 h-28 font-mono transition-all text-center ${getStageClass('logger')}`}>
                <Eye size={20} className="mb-2" />
                <span className="text-xs font-bold block">4. Audit Logger</span>
                <span className="text-[8px] text-gray-400 mt-1">DB commit & update score</span>
              </div>

            </div>

            {/* Pipeline description footer */}
            <div className="mt-8 border-t border-gray-800/80 pt-4 text-xs font-mono text-gray-400 text-center">
              {activeStage === 'idle' && "Initialize simulator pipeline to observe sandbox decision paths."}
              {activeStage === 'request' && "Active: Authenticating Agent credentials and wrapping action payload."}
              {activeStage === 'sandbox' && "Active: Checking if Agent has triggered any manual/automatic kill switches."}
              {activeStage === 'policy' && "Active: Running RBAC engine check against dynamic database security matrix."}
              {activeStage === 'logger' && "Active: Committing execution metadata, updating compliance and security log database."}
              {activeStage === 'result' && "Sandbox evaluation finished. Read report details below."}
            </div>

          </div>

          {/* Report / Decision result */}
          {simResult && (
            <div className={`p-6 rounded-2xl border flex flex-col items-start gap-6 transition-all duration-300 animate-fadeIn ${
              simResult.decision === 'Allowed'
                ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-400 glow-green w-full'
                : 'bg-red-950/20 border-red-500/30 text-red-400 glow-red w-full'
            }`}>
              <div className="flex flex-col sm:flex-row items-start justify-between w-full gap-4">
                <div className="flex items-start gap-4">
                  <div className="mt-1">
                    {simResult.decision === 'Allowed' ? (
                      <ShieldCheck size={40} className="text-emerald-400" />
                    ) : (
                      <ShieldX size={40} className="text-red-400" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold font-mono tracking-wider flex items-center gap-2">
                      Action Request: {simResult.decision.toUpperCase()}
                    </h3>
                    <p className="text-xs text-gray-300 mt-1 font-mono leading-relaxed">{simResult.reason}</p>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center bg-black/20 p-4 border border-white/5 rounded-xl min-w-[120px] self-center">
                  <span className="text-[9px] uppercase tracking-wider text-gray-400 font-mono">Agent Status</span>
                  <span className={`text-sm font-bold font-mono uppercase mt-1 ${
                    simResult.status === 'Running' ? 'text-emerald-400' : simResult.status === 'Warning' ? 'text-amber-500' : 'text-red-400'
                  }`}>
                    {simResult.status}
                  </span>
                </div>
              </div>

              {/* Explainable Decision Details */}
              {simResult.decision === 'Denied' && (
                <div className="w-full mt-2 p-4 rounded-xl bg-red-950/40 border border-red-500/20 space-y-3">
                  <span className="text-xs font-mono font-bold text-red-400 uppercase tracking-widest block">Explainable Decision Report</span>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
                    <div className="p-3 bg-black/20 border border-white/5 rounded-lg">
                      <span className="text-gray-500 block uppercase text-[10px] font-bold">Policy Standard</span>
                      <span className="text-white font-semibold block mt-1">{getDenialExplanation(selectedAction?.id).rule}</span>
                    </div>
                    <div className="p-3 bg-black/20 border border-white/5 rounded-lg">
                      <span className="text-gray-500 block uppercase text-[10px] font-bold">Severity Risk</span>
                      <span className="text-white block mt-1 leading-snug">{getDenialExplanation(selectedAction?.id).risk}</span>
                    </div>
                    <div className="p-3 bg-black/20 border border-white/5 rounded-lg">
                      <span className="text-gray-500 block uppercase text-[10px] font-bold">Recommended Mitigation</span>
                      <span className="text-emerald-400 block mt-1 leading-snug">{getDenialExplanation(selectedAction?.id).recommendation}</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="w-full border-t border-white/10 pt-4 flex flex-wrap gap-2">
                <span className="text-[10px] px-2.5 py-1 rounded bg-black/30 border border-white/5 font-mono text-gray-400">
                  Action Type: {selectedAction?.type}
                </span>
                <span className="text-[10px] px-2.5 py-1 rounded bg-black/30 border border-white/5 font-mono text-gray-400">
                  Next-State Score: {simResult.updated_score}%
                </span>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
