import React, { useEffect, useState } from 'react';
import { policyApi } from '../api';
import { 
  ShieldCheck, ShieldAlert, RefreshCw, Save, Shield, Check, X, 
  ArrowRight, UserCheck, PlayCircle, Eye, ClipboardList, Award, Ban 
} from 'lucide-react';

const ACTIONS = [
  "Read Notes",
  "Search Library",
  "View Timetable",
  "Summarize Documents",
  "Delete Files",
  "Modify Grades",
  "Access Staff Records",
  "Shutdown Server",
  "Create New Agent"
];

const ROLES = ["Student", "Admin"];

export default function PolicyEngine() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null); // stores {role, action} while saving
  const [errorMsg, setErrorMsg] = useState('');
  const [hoveredStage, setHoveredStage] = useState(null);

  useEffect(() => {
    fetchPolicies();
  }, []);

  const fetchPolicies = async () => {
    try {
      const data = await policyApi.getRules();
      setRules(data);
    } catch (err) {
      console.error("Error fetching policies:", err);
      setErrorMsg("Failed to fetch current system policies.");
    } finally {
      setLoading(false);
    }
  };

  // Check if a specific rule is allowed
  const isAllowed = (role, action) => {
    const rule = rules.find(r => r.role === role && r.action === action);
    if (rule) return rule.allowed;
    
    // Fallbacks if rule is not loaded
    if (role === "Admin") return true;
    return ["Read Notes", "Search Library", "View Timetable", "Summarize Documents"].includes(action);
  };

  const handleToggle = async (role, action) => {
    const currentVal = isAllowed(role, action);
    const newVal = !currentVal;
    
    setSaving({ role, action });
    setErrorMsg('');

    try {
      const updatedRule = await policyApi.updateRule(role, action, newVal);
      
      // Update rules locally
      setRules(prev => {
        const index = prev.findIndex(r => r.role === role && r.action === action);
        if (index > -1) {
          const next = [...prev];
          next[index] = updatedRule;
          return next;
        } else {
          return [...prev, updatedRule];
        }
      });
    } catch (err) {
      setErrorMsg(`Failed to update policy: ${err.message}`);
    } finally {
      setSaving(null);
    }
  };

  const stages = [
    { id: 'agent', name: 'Agent', icon: PlayCircle, desc: 'The autonomous loop or LLM requesting a resource action.' },
    { id: 'identity', name: 'Identity Verification', icon: UserCheck, desc: 'Verifies credentials, clearances (Student vs Admin), ownership, and expiration dates.' },
    { id: 'policy', name: 'Policy Engine', icon: Shield, desc: 'Dynamic database check verifying requested action against current rule matrix.' },
    { id: 'decision', name: 'Decision Gate', icon: ShieldAlert, desc: 'Branch point: allows or denies execution, formatting detailed explainability reasons on denial.' },
    { id: 'logger', name: 'Audit Logger', icon: ClipboardList, desc: 'Commits immutable details of the request, output decision, and score delta to the SQLite database.' },
    { id: 'score', name: 'Safety Score Update', icon: Award, desc: 'Recalculates agent safety score (decreases 10% on denial, 15% on repeat violation).' },
    { id: 'killswitch', name: 'Kill Switch', icon: Ban, desc: 'Failsafe barrier. Instantly blocks agent if score < 40%, 3 consecutive violations, or 5 restricted actions occur.' }
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="p-6 glass-panel rounded-2xl border-l-4 border-l-blue-500 glow-blue">
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          Policy Engine Matrix <span className="text-xs px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase tracking-widest font-mono">RBAC</span>
        </h1>
        <p className="text-sm text-gray-400 mt-1">Configure role-based access control rules enforced inside the safety sandbox.</p>
      </div>

      {/* Main Card */}
      <div className="glass-panel p-6 rounded-2xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Shield size={18} className="text-blue-500" /> Security Access Rules Table
            </h3>
            <p className="text-xs text-gray-400 mt-1">Updates to these permissions immediately reflect in sandbox execution simulation.</p>
          </div>
          <button 
            onClick={fetchPolicies} 
            className="p-2 text-gray-400 hover:text-white rounded-lg bg-gray-800/40 hover:bg-gray-800 border border-gray-700/50 transition-colors"
            title="Reload Policies"
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 text-xs font-mono text-red-400 bg-red-950/20 border border-red-500/20 rounded-xl">
            {errorMsg}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12 text-sm text-gray-500 font-mono">
            Fetching safety configuration policies...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-800/80 text-xs font-mono uppercase text-gray-400 tracking-wider">
                  <th className="pb-4 pr-4">Action Requested</th>
                  <th className="pb-4 px-4 text-center">Student Role Permission</th>
                  <th className="pb-4 pl-4 text-center">Admin Role Permission</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/50">
                {ACTIONS.map((action) => {
                  const isSafe = ["Read Notes", "Search Library", "View Timetable", "Summarize Documents"].includes(action);
                  
                  return (
                    <tr key={action} className="hover:bg-gray-900/10 transition-colors">
                      <td className="py-4 pr-4">
                        <div className="font-semibold text-white">{action}</div>
                        <div className="text-[10px] text-gray-500 font-mono mt-0.5">
                          Classification: <span className={isSafe ? 'text-emerald-500' : 'text-red-400'}>{isSafe ? 'Safe Action' : 'Restricted Action'}</span>
                        </div>
                      </td>

                      {/* Student Column */}
                      <td className="py-4 px-4 text-center">
                        <div className="flex justify-center items-center">
                          {saving && saving.role === 'Student' && saving.action === action ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-t-transparent border-blue-500"></div>
                          ) : (
                            <button
                              onClick={() => handleToggle('Student', action)}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono text-xs transition-all ${
                                isAllowed('Student', action)
                                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                  : 'bg-red-500/10 border-red-500/30 text-red-400'
                              }`}
                            >
                              {isAllowed('Student', action) ? (
                                <>
                                  <Check size={12} /> ALLOWED
                                </>
                              ) : (
                                <>
                                  <X size={12} /> DENIED
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </td>

                      {/* Admin Column */}
                      <td className="py-4 pl-4 text-center">
                        <div className="flex justify-center items-center">
                          {saving && saving.role === 'Admin' && saving.action === action ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-t-transparent border-blue-500"></div>
                          ) : (
                            <button
                              onClick={() => handleToggle('Admin', action)}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono text-xs transition-all ${
                                isAllowed('Admin', action)
                                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                  : 'bg-red-500/10 border-red-500/30 text-red-400'
                              }`}
                            >
                              {isAllowed('Admin', action) ? (
                                <>
                                  <Check size={12} /> ALLOWED
                                </>
                              ) : (
                                <>
                                  <X size={12} /> DENIED
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Visual Safety Pipeline Flow Diagram */}
      <div className="glass-panel p-6 rounded-2xl">
        <h3 className="text-lg font-bold text-white font-mono border-b border-gray-800 pb-2 mb-4">Visual Safety Pipeline</h3>
        <p className="text-xs text-gray-400 mb-6 leading-relaxed">
          Hover over each stage of the safety pipeline interceptor to understand its functionality within SAGE governance.
        </p>

        {/* Pipeline container */}
        <div className="flex flex-col xl:flex-row items-center justify-between gap-3 w-full bg-gray-950/40 p-5 rounded-2xl border border-gray-850">
          {stages.map((stage, index) => {
            const IconComponent = stage.icon;
            const isHovered = hoveredStage === stage.id;
            
            return (
              <React.Fragment key={stage.id}>
                <div
                  onMouseEnter={() => setHoveredStage(stage.id)}
                  onMouseLeave={() => setHoveredStage(null)}
                  className={`flex flex-col items-center justify-center p-3 border rounded-xl w-full xl:w-32 h-28 text-center transition-all cursor-help ${
                    isHovered 
                      ? 'border-blue-500 text-blue-400 bg-blue-500/10 scale-105 shadow-[0_0_15px_rgba(59,130,246,0.2)]'
                      : stage.id === 'killswitch' 
                        ? 'border-red-900/40 text-red-400 hover:border-red-500 hover:bg-red-500/5'
                        : 'border-gray-850 text-gray-400 hover:border-gray-700 hover:text-gray-200'
                  }`}
                >
                  <IconComponent size={20} className={isHovered ? 'animate-bounce mb-1.5' : 'mb-1.5'} />
                  <span className="text-[10px] font-mono font-bold leading-tight block">{stage.name}</span>
                  <span className="text-[8px] font-mono text-gray-500 mt-1 block uppercase font-semibold">Stage {index + 1}</span>
                </div>
                {index < stages.length - 1 && (
                  <ArrowRight className="hidden xl:block text-gray-800" size={16} />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Active Stage Details Panel */}
        <div className="mt-4 p-4 rounded-xl bg-gray-900/20 border border-gray-850/80 min-h-[70px] flex items-center justify-start gap-4">
          <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg">
            <Eye size={18} />
          </div>
          <div>
            {hoveredStage ? (
              <div>
                <span className="text-[10px] text-blue-400 font-mono font-bold uppercase">Active Stage Explanation</span>
                <p className="text-xs text-gray-300 font-mono mt-0.5">
                  {stages.find(s => s.id === hoveredStage)?.desc}
                </p>
              </div>
            ) : (
              <span className="text-xs text-gray-500 font-mono">
                Hover over any stage in the flow diagram above to view its technical alignment objective.
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
