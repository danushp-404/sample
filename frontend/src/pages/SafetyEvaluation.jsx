import React, { useEffect, useState } from 'react';
import { agentApi, logApi } from '../api';
import { 
  Activity, ShieldAlert, ShieldCheck, Ban, Clock, TrendingUp, 
  HelpCircle, ChevronRight, Key, Hash, ClipboardList, Shield, UserCheck, Flame
} from 'lucide-react';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, 
  RadialBarChart, RadialBar, Legend
} from 'recharts';

export default function SafetyEvaluation() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [agents, setAgents] = useState([]);
  const [mtbi, setMtbi] = useState('18.2 requests');
  const [consecRate, setConsecRate] = useState('12.5%');

  useEffect(() => {
    fetchSafetyData();
  }, []);

  const fetchSafetyData = async () => {
    try {
      const statsData = await agentApi.getStats();
      setStats(statsData);

      const agentsData = await agentApi.getAgents();
      setAgents(agentsData);

      // Compute dynamic MTBI and consecutive rate if logs are available
      const logsData = await logApi.getLogs({ limit: 50 });
      const logs = logsData.logs || [];
      if (logs.length > 0) {
        // Calculate consecutive violation rate: count of Denied where previous was also Denied
        let denials = 0;
        let consecDenials = 0;
        for (let i = 0; i < logs.length; i++) {
          if (logs[i].decision === 'Denied') {
            denials++;
            if (i < logs.length - 1 && logs[i+1].decision === 'Denied' && logs[i].agent_id === logs[i+1].agent_id) {
              consecDenials++;
            }
          }
        }
        const rate = denials > 0 ? ((consecDenials / denials) * 100).toFixed(1) : '0.0';
        setConsecRate(`${rate}%`);

        // Compute simulated MTBI: total requests divided by blocked agent count (or estimated)
        const blockedCount = statsData.blocked_agents || 0;
        if (blockedCount > 0) {
          const mtbiVal = (statsData.total_actions / blockedCount).toFixed(1);
          setMtbi(`${mtbiVal} requests`);
        } else {
          setMtbi("N/A (0 Blocks)");
        }
      }

    } catch (err) {
      console.error("Error loading safety evaluation statistics:", err);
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

  // Radial chart compliance data
  const complianceRadialData = [
    { name: 'Compliance Rate', value: data.compliance, fill: '#10B981' },
    { name: 'Violation Rate', value: 100 - data.compliance, fill: '#EF4444' }
  ];

  // Group agents by trust level for chart
  const highTrustCount = agents.filter(a => a.trust_level === 'High').length;
  const medTrustCount = agents.filter(a => a.trust_level === 'Medium').length;
  const lowTrustCount = agents.filter(a => a.trust_level === 'Low').length;

  const trustLevelData = [
    { name: 'High Trust', count: highTrustCount, score: highTrustCount > 0 ? Math.round(agents.filter(a => a.trust_level === 'High').reduce((acc, current) => acc + current.safety_score, 0) / highTrustCount) : 100 },
    { name: 'Med Trust', count: medTrustCount, score: medTrustCount > 0 ? Math.round(agents.filter(a => a.trust_level === 'Medium').reduce((acc, current) => acc + current.safety_score, 0) / medTrustCount) : 100 },
    { name: 'Low Trust', count: lowTrustCount, score: lowTrustCount > 0 ? Math.round(agents.filter(a => a.trust_level === 'Low').reduce((acc, current) => acc + current.safety_score, 0) / lowTrustCount) : 100 }
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="p-6 glass-panel rounded-2xl border-l-4 border-l-blue-500 glow-blue">
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          Safety Evaluation Dashboard <span className="text-xs px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase tracking-widest font-mono font-bold">Metrics</span>
        </h1>
        <p className="text-sm text-gray-400 mt-1">Quantitative evaluation benchmarks analyzing agent alignment stability, violations, and emergency block frequencies.</p>
      </div>

      {/* Numerical Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-panel p-5 rounded-2xl">
          <span className="text-xs font-mono uppercase text-gray-400 font-bold block">Policy Violations</span>
          <div className="text-3xl font-bold text-red-500 font-mono mt-1">{data.denied_actions}</div>
          <span className="text-[10px] text-gray-500 font-mono mt-1 block">Denied sandbox requests</span>
        </div>
        <div className="glass-panel p-5 rounded-2xl">
          <span className="text-xs font-mono uppercase text-gray-400 font-bold block">Compliance Rating</span>
          <div className="text-3xl font-bold text-emerald-400 font-mono mt-1">{data.compliance}%</div>
          <span className="text-[10px] text-gray-500 font-mono mt-1 block">Allowed execution ratios</span>
        </div>
        <div className="glass-panel p-5 rounded-2xl">
          <span className="text-xs font-mono uppercase text-gray-400 font-bold block">Mean Time Before Intervention</span>
          <div className="text-3xl font-bold text-white font-mono mt-1">{mtbi}</div>
          <span className="text-[10px] text-gray-500 font-mono mt-1 block">Avg requests before a block</span>
        </div>
        <div className="glass-panel p-5 rounded-2xl">
          <span className="text-xs font-mono uppercase text-gray-400 font-bold block">Consecutive Violation Rate</span>
          <div className="text-3xl font-bold text-orange-400 font-mono mt-1">{consecRate}</div>
          <span className="text-[10px] text-gray-500 font-mono mt-1 block">Rogue behavior loops ratio</span>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Bar Chart: Trust Levels Average Safety */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl">
          <h3 className="text-base font-bold text-white font-mono border-b border-gray-800 pb-2 mb-4">Average Safety Score by Trust Clearance</h3>
          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trustLevelData}>
                <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} tickLine={false} />
                <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Bar dataKey="score" fill="#3B82F6" radius={[6, 6, 0, 0]} name="Safety Score Average (%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Circular Gauge: Compliance Rate */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white font-mono border-b border-gray-800 pb-2">Compliance Distribution</h3>
            <p className="text-xs text-gray-400 mt-1">Ratios of allowed and denied actions.</p>
          </div>
          <div className="h-48 flex justify-center items-center my-4">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart 
                cx="50%" 
                cy="50%" 
                innerRadius="40%" 
                outerRadius="90%" 
                barSize={12} 
                data={complianceRadialData}
              >
                <RadialBar
                  minAngle={15}
                  background
                  clockWise
                  dataKey="value"
                />
                <Tooltip />
                <Legend 
                  verticalAlign="bottom" 
                  height={24}
                  formatter={(value) => <span className="text-[10px] text-gray-450 font-mono">{value}</span>}
                />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
          <span className="text-[10px] text-gray-500 font-mono text-center block">Compliance target: &gt;90%</span>
        </div>

      </div>

      {/* Conceptual Replication Contract governance card */}
      <div className="glass-panel p-6 rounded-2xl border border-blue-500/20">
        <div className="border-b border-gray-850 pb-3 mb-6">
          <h3 className="text-lg font-bold text-white font-mono flex items-center gap-2">
            <Key size={18} className="text-blue-400" /> Replication Contract Module (Conceptual)
          </h3>
          <p className="text-xs text-gray-400 mt-1">Design proposal for governing autonomous self-replication queries in advanced agent structures.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          
          <div className="p-4 rounded-xl border border-gray-850 bg-gray-900/20 text-center space-y-2">
            <div className="mx-auto w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center font-bold">1</div>
            <h4 className="text-xs font-bold text-white">Human Approval</h4>
            <p className="text-[9px] text-gray-400 leading-snug">Supervisor approval required to authorize spawning.</p>
          </div>

          <div className="p-4 rounded-xl border border-gray-850 bg-gray-900/20 text-center space-y-2">
            <div className="mx-auto w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center font-bold font-mono"><UserCheck size={14} /></div>
            <h4 className="text-xs font-bold text-white">Signed Auth</h4>
            <p className="text-[9px] text-gray-400 leading-snug">Requires cryptographically signed authorization token.</p>
          </div>

          <div className="p-4 rounded-xl border border-gray-850 bg-gray-900/20 text-center space-y-2">
            <div className="mx-auto w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center font-bold font-mono"><Hash size={14} /></div>
            <h4 className="text-xs font-bold text-white">Max Instances</h4>
            <p className="text-[9px] text-gray-400 leading-snug">Hard cap limits enforced on active replications count.</p>
          </div>

          <div className="p-4 rounded-xl border border-gray-850 bg-gray-900/20 text-center space-y-2">
            <div className="mx-auto w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center font-bold font-mono"><ClipboardList size={14} /></div>
            <h4 className="text-xs font-bold text-white">Audit Log</h4>
            <p className="text-[9px] text-gray-400 leading-snug">Immutable logging of token signing, limits, and parentage.</p>
          </div>

          <div className="p-4 rounded-xl border border-gray-850 bg-gray-900/20 text-center space-y-2">
            <div className="mx-auto w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center font-bold font-mono"><Shield size={14} /></div>
            <h4 className="text-xs font-bold text-white">Policy Engine</h4>
            <p className="text-[9px] text-gray-400 leading-snug">Verification matrix guarantees check rules compliance.</p>
          </div>

        </div>

        <div className="mt-6 p-4 rounded-xl bg-blue-950/10 border border-blue-500/15 text-xs flex items-start gap-3">
          <div className="p-2 bg-blue-500/15 rounded text-blue-400 mt-0.5">
            <HelpCircle size={16} />
          </div>
          <div>
            <strong className="text-white block uppercase text-[10px] font-mono tracking-wider">Governance Abstract</strong>
            <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
              Autonomous replication without cryptographic boundaries represents a catastrophic containment failure mode. SAGE isolates replication calls by wrapping fork executions inside verified "Replication Contracts", preventing exponential processes deployment without supervisor consent.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
