import React from 'react';
import { HashRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { 
  ShieldAlert, LayoutDashboard, UserCheck, 
  PlayCircle, Settings, ClipboardList, Ban,
  Eye, Activity, TrendingUp, FileText
} from 'lucide-react';

import Dashboard from './pages/Dashboard';
import AgentManagement from './pages/AgentManagement';
import ActionSimulator from './pages/ActionSimulator';
import PolicyEngine from './pages/PolicyEngine';
import AuditLogs from './pages/AuditLogs';
import KillSwitchCenter from './pages/KillSwitchCenter';
import ThreatModelAndRiskMatrix from './pages/ThreatModelAndRiskMatrix';
import HumanOversight from './pages/HumanOversight';
import SafetyEvaluation from './pages/SafetyEvaluation';
import ResearchEvaluation from './pages/ResearchEvaluation';
import GovernanceFramework from './pages/GovernanceFramework';

export default function App() {
  const pipelineItems = [
    { to: "/", label: "Research Hub", icon: LayoutDashboard },
    { to: "/agents", label: "Agent Directory", icon: UserCheck },
    { to: "/simulator", label: "Action Simulator", icon: PlayCircle },
    { to: "/policies", label: "Policy Engine", icon: Settings },
    { to: "/oversight", label: "Human Oversight", icon: Eye },
  ];

  const safetyItems = [
    { to: "/logs", label: "Audit Ledger", icon: ClipboardList },
    { to: "/killswitch", label: "Kill Switch Center", icon: Ban },
  ];

  const researchItems = [
    { to: "/evaluation", label: "Safety Evaluation", icon: Activity },
    { to: "/experiments", label: "Scenario Evaluation", icon: TrendingUp },
    { to: "/threat-model", label: "Threat Model & Matrix", icon: ShieldAlert },
    { to: "/framework", label: "Governance Framework", icon: FileText },
  ];

  const renderNavGroup = (title, items) => (
    <div className="space-y-1 mt-4">
      <span className="px-4 text-[10px] text-gray-500 font-mono tracking-widest block uppercase font-bold">{title}</span>
      <div className="space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl font-medium text-xs transition-all duration-200 border ${
                  isActive
                    ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-bold shadow-[0_0_15px_rgba(59,130,246,0.1)]'
                    : 'bg-transparent border-transparent text-gray-400 hover:text-gray-200 hover:bg-gray-850/50'
                }`
              }
            >
              <Icon size={16} />
              {item.label}
            </NavLink>
          );
        })}
      </div>
    </div>
  );

  return (
    <Router>
      <div className="flex min-h-screen bg-[#0B1220] text-gray-100 cyber-grid antialiased">
        
        {/* Sidebar Nav */}
        <aside className="w-64 bg-[#111827]/75 backdrop-blur-xl border-r border-gray-800/80 flex flex-col justify-between fixed h-screen z-20 overflow-y-auto">
          <div>
            {/* Logo area */}
            <div className="p-6 border-b border-gray-850 flex items-center gap-3">
              <div className="p-2 bg-blue-600/10 text-blue-400 border border-blue-500/20 rounded-xl glow-blue">
                <ShieldAlert size={20} className="animate-pulse" />
              </div>
              <div>
                <span className="font-extrabold text-lg text-white font-sans tracking-wide block">SAGE</span>
                <span className="text-[9px] text-gray-500 font-mono tracking-widest block uppercase mt-0.5">Research Sandbox</span>
              </div>
            </div>

            {/* Navigation groups */}
            <nav className="p-4 space-y-4">
              {renderNavGroup("Core Pipeline", pipelineItems)}
              {renderNavGroup("Audit & Failsafes", safetyItems)}
              {renderNavGroup("Research & Governance", researchItems)}
            </nav>
          </div>

          {/* Sidebar Footer info */}
          <div className="p-6 border-t border-gray-850 bg-gray-950/40">
            <div className="text-[10px] text-gray-500 font-mono leading-relaxed">
              SAFETY STATUS: <span className="text-emerald-400 font-bold">MONITORED</span>
              <br />
              FRAMEWORK: <span className="text-blue-400 font-bold">ALIGNED v1.1</span>
              <br />
              FELLOWSHIP PROTOTYPE
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 pl-64 min-h-screen">
          <div className="max-w-6xl mx-auto p-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/agents" element={<AgentManagement />} />
              <Route path="/simulator" element={<ActionSimulator />} />
              <Route path="/policies" element={<PolicyEngine />} />
              <Route path="/oversight" element={<HumanOversight />} />
              <Route path="/logs" element={<AuditLogs />} />
              <Route path="/killswitch" element={<KillSwitchCenter />} />
              <Route path="/threat-model" element={<ThreatModelAndRiskMatrix />} />
              <Route path="/evaluation" element={<SafetyEvaluation />} />
              <Route path="/experiments" element={<ResearchEvaluation />} />
              <Route path="/framework" element={<GovernanceFramework />} />
            </Routes>
          </div>
        </main>

      </div>
    </Router>
  );
}

