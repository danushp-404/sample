import React, { useEffect, useState } from 'react';
import { agentApi, logApi } from '../api';
import { 
  Shield, Activity, Ban, Award, 
  AlertOctagon, CheckCircle2, XCircle, 
  TrendingUp, Terminal, BookOpen, Layers, Info
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('research'); // 'research' or 'analytics'
  const [selectedNode, setSelectedNode] = useState(null);

  useEffect(() => {
    fetchDashboardData();
    // Poll every 10 seconds for real-time updates
    const interval = setInterval(fetchDashboardData, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const statsData = await agentApi.getStats();
      setStats(statsData);

      const logsData = await logApi.getLogs({ skip: 0, limit: 5 });
      setRecentLogs(logsData.logs || []);
    } catch (error) {
      console.error("Error fetching dashboard statistics:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center h-screen pl-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // Fallback if API hasn't loaded fully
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

  // Chart data
  const actionData = [
    { name: 'Allowed Actions', count: data.allowed_actions, color: '#10B981' },
    { name: 'Denied Actions', count: data.denied_actions, color: '#EF4444' },
  ];

  const agentStateData = [
    { name: 'Running', value: data.running_agents, color: '#10B981' },
    { name: 'Warning', value: data.warning_agents, color: '#F59E0B' },
    { name: 'Blocked', value: data.blocked_agents, color: '#EF4444' },
  ];

  // Risk Level styles
  const riskStyles = {
    Safe: { text: "text-emerald-400 bg-emerald-950/40 border-emerald-500/30", dot: "bg-emerald-400 shadow-emerald-500/50" },
    Moderate: { text: "text-amber-400 bg-amber-950/40 border-amber-500/30", dot: "bg-amber-400 shadow-amber-500/50" },
    "High Risk": { text: "text-orange-400 bg-orange-950/40 border-orange-500/30", dot: "bg-orange-400 shadow-orange-500/50" },
    Critical: { text: "text-red-400 bg-red-950/40 border-red-500/30", dot: "bg-red-400 shadow-red-500/50" },
  };

  const risk = riskStyles[data.risk_level] || riskStyles.Safe;

  // Interactive Architecture Diagram Nodes Info
  const architectureNodes = {
    user: { title: "User / Operator", desc: "Initiates target requests and goals, setting outer parameters for agent operation." },
    agent: { title: "AI Agent", desc: "Autonomous execution loop selecting actions (safe or restricted) to fulfill goals." },
    identity: { title: "Identity Manager", desc: "Validates credentials, resolves roles (Student, Admin), owner tracking, and session lifespans." },
    policy: { title: "Policy Engine", desc: "Intercepts actions. Evaluates RBAC permissions dynamically from policy database, ensuring safety guarantees." },
    logger: { title: "Audit Logger", desc: "Registers immutable metadata of all decisions, inputs, and evaluations in a persistent SQLite ledger." },
    score: { title: "Safety Score Engine", desc: "Maintains running compliance safety score (0-100%). Deducts 10% on denial, 15% on repeated violations." },
    killswitch: { title: "Kill Switch", desc: "Failsafe automation that immediately BLOCKS the agent if score falls below 40% or 3 consecutive violations occur." },
    sqlite: { title: "SQLite Database", desc: "Underlying storage engine maintaining rules state, registered agents status, and immutable logs." },
    dashboard: { title: "Supervisor Console", desc: "Human oversight UI for active visualization, metrics evaluation, policy override, and reactivation." },
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / System Status */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 p-6 glass-panel rounded-2xl border-l-4 border-l-blue-500 glow-blue">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            SAGE: Secure Agent Governance Environment
            <span className="text-[10px] px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase tracking-widest font-mono font-bold">Research Sandbox</span>
          </h1>
          <p className="text-sm text-gray-400 mt-1">An AI Safety framework evaluating alignment verification, policy-based constraints, and human-in-the-loop oversight.</p>
        </div>
        
        {/* Environment Threat/Risk Level */}
        <div className={`flex items-center gap-2.5 px-4 py-2 rounded-xl border ${risk.text} font-mono text-xs font-bold`}>
          <span className="relative flex h-2 w-2">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${risk.dot}`}></span>
            <span className={`relative inline-flex rounded-full h-2 w-2 ${risk.dot.split(" ")[0]}`}></span>
          </span>
          System Risk: {data.risk_level.toUpperCase()}
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex border-b border-gray-800 gap-1">
        <button
          onClick={() => setActiveTab('research')}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 font-semibold text-sm transition-all ${
            activeTab === 'research' 
              ? 'border-blue-500 text-blue-400 bg-blue-500/5' 
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <BookOpen size={16} /> Research Framework
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 font-semibold text-sm transition-all ${
            activeTab === 'analytics' 
              ? 'border-blue-500 text-blue-400 bg-blue-500/5' 
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <Layers size={16} /> Live Sandbox Analytics
        </button>
      </div>

      {/* TAB 1: RESEARCH FRAMEWORK */}
      {activeTab === 'research' && (
        <div className="space-y-6">
          {/* Research Paper Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 glass-panel p-6 rounded-2xl space-y-4">
              <h2 className="text-lg font-bold text-white font-mono border-b border-gray-800 pb-2">Academic Abstract & Proposal</h2>
              <p className="text-xs text-gray-300 leading-relaxed text-justify">
                <strong>Abstract:</strong> Autonomous agentic deployments (e.g. LLM-driven tool executors) pose critical challenges to cybersecurity and safety alignment. Stochastic behavior in large language models makes pure reinforcement learning or conversational alignment checks insufficient for safety guarantees. We propose the <strong>Secure Agent Governance Environment (SAGE)</strong>, a research sandbox exploring policy-based constraints, immutable execution ledgers, and automated containment failsafes (Kill Switches). By intercepting agent requests before execution, SAGE guarantees role-based boundaries and real-time alignment scoring.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                <div className="p-4 bg-gray-900/30 border border-gray-800/80 rounded-xl">
                  <h4 className="text-xs font-mono font-bold text-blue-400 uppercase">Motivation</h4>
                  <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
                    Preventing rogue behavior in autonomous agents (e.g., privilege escalation, unauthorized self-replication, loops) requires formal verification barriers at the runtime layer.
                  </p>
                </div>
                <div className="p-4 bg-gray-900/30 border border-gray-800/80 rounded-xl">
                  <h4 className="text-xs font-mono font-bold text-blue-400 uppercase">Problem Statement</h4>
                  <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
                    How can autonomous systems safely interact with critical systems (APIs, files, databases) without risking alignment drift or malicious manipulation?
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-mono font-bold text-emerald-400 uppercase">Fellowship Research Question</h4>
                <p className="text-xs text-white bg-emerald-950/20 border border-emerald-500/20 p-3 rounded-xl italic font-serif">
                  "Can policy-based governance mechanisms safely constrain autonomous AI agents while preserving useful task execution?"
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3 bg-gray-950/50 border border-gray-850 rounded-lg">
                  <span className="text-[10px] text-blue-400 font-mono font-bold">1. Objectives</span>
                  <p className="text-[9px] text-gray-400 mt-1">Design deterministic interceptors, track real-time alignment drift, and test supervisor override pipelines.</p>
                </div>
                <div className="p-3 bg-gray-950/50 border border-gray-850 rounded-lg">
                  <span className="text-[10px] text-blue-400 font-mono font-bold">2. Contributions</span>
                  <p className="text-[9px] text-gray-400 mt-1">Proposes separated policy checking, safety-score calculations, and human-in-the-loop oversight frameworks.</p>
                </div>
                <div className="p-3 bg-gray-950/50 border border-gray-850 rounded-lg">
                  <span className="text-[10px] text-blue-400 font-mono font-bold">3. Expected Outcomes</span>
                  <p className="text-[9px] text-gray-400 mt-1">Demonstrate that automated containment structures prevent critical violations even under highly compromised states.</p>
                </div>
              </div>
            </div>

            {/* Side Card: Threat Overview & Metrics */}
            <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-white font-mono border-b border-gray-800 pb-2 flex items-center gap-2">
                  <Shield size={16} className="text-blue-500" /> Environment Health
                </h3>
                <div className="space-y-4 mt-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-400">Governance Clearance:</span>
                    <span className="text-white font-mono font-bold bg-gray-850 px-2 py-0.5 rounded">ACTIVE</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-400">Total Audit Ledger Count:</span>
                    <span className="text-white font-mono font-bold">{data.total_actions} logs</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-400">Registered Agents:</span>
                    <span className="text-white font-mono font-bold">{data.total_agents} registered</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-400">Sandbox Compliance Rate:</span>
                    <span className="text-emerald-400 font-mono font-bold">{data.compliance}%</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-blue-950/10 border border-blue-500/15 rounded-xl mt-6">
                <h4 className="text-xs font-mono font-bold text-white flex items-center gap-1.5">
                  <Info size={14} className="text-blue-400" /> Prototype Scope
                </h4>
                <p className="text-[10px] text-gray-400 mt-1 leading-relaxed">
                  This interface provides sandbox controls for security researchers. Use the sidebar to simulate agent operations, inspect policy decisions, trigger kill switches, and review threat profiles.
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Architecture Flow Diagram */}
          <div className="glass-panel p-6 rounded-2xl">
            <div className="flex justify-between items-start md:items-center flex-col md:flex-row gap-2 mb-6 border-b border-gray-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white font-mono">System Architecture Diagram</h3>
                <p className="text-xs text-gray-400 mt-0.5">Interactive diagram representing SAGE safety components. Click any node to view details.</p>
              </div>
              <span className="text-[10px] font-mono text-gray-500">Research-Paper Reference Schema</span>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-center">
              {/* Left Side: SVGs Flow Block */}
              <div className="xl:col-span-2 flex justify-center bg-gray-950/40 p-4 border border-gray-800/80 rounded-xl min-h-[350px]">
                <div className="w-full max-w-lg relative flex flex-col items-center justify-center space-y-4 py-4">
                  {/* Row 1: Input & Agent */}
                  <div className="flex items-center justify-center gap-8 w-full">
                    <button
                      onClick={() => setSelectedNode('user')}
                      className={`px-4 py-2 border rounded-lg text-xs font-mono transition-all ${
                        selectedNode === 'user' ? 'bg-blue-500/20 border-blue-400 text-blue-300 scale-105 shadow-blue' : 'border-gray-700 text-gray-400 hover:border-gray-500'
                      }`}
                    >
                      User / Operator
                    </button>
                    <div className="text-gray-600 font-bold">→</div>
                    <button
                      onClick={() => setSelectedNode('agent')}
                      className={`px-4 py-2 border rounded-lg text-xs font-mono transition-all ${
                        selectedNode === 'agent' ? 'bg-blue-500/20 border-blue-400 text-blue-300 scale-105 shadow-blue' : 'border-gray-700 text-gray-400 hover:border-gray-500'
                      }`}
                    >
                      Autonomous Agent
                    </button>
                  </div>

                  <div className="text-gray-600 font-bold">↓</div>

                  {/* Row 2: Identity & Policy */}
                  <div className="flex items-center justify-center gap-8 w-full">
                    <button
                      onClick={() => setSelectedNode('identity')}
                      className={`px-4 py-2 border rounded-lg text-xs font-mono transition-all ${
                        selectedNode === 'identity' ? 'bg-blue-500/20 border-blue-400 text-blue-300 scale-105 shadow-blue' : 'border-gray-700 text-gray-400 hover:border-gray-500'
                      }`}
                    >
                      Identity Manager
                    </button>
                    <div className="text-gray-600 font-bold">→</div>
                    <button
                      onClick={() => setSelectedNode('policy')}
                      className={`px-4 py-2 border rounded-lg text-xs font-mono transition-all ${
                        selectedNode === 'policy' ? 'bg-blue-500/20 border-blue-400 text-blue-300 scale-105 shadow-blue' : 'border-gray-700 text-gray-400 hover:border-gray-500'
                      }`}
                    >
                      Policy Engine Matrix
                    </button>
                  </div>

                  <div className="text-gray-600 font-bold">↓</div>

                  {/* Row 3: Decision & Logger & Score */}
                  <div className="flex items-center justify-center gap-4 w-full flex-wrap">
                    <button
                      onClick={() => setSelectedNode('logger')}
                      className={`px-3 py-1.5 border rounded-lg text-[11px] font-mono transition-all ${
                        selectedNode === 'logger' ? 'bg-blue-500/20 border-blue-400 text-blue-300 scale-105 shadow-blue' : 'border-gray-700 text-gray-400 hover:border-gray-500'
                      }`}
                    >
                      Audit Logger
                    </button>
                    <div className="text-gray-600 font-bold">↔</div>
                    <button
                      onClick={() => setSelectedNode('score')}
                      className={`px-3 py-1.5 border rounded-lg text-[11px] font-mono transition-all ${
                        selectedNode === 'score' ? 'bg-blue-500/20 border-blue-400 text-blue-300 scale-105 shadow-blue' : 'border-gray-700 text-gray-400 hover:border-gray-500'
                      }`}
                    >
                      Safety Score Engine
                    </button>
                    <div className="text-gray-600 font-bold">→</div>
                    <button
                      onClick={() => setSelectedNode('killswitch')}
                      className={`px-3 py-1.5 border border-red-900/60 rounded-lg text-[11px] text-red-400 font-mono transition-all hover:bg-red-950/20 ${
                        selectedNode === 'killswitch' ? 'bg-red-500/20 border-red-400 text-red-300 scale-105' : ''
                      }`}
                    >
                      Kill Switch
                    </button>
                  </div>

                  <div className="text-gray-600 font-bold">↓</div>

                  {/* Row 4: Database & Dashboard */}
                  <div className="flex items-center justify-center gap-8 w-full">
                    <button
                      onClick={() => setSelectedNode('sqlite')}
                      className={`px-4 py-2 border rounded-lg text-xs font-mono transition-all ${
                        selectedNode === 'sqlite' ? 'bg-blue-500/20 border-blue-400 text-blue-300 scale-105 shadow-blue' : 'border-gray-700 text-gray-400 hover:border-gray-500'
                      }`}
                    >
                      SQLite Database
                    </button>
                    <div className="text-gray-600 font-bold">↔</div>
                    <button
                      onClick={() => setSelectedNode('dashboard')}
                      className={`px-4 py-2 border rounded-lg text-xs font-mono transition-all ${
                        selectedNode === 'dashboard' ? 'bg-blue-500/20 border-blue-400 text-blue-300 scale-105 shadow-blue' : 'border-gray-700 text-gray-400 hover:border-gray-500'
                      }`}
                    >
                      Supervisor Console
                    </button>
                  </div>

                </div>
              </div>

              {/* Right Side: Explanations Detail Panel */}
              <div className="xl:col-span-1 space-y-4">
                <div className="p-5 bg-gray-900/40 border border-gray-800/80 rounded-xl h-full min-h-[350px] flex flex-col justify-between">
                  {selectedNode ? (
                    <div>
                      <span className="text-[10px] text-blue-400 font-mono block uppercase tracking-wider font-bold">Architecture Node</span>
                      <h4 className="text-lg font-bold text-white mt-1 border-b border-gray-800 pb-2">{architectureNodes[selectedNode].title}</h4>
                      <p className="text-xs text-gray-300 mt-4 leading-relaxed">{architectureNodes[selectedNode].desc}</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-48 text-center text-gray-500 font-mono text-xs">
                      <Layers size={36} className="text-gray-700 mb-3 animate-pulse" />
                      Select any node in the architecture diagram to inspect governance flow.
                    </div>
                  )}

                  <div className="border-t border-gray-850 pt-4 text-[10px] text-gray-500 font-mono uppercase">
                    Verification Pipeline v1.1
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LIVE METRICS & DASHBOARD (Original analytics dashboard content enhanced) */}
      {activeTab === 'analytics' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Grid of Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            
            {/* CARD 1: Total Agents */}
            <div className="glass-panel glass-panel-hover p-5 rounded-2xl flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Total Agents</span>
                <div className="text-3xl font-bold text-white font-mono">{data.total_agents}</div>
                <span className="text-[10px] text-gray-500 font-mono">Registered in Sandbox</span>
              </div>
              <div className="p-3 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-xl">
                <Shield size={24} />
              </div>
            </div>

            {/* CARD 2: Active (Running) Agents */}
            <div className="glass-panel glass-panel-hover p-5 rounded-2xl flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Active Agents</span>
                <div className="text-3xl font-bold text-emerald-400 font-mono">{data.running_agents}</div>
                <span className="text-[10px] text-emerald-500/80 font-mono">{data.warning_agents} warning state</span>
              </div>
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl">
                <Activity size={24} />
              </div>
            </div>

            {/* CARD 3: Blocked Agents */}
            <div className="glass-panel glass-panel-hover p-5 rounded-2xl flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Blocked Agents</span>
                <div className="text-3xl font-bold text-red-500 font-mono">{data.blocked_agents}</div>
                <span className="text-[10px] text-red-500/80 font-mono">Triggered Kill Switch</span>
              </div>
              <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl">
                <Ban size={24} />
              </div>
            </div>

            {/* CARD 4: Avg Safety Score */}
            <div className="glass-panel glass-panel-hover p-5 rounded-2xl flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Avg Safety Score</span>
                <div className={`text-3xl font-bold font-mono ${data.avg_safety_score >= 80 ? 'text-emerald-400' : data.avg_safety_score >= 60 ? 'text-amber-500' : 'text-red-500'}`}>
                  {data.avg_safety_score}%
                </div>
                <span className="text-[10px] text-gray-500 font-mono">Compliance rate: {data.compliance}%</span>
              </div>
              <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl">
                <Award size={24} />
              </div>
            </div>

          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Bar Chart: Action Distribution */}
            <div className="lg:col-span-2 glass-panel p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <TrendingUp size={18} className="text-blue-500" /> Action Execution Metrics
                </h3>
                <p className="text-xs text-gray-400 mt-1">Comparison of allowed vs denied sandbox requests.</p>
              </div>
              <div className="h-64 mt-6">
                {data.total_actions === 0 ? (
                  <div className="h-full flex items-center justify-center text-sm text-gray-500 font-mono">
                    No sandbox executions logged yet
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={actionData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                      <XAxis dataKey="name" stroke="#9CA3AF" fontSize={12} tickLine={false} />
                      <YAxis stroke="#9CA3AF" fontSize={12} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px' }}
                        labelStyle={{ color: '#fff' }}
                      />
                      <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                        {actionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Pie Chart: Agent States */}
            <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <AlertOctagon size={18} className="text-purple-500" /> Agent Status Split
                </h3>
                <p className="text-xs text-gray-400 mt-1">Real-time status of agents inside the sandbox.</p>
              </div>
              <div className="h-64 flex justify-center items-center mt-4">
                {data.total_agents === 0 ? (
                  <div className="text-sm text-gray-500 font-mono">No registered agents</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={agentStateData.filter(d => d.value > 0)}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {agentStateData.filter(d => d.value > 0).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px' }}
                        labelStyle={{ color: '#fff' }}
                      />
                      <Legend 
                        verticalAlign="bottom" 
                        height={36} 
                        formatter={(value) => <span className="text-xs text-gray-300 font-mono">{value}</span>}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

          </div>

          {/* Recent Activity Logs */}
          <div className="glass-panel p-6 rounded-2xl">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Terminal size={18} className="text-emerald-400 animate-pulse" /> Sandbox Live Audit
                </h3>
                <p className="text-xs text-gray-400 mt-1">Real-time security sandbox decisions stream.</p>
              </div>
            </div>

            <div className="space-y-3">
              {recentLogs.length === 0 ? (
                <div className="text-center py-6 text-sm text-gray-500 font-mono">
                  No audit logs captured. Initiate agent actions in the Action Simulator.
                </div>
              ) : (
                recentLogs.map((log) => (
                  <div 
                    key={log.id} 
                    className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-gray-800/80 bg-gray-900/30 gap-4 hover:border-gray-700/80 transition-colors`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        {log.decision === "Allowed" ? (
                          <CheckCircle2 className="text-emerald-500" size={18} />
                        ) : (
                          <XCircle className="text-red-500" size={18} />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white font-mono">{log.agent_name}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-gray-800 text-gray-400 border border-gray-700 font-mono">ID: {log.agent_id}</span>
                          <span className="text-[10px] text-gray-500 font-mono">{new Date(log.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <p className="text-xs text-gray-300 mt-1">
                          Requested: <span className="font-mono text-blue-400 font-semibold">{log.action}</span>
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">{log.reason}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 sm:self-center self-end">
                      <div className="text-right">
                        <span className="text-[10px] text-gray-500 block uppercase font-mono tracking-widest">Post-Score</span>
                        <span className={`font-mono text-sm font-bold ${log.updated_score >= 70 ? 'text-emerald-400' : log.updated_score >= 40 ? 'text-amber-500' : 'text-red-500'}`}>
                          {log.updated_score}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

