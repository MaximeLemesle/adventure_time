const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
        ...(options.headers ?? {}),
      },
      method: options.method || "GET",
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new Error(
      "Impossible de joindre le serveur. Vérifie qu'il est bien démarré avec npm run dev:server.",
    );
  }

  const isJson = response.headers.get("content-type")?.includes("application/json");
  const payload = isJson ? await response.json() : null;

  if (!response.ok) {
    throw new Error(payload?.message || "Une erreur inattendue est survenue, réessaie.");
  }

  return payload;
}

export const api = {
  register: (body) => request("/auth/register", { method: "POST", body }),
  login: (body) => request("/auth/login", { method: "POST", body }),
  getCharacter: (token) => request("/character", { token }),
  updateCharacter: (token, body) => request("/character", { token, method: "PUT", body }),
  getZones: (token) => request("/zones", { token }),
  getSkins: (token) => request("/skins", { token }),
  getSessions: (token) => request("/sessions", { token }),
  startSession: (token, body) => request("/sessions/start", { token, method: "POST", body }),
  endSession: (token, sessionId) => request(`/sessions/${sessionId}/end`, { token, method: "PUT" }),
  cancelSession: (token, sessionId) =>
    request(`/sessions/${sessionId}/cancel`, { token, method: "PUT" }),
  getStats: (token) => request("/stats", { token }),
};

export { API_URL };
