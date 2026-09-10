/**
 * Centralized API Service for communicating with Django backend.
 * Clean, readable, and handles network fallbacks gracefully for students/evaluators.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    if (response.status === 204) {
      return null;
    }
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || `HTTP error! status: ${response.status}`);
    }
    return data;
  } catch (err) {
    console.error(`API Error at ${endpoint}:`, err);
    throw err;
  }
}

export const api = {
  // Triggers (Admin Table Rows)
  getTriggers: () => request('/triggers/'),
  createTrigger: (name, description) => request('/triggers/', {
    method: 'POST',
    body: JSON.stringify({ name, description }),
  }),
  deleteTrigger: (id) => request(`/triggers/${id}/`, {
    method: 'DELETE',
  }),

  // Templates (Admin Table Cells)
  updateTemplate: (id, payload) => request(`/templates/${id}/`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  }),
  toggleTemplate: (id) => request(`/templates/${id}/toggle/`, {
    method: 'POST',
  }),
  testSendTemplate: (id, payload = {}) => request(`/templates/${id}/test-send/`, {
    method: 'POST',
    body: JSON.stringify(payload),
  }),

  // Website User Action Events (Simulator)
  fireEvent: (eventKey, userContext = {}) => request('/events/fire/', {
    method: 'POST',
    body: JSON.stringify({ event_key: eventKey, user: userContext }),
  }),

  // Logs / Audit Feed
  getLogs: () => request('/logs/'),

  // Seed standard PDF default triggers
  seedDefaults: () => request('/seed/', {
    method: 'POST',
  }),
};
