// Where the AgentLab backend lives.
// - Empty (default): same origin — Vite dev proxy locally, or the backend serving the built client.
// - VITE_API_URL=https://agentlab-api.onrender.com: frontend and backend deployed separately.
export const API_ORIGIN = String(import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

// Route every relative `/api/...` fetch to the backend, so individual call sites stay simple.
if (API_ORIGIN && typeof window !== 'undefined' && !(window as any).__agentlabFetchPatched) {
  const nativeFetch = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    if (typeof input === 'string' && input.startsWith('/api')) input = API_ORIGIN + input;
    return nativeFetch(input, init);
  };
  (window as any).__agentlabFetchPatched = true;
}
