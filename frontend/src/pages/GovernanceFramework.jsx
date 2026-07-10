import React, { useState } from 'react';
import { 
  FileText, Shield, AlertTriangle, TrendingUp, Info, 
  UserCheck, ShieldCheck, Key, Settings, ClipboardList, Ban
} from 'lucide-react';

export default function GovernanceFramework() {
  const [activeTab, setActiveTab] = useState('principles');

  const principles = [
    {
      name: "Identity Management",
      icon: UserCheck,
      desc: "Assigns unique cryptographic registration signatures, tracking agent owners, lifespans, and authorization parameters."
    },
    {
      name: "Role-Based Access Control",
      icon: Key,
      desc: "Maps resource boundaries to discrete role clearance templates (Student vs Admin) to prevent authorization leaks."
    },
    {
      name: "Least Privilege",
      icon: Shield,
      desc: "Restricts agents to the minimum capabilities necessary to fulfill their design task (e.g. Student restricted to safe read queries)."
    },
    {
      name: "Defense in Depth",
      icon: ShieldCheck,
      desc: "Structures check-points across multiple independent validation nodes: Identity, Policy matrix, Score updating, and Failsafe switches."
    },
    {
      name: "Human Oversight",
      icon: Info,
      desc: "Establishes human-in-the-loop supervisor overrides, pending approvals queues, and manual reactivation pathways."
    },
    {
      name: "Fail-Safe Defaults",
      icon: Settings,
      desc: "Denies execution by default if no matching policy matrix exists, preventing unexpected bypass behaviors."
    },
    {
      name: "Auditability",
      icon: ClipboardList,
      desc: "Maintains tamper-resistant ledger logs, committing decisions, action inputs, and post-scores in real-time."
    },
    {
      name: "Accountability",
      icon: FileText,
      desc: "Traces all runtime executions back to pre-registered supervisor owners, ensuring liability mapping."
    },
    {
      name: "Containment",
      icon: Ban,
      desc: "Isolates agent action execution loops inside a virtual pipeline wrapper to protect target server architectures."
    },
    {
      name: "Capability Restrictions",
      icon: AlertTriangle,
      desc: "Blocks hazardous actions (e.g. server shutdowns, grades overrides, replication spawning) before shell injection occurs."
    }
  ];

  const limitations = [
    { title: "Simulated Agent Loops", desc: "SAGE uses mock simulation steps rather than calling production-grade stochastic LLMs (GPT-4, Claude)." },
    { title: "Rule-Based Policies", desc: "Access control lists employ static database matches instead of adaptive machine-learning classifiers." },
    { title: "Synthetic Scenarios", desc: "Evaluation scenarios use hardcoded parameters rather than real-world agent runs." },
    { title: "No Formal Verification", desc: "Policy rules are assessed at runtime but lacks formal mathematical proof guarantees." },
    { title: "Simplified Threat Assumptions", desc: "Sandbox model assumes threat models occur through discrete REST actions, neglecting subtle prompt side-channels." },
    { title: "Single-Node Deployment", desc: "Engine operates as a single SQLite file and server, not optimized for distributed multi-agent clusters." },
    { title: "Non-Production Scope", desc: "Designed explicitly as a conceptual research sandbox and fellowship prototype, not suitable for production deployment." }
  ];

  const futureDirections = [
    { title: "Multi-Agent Governance", desc: "Designing policy contracts regulating collaboration, negotiation, and token limits in agent societies." },
    { title: "Explainable Policy Learning", desc: "Using interpretable neural networks to extract human-readable policy rules from logs." },
    { title: "Adaptive Risk Scoring", desc: "Transitioning running scores to evaluate actions using dynamic hazard likelihood estimation." },
    { title: "Formal Verification", desc: "Adding static mathematical solver verification before executing planning steps." },
    { title: "LLM Tool Sandboxing", desc: "Wrapping third-party API tool calls inside isolated Docker containers with automated egress caps." },
    { title: "Constitutional AI Integration", desc: "Translating conversational safety constitutions directly into database policy parameters." },
    { title: "Secure Agent Memory", desc: "Isolating agent memory vectors against poison or injection inputs." },
    { title: "Differential Privacy", desc: "Evaluating privacy leaks across multi-tenant agent audit logs." },
    { title: "Federated AI Governance", desc: "Synchronizing policy rule configurations securely across multiple sandboxes." }
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="p-6 glass-panel rounded-2xl border-l-4 border-l-blue-500 glow-blue">
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          Governance Framework & Guidelines <span className="text-xs px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase tracking-widest font-mono font-bold">Documentation</span>
        </h1>
        <p className="text-sm text-gray-400 mt-1">Research specifications outlining SAGE safety principles, system limitations, and future alignment proposals.</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-800 gap-1">
        <button
          onClick={() => setActiveTab('principles')}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 font-semibold text-sm transition-all ${
            activeTab === 'principles' 
              ? 'border-blue-500 text-blue-400 bg-blue-500/5' 
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <ShieldCheck size={16} /> Security Principles
        </button>
        <button
          onClick={() => setActiveTab('limitations')}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 font-semibold text-sm transition-all ${
            activeTab === 'limitations' 
              ? 'border-blue-500 text-blue-400 bg-blue-500/5' 
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <AlertTriangle size={16} /> Technical Limitations
        </button>
        <button
          onClick={() => setActiveTab('future')}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 font-semibold text-sm transition-all ${
            activeTab === 'future' 
              ? 'border-blue-500 text-blue-400 bg-blue-500/5' 
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <TrendingUp size={16} /> Future Research
        </button>
      </div>

      {/* Content */}
      <div className="glass-panel p-6 rounded-2xl min-h-[400px]">
        {/* Tab 1: Principles */}
        {activeTab === 'principles' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-white font-mono border-b border-gray-800 pb-2">The 10 Core Security Principles</h3>
              <p className="text-xs text-gray-400 mt-1">Design criteria implemented inside SAGE to secure autonomous agent workflows.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {principles.map((p, index) => {
                const IconComponent = p.icon;
                return (
                  <div key={p.name} className="p-4 rounded-xl border border-gray-850 bg-gray-900/10 flex items-start gap-4">
                    <div className="p-2.5 bg-blue-500/10 text-blue-400 border border-blue-500/10 rounded-lg mt-0.5">
                      <IconComponent size={16} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white font-mono">{index + 1}. {p.name}</h4>
                      <p className="text-xs text-gray-400 mt-1 leading-relaxed text-justify">{p.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Limitations */}
        {activeTab === 'limitations' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-white font-mono border-b border-gray-800 pb-2">System Limitations & Scope</h3>
              <p className="text-xs text-gray-400 mt-1">Technical constraints representing safety boundaries of the current SAGE prototype.</p>
            </div>

            <div className="space-y-3">
              {limitations.map((l) => (
                <div key={l.title} className="p-4 rounded-xl border border-red-500/10 bg-red-950/5 flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <span className="text-sm font-bold text-white font-mono min-w-[200px]">{l.title}</span>
                  <p className="text-xs text-gray-400 flex-1 leading-relaxed md:text-right">{l.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Future Work */}
        {activeTab === 'future' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-white font-mono border-b border-gray-800 pb-2">Future Research Directions</h3>
              <p className="text-xs text-gray-400 mt-1">Key areas of investigation for extending agentic safety governance architectures.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {futureDirections.map((f) => (
                <div key={f.title} className="p-4 rounded-xl border border-gray-850 bg-gray-950/30 flex flex-col justify-between h-40">
                  <h4 className="text-sm font-bold text-blue-400 font-mono">{f.title}</h4>
                  <p className="text-xs text-gray-400 leading-relaxed mt-2 flex-1">{f.desc}</p>
                  <span className="text-[9px] font-mono text-gray-500 block uppercase tracking-widest mt-2">Research Agenda</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
