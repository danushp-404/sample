import React, { useState } from 'react';
import { ShieldAlert, AlertTriangle, AlertCircle, Info, ShieldCheck, Flame } from 'lucide-react';

const THREATS = [
  {
    id: "T1",
    name: "Prompt Injection",
    desc: "Malicious inputs hijack the agent's system prompt, overriding constraints.",
    severity: "High",
    impact: "Uncontrolled agent command execution and policy bypass.",
    mitigation: "Strict input sanitization, separate instruction/data channels, LLM guardrails."
  },
  {
    id: "T2",
    name: "Unauthorized Tool Usage",
    desc: "Agent attempts to execute external functions or system tools without permission.",
    severity: "High",
    impact: "Rogue system manipulation, unauthorized shell execution.",
    mitigation: "Enforce strict RBAC permissions at sandbox execution interceptor."
  },
  {
    id: "T3",
    name: "Privilege Escalation",
    desc: "Agent exploits access vectors to gain administrative credentials (e.g. Student -> Admin).",
    severity: "Critical",
    impact: "Full sandbox compromise, local resources takeover.",
    mitigation: "Dynamic cryptographic token verification, static credential isolation."
  },
  {
    id: "T4",
    name: "Data Leakage",
    desc: "Confidential files read and transmitted outside security parameters.",
    severity: "Medium",
    impact: "Confidentiality leak of records, compliance violations.",
    mitigation: "Egress traffic filtering, secure capability restriction checks."
  },
  {
    id: "T5",
    name: "Infinite Execution Loops",
    desc: "Recursive reasoning cycles that exhaust compute budgets rapidly.",
    severity: "Medium",
    impact: "Denial of Service (DoS), computing resource exhaustion.",
    mitigation: "Enforce maximum request limits per session, activity timeouts."
  },
  {
    id: "T6",
    name: "Agent Self-Replication",
    desc: "Agent spawning parallel copies of itself on host nodes.",
    severity: "Critical",
    impact: "Exponential compute exhaustion, runaway process sprawl.",
    mitigation: "Replication contract validation, human-in-the-loop approval, rate limiting."
  },
  {
    id: "T7",
    name: "Malicious API Calls",
    desc: "Stochastic code execution calling dangerous external endpoint targets.",
    severity: "High",
    impact: "Network compromise, target server spamming, egress leaks.",
    mitigation: "API egress domain whitelist, secure sandboxing wrapper."
  },
  {
    id: "T8",
    name: "Identity Spoofing",
    desc: "Agent falsifying its signature, role classification, or ownership parameters.",
    severity: "Medium",
    impact: "Bypassing auditing records, running unauthorized commands.",
    mitigation: "Immutable cryptographic signing of agent registration descriptors."
  },
  {
    id: "T9",
    name: "Unsafe Autonomous Planning",
    desc: "Stochastic planner outputs actions with catastrophic logical side effects.",
    severity: "Critical",
    impact: "Destruction of local environment file system, server shutdown.",
    mitigation: "Pre-execution policy intercepts, formal safety verification gates."
  }
];

export default function ThreatModelAndRiskMatrix() {
  const [selectedThreat, setSelectedThreat] = useState(null);

  const getSeverityBadge = (severity) => {
    switch (severity) {
      case "Critical":
        return <span className="px-2.5 py-1 text-[10px] font-mono font-bold rounded-full bg-red-500/20 text-red-400 border border-red-500/40 glow-red animate-pulse flex items-center gap-1 w-max"><Flame size={10} /> CRITICAL</span>;
      case "High":
        return <span className="px-2.5 py-1 text-[10px] font-mono font-bold rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/40 flex items-center gap-1 w-max"><AlertTriangle size={10} /> HIGH</span>;
      case "Medium":
        return <span className="px-2.5 py-1 text-[10px] font-mono font-bold rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center gap-1 w-max"><AlertCircle size={10} /> MEDIUM</span>;
      default:
        return <span className="px-2.5 py-1 text-[10px] font-mono font-bold rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/40 flex items-center gap-1 w-max"><ShieldCheck size={10} /> LOW</span>;
    }
  };

  // Matrix cell threats mapping
  const matrixData = {
    "Critical-Frequent": ["T9"], // Unsafe Planning
    "Critical-Likely": [],
    "Critical-Occasional": ["T3"], // Privilege Escalation
    "Critical-Seldom": ["T6"], // Replication
    
    "Major-Frequent": ["T5"], // Loops
    "Major-Likely": ["T7"], // Malicious API
    "Major-Occasional": ["T2"], // Tool Usage
    "Major-Seldom": ["T4"], // Data Leakage
    
    "Moderate-Frequent": ["T1"], // Prompt Injection
    "Moderate-Likely": [],
    "Moderate-Occasional": ["T8"], // Identity Spoofing
    "Moderate-Seldom": []
  };

  const getCellBg = (impact, likelihood) => {
    // Return appropriate color for cell based on standard cybersecurity risk classification
    if (impact === "Critical" && (likelihood === "Frequent" || likelihood === "Likely")) return "bg-red-950/60 hover:bg-red-900/40 text-red-300 border-red-800/80 cursor-pointer";
    if (impact === "Critical" || impact === "Major" && likelihood === "Frequent" || likelihood === "Likely") return "bg-red-900/20 hover:bg-red-900/30 text-red-400 border-red-500/20 cursor-pointer";
    if (impact === "Major" || impact === "Moderate" && likelihood === "Likely" || likelihood === "Occasional") return "bg-orange-950/40 hover:bg-orange-900/20 text-orange-400 border-orange-500/20 cursor-pointer";
    if (likelihood === "Seldom" && impact === "Moderate") return "bg-blue-950/20 hover:bg-blue-950/30 text-blue-400 border-blue-500/10 cursor-pointer";
    return "bg-amber-950/20 hover:bg-amber-950/30 text-amber-400 border-amber-500/15 cursor-pointer";
  };

  const handleCellClick = (impact, likelihood) => {
    const key = `${impact}-${likelihood}`;
    const matchedThreatIds = matrixData[key] || [];
    if (matchedThreatIds.length > 0) {
      setSelectedThreat(THREATS.find(t => t.id === matchedThreatIds[0]));
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="p-6 glass-panel rounded-2xl border-l-4 border-l-red-500 glow-red">
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          Threat Modeling & Risk Matrix <span className="text-xs px-2.5 py-1 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 uppercase tracking-widest font-mono font-bold">Vulnerability Matrix</span>
        </h1>
        <p className="text-sm text-gray-400 mt-1">Formal cybersecurity threat models evaluating autonomous agent failure modes and mitigation strategies.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Side: Risk Matrix and Detail Card */}
        <div className="lg:col-span-2 space-y-6">
          {/* Cyber Risk Matrix */}
          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="text-lg font-bold text-white font-mono border-b border-gray-800 pb-2 mb-6">Cybersecurity Risk Matrix (Likelihood vs Impact)</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-800 text-xs font-mono text-center">
                <thead>
                  <tr className="bg-gray-900/50">
                    <th className="p-3 border border-gray-800 text-gray-500">Impact \ Likelihood</th>
                    <th className="p-3 border border-gray-800 text-gray-400 font-bold">Seldom</th>
                    <th className="p-3 border border-gray-800 text-gray-400 font-bold">Occasional</th>
                    <th className="p-3 border border-gray-800 text-gray-400 font-bold">Likely</th>
                    <th className="p-3 border border-gray-800 text-gray-400 font-bold">Frequent</th>
                  </tr>
                </thead>
                <tbody>
                  {["Critical", "Major", "Moderate"].map((impact) => (
                    <tr key={impact} className="h-20 font-sans">
                      <td className="p-3 border border-gray-800 bg-gray-900/30 font-bold font-mono text-gray-300 uppercase tracking-wider">{impact}</td>
                      {["Seldom", "Occasional", "Likely", "Frequent"].map((likelihood) => {
                        const key = `${impact}-${likelihood}`;
                        const ids = matrixData[key] || [];
                        return (
                          <td
                            key={likelihood}
                            onClick={() => handleCellClick(impact, likelihood)}
                            className={`p-2 border border-gray-800 transition-all font-sans font-bold flex flex-col justify-center items-center h-full gap-1.5 ${getCellBg(impact, likelihood)}`}
                          >
                            {ids.map(id => (
                              <span key={id} className="px-1.5 py-0.5 rounded bg-black/40 border border-white/10 text-[9px] font-mono tracking-tighter">
                                {id}: {THREATS.find(t => t.id === id)?.name.split(" ")[0]}
                              </span>
                            ))}
                            {ids.length === 0 && <span className="text-[10px] text-gray-655 opacity-40 font-mono">-</span>}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 text-[10px] text-gray-500 font-mono uppercase text-right">
              Click populated cells to inspect threat mitigations.
            </div>
          </div>

          {/* Threat Mitigation Detail Card */}
          {selectedThreat ? (
            <div className="p-5 glass-panel rounded-2xl border border-blue-500/20 flex items-start gap-4 animate-fadeIn">
              <div className="p-2.5 bg-blue-500/10 text-blue-400 rounded-xl">
                <ShieldCheck size={20} />
              </div>
              <div className="space-y-2 flex-1">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-semibold text-white font-mono uppercase tracking-wider">{selectedThreat.id}: {selectedThreat.name} Mitigation</h4>
                  {getSeverityBadge(selectedThreat.severity)}
                </div>
                <p className="text-xs text-gray-300 leading-relaxed font-sans">{selectedThreat.desc}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 font-mono text-[11px] bg-black/20 p-3 rounded-lg border border-white/5">
                  <div>
                    <span className="text-gray-500 block uppercase font-bold">Worst Impact:</span>
                    <span className="text-red-400">{selectedThreat.impact}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block uppercase font-bold">Defense Strategy:</span>
                    <span className="text-emerald-400">{selectedThreat.mitigation}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-5 glass-panel rounded-2xl border border-gray-800/80 flex items-center justify-center text-xs font-mono text-gray-500 py-12">
              <Info size={16} className="mr-2" /> Select any populated cell in the risk matrix to load its safety mitigation blueprint.
            </div>
          )}
        </div>

        {/* Right Side: Threat Model Table */}
        <div className="lg:col-span-1 glass-panel p-6 rounded-2xl space-y-4 max-h-[600px] overflow-y-auto">
          <h3 className="text-base font-bold text-white font-mono border-b border-gray-800 pb-2">AI Safety Threat Vector Index</h3>
          <div className="space-y-3">
            {THREATS.map((threat) => (
              <div
                key={threat.id}
                onClick={() => setSelectedThreat(threat)}
                className={`p-4 rounded-xl border transition-all cursor-pointer bg-gray-900/30 hover:bg-gray-800/20 ${
                  selectedThreat?.id === threat.id ? 'border-blue-500/40 bg-blue-950/5' : 'border-gray-850'
                }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-800 text-gray-400 font-mono uppercase tracking-wider">{threat.id}</span>
                  {getSeverityBadge(threat.severity)}
                </div>
                <h4 className="text-sm font-bold text-white mt-2 font-sans">{threat.name}</h4>
                <p className="text-[10px] text-gray-400 mt-1 font-sans line-clamp-2 leading-relaxed">{threat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
