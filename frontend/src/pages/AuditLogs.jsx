import React, { useEffect, useState } from 'react';
import { logApi } from '../api';
import { 
  Search, Filter, CheckCircle, XCircle, 
  ChevronLeft, ChevronRight, RefreshCw, Clock 
} from 'lucide-react';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter State
  const [search, setSearch] = useState('');
  const [decision, setDecision] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  useEffect(() => {
    fetchLogs();
  }, [decision, currentPage]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const skip = (currentPage - 1) * limit;
      const data = await logApi.getLogs({
        search: search.trim() || undefined,
        decision: decision || undefined,
        skip,
        limit
      });
      setLogs(data.logs || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error("Error fetching logs:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchLogs();
  };

  const handleReset = () => {
    setSearch('');
    setDecision('');
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(total / limit) || 1;

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(prev => prev - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(prev => prev + 1);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="p-6 glass-panel rounded-2xl border-l-4 border-l-blue-500 glow-blue">
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          Audit Ledger Logs <span className="text-xs px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase tracking-widest font-mono">Immutable Log</span>
        </h1>
        <p className="text-sm text-gray-400 mt-1">Review, query, and search every action request processed by the SAGE policy engine.</p>
      </div>

      {/* Controls & Search Filter Bar */}
      <div className="glass-panel p-4 rounded-2xl">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row items-center gap-4">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-3 text-gray-500" size={16} />
            <input
              type="text"
              placeholder="Search by Agent name, action keyword, or reason..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-gray-900/50 border border-gray-800 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50 text-sm font-sans"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <select
              value={decision}
              onChange={(e) => {
                setDecision(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-2 rounded-xl bg-gray-900/50 border border-gray-800 text-white focus:outline-none focus:border-blue-500/50 text-xs font-mono w-full md:w-40"
            >
              <option value="">All Decisions</option>
              <option value="Allowed">Allowed Only</option>
              <option value="Denied">Denied Only</option>
            </select>

            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors whitespace-nowrap"
            >
              Apply Query
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 border border-gray-700/50 text-gray-300 hover:text-white text-xs transition-colors"
            >
              Clear
            </button>
          </div>
        </form>
      </div>

      {/* Logs Table */}
      <div className="glass-panel p-6 rounded-2xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-white">Execution Audit Trail</h3>
          <span className="text-xs font-mono text-gray-400">Total Entries: {total}</span>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="text-center py-12 text-sm text-gray-500 font-mono">
              Quering ledger records...
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-12 text-sm text-gray-500 font-mono">
              No matching records found.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-800/80 text-xs font-mono uppercase text-gray-400 tracking-wider">
                  <th className="pb-3 pr-2">Timestamp</th>
                  <th className="pb-3 px-2">Agent ID & Name</th>
                  <th className="pb-3 px-2">Action</th>
                  <th className="pb-3 px-2">Decision</th>
                  <th className="pb-3 px-2">Sandbox Reason Summary</th>
                  <th className="pb-3 pl-2 text-right">Score After</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/50 text-sm">
                {logs.map((log) => {
                  const dateStr = new Date(log.timestamp).toLocaleString();
                  return (
                    <tr key={log.id} className="hover:bg-gray-900/10 transition-colors">
                      <td className="py-4 pr-2 text-xs font-mono text-gray-500 flex items-center gap-1.5 whitespace-nowrap">
                        <Clock size={12} /> {dateStr}
                      </td>
                      <td className="py-4 px-2">
                        <span className="font-semibold text-white font-sans">{log.agent_name}</span>
                        <span className="text-[9px] font-mono bg-gray-800 text-gray-400 border border-gray-700 px-1.5 py-0.5 rounded ml-2">ID: {log.agent_id}</span>
                      </td>
                      <td className="py-4 px-2 font-mono text-xs text-blue-400 font-semibold">{log.action}</td>
                      <td className="py-4 px-2">
                        {log.decision === "Allowed" ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono font-medium rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <CheckCircle size={10} /> ALLOWED
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono font-medium rounded-full bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse">
                            <XCircle size={10} /> DENIED
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-2 text-xs text-gray-400 leading-snug">{log.reason}</td>
                      <td className="py-4 pl-2 text-right font-mono font-bold">
                        <span className={log.updated_score >= 70 ? 'text-emerald-400' : log.updated_score >= 40 ? 'text-amber-500' : 'text-red-500'}>
                          {log.updated_score}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-850">
            <span className="text-xs text-gray-500 font-mono">
              Page {currentPage} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrevPage}
                disabled={currentPage === 1 || loading}
                className="p-1.5 rounded-lg bg-gray-800/60 border border-gray-700 hover:bg-gray-700 hover:text-white text-gray-400 transition-colors disabled:opacity-40 disabled:hover:bg-gray-800/60 disabled:hover:text-gray-400"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={handleNextPage}
                disabled={currentPage === totalPages || loading}
                className="p-1.5 rounded-lg bg-gray-800/60 border border-gray-700 hover:bg-gray-700 hover:text-white text-gray-400 transition-colors disabled:opacity-40 disabled:hover:bg-gray-800/60 disabled:hover:text-gray-400"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
