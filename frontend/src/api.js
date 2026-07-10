import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const agentApi = {
  // Fetch stats for the dashboard summary
  getStats: () => api.get('/stats').then((res) => res.data),

  // Fetch all registered agents (automatically validates expirations)
  getAgents: () => api.get('/agents').then((res) => res.data),

  // Register a new AI Agent
  register: (agentData) => api.post('/agents/register', agentData).then((res) => res.data),

  // Simulate an agent action
  executeAction: (agentId, action) =>
    api.post('/agents/action', { agent_id: agentId, action }).then((res) => res.data),

  // Get current safety score of an agent
  getScore: (agentId) => api.get(`/score/${agentId}`).then((res) => res.data),

  // Manually trigger the Kill Switch (blocks agent, sets safety score to 0)
  kill: (agentId) => api.post(`/killswitch/${agentId}`).then((res) => res.data),

  // Manually reactivate a blocked or expired agent (resets score and limits)
  reactivate: (agentId) => api.post(`/reactivate/${agentId}`).then((res) => res.data),
};

export const logApi = {
  // Fetch historical audit logs with search, decision filter, and pagination
  getLogs: (params) => api.get('/logs', { params }).then((res) => res.data),
};

export const policyApi = {
  // Fetch all RBAC policy rules from the DB
  getRules: () => api.get('/policy').then((res) => res.data),

  // Upsert policy rules
  updateRule: (role, action, allowed) =>
    api.post('/policy', { role, action, allowed }).then((res) => res.data),
};

export default api;
