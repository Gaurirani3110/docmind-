const TOKEN_KEY = "docmind_token";
const DEFAULT_API_BASE = import.meta.env.PROD ? "https://docmind-123.onrender.com" : "";
const API_BASE = (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE).replace(/\/+$/, "");

function apiUrl(path) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE}/api${normalized}`;
}

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage unavailable */
  }
}

export class ApiError extends Error {
  constructor(message, status = 0, detail = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

function extractMessage(payload, status) {
  const detail = payload?.detail;
  if (typeof detail === "string") return detail;
  if (detail?.message) return detail.message;
  if (Array.isArray(detail) && detail.length) {
    return detail
      .map((item) => item?.msg || "Invalid value")
      .slice(0, 3)
      .join(" · ");
  }
  return `Request failed (${status})`;
}

async function request(path, { method = "GET", body, headers = {}, signal } = {}) {
  const opts = { method, headers: { Accept: "application/json", ...headers }, signal };
  if (body instanceof FormData) {
    opts.body = body;
  } else if (body !== undefined && body !== null) {
    opts.headers["Content-Type"] = "application/json";
    opts.body = JSON.stringify(body);
  }
  const token = getToken();
  if (token) opts.headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(apiUrl(path), opts);
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    throw new ApiError(
      API_BASE
        ? `Cannot reach the DocMind server (${API_BASE}). If it is waking up, wait a few seconds and try again.`
        : "Cannot reach the DocMind server. Make sure the backend is running on port 8000.",
      0,
    );
  }

  if (response.status === 401 && token && !path.startsWith("/auth/login")) {
    setToken(null);
    window.dispatchEvent(new Event("docmind:unauthorized"));
  }

  if (!response.ok) {
    let payload = null;
    try {
      payload = await response.json();
    } catch {
      /* non-JSON error */
    }
    throw new ApiError(extractMessage(payload, response.status), response.status, payload?.detail);
  }

  if (response.status === 204) return null;
  const type = response.headers.get("content-type") || "";
  if (!type.includes("application/json")) return response;
  return response.json();
}

function filenameFromDisposition(header, fallback) {
  if (!header) return fallback;
  const utfMatch = header.match(/filename\*=UTF-8''([^;]+)/i);
  if (utfMatch) {
    try {
      return decodeURIComponent(utfMatch[1]);
    } catch {
      return fallback;
    }
  }
  const match = header.match(/filename="?([^";]+)"?/i);
  return match ? match[1] : fallback;
}

export async function downloadUrl(path, fallbackName = "docmind-file") {
  const token = getToken();
  const response = await fetch(apiUrl(path), {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) {
    let payload = null;
    try {
      payload = await response.json();
    } catch {
      /* ignore */
    }
    throw new ApiError(extractMessage(payload, response.status), response.status);
  }
  const blob = await response.blob();
  const name = filenameFromDisposition(
    response.headers.get("content-disposition"),
    fallbackName,
  );
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return name;
}

export function saveTextFile(text, filename, type = "text/plain;charset=utf-8") {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export const api = {
  // auth
  login: (payload) => request("/auth/login", { method: "POST", body: payload }),
  register: (payload) => request("/auth/register", { method: "POST", body: payload }),
  demo: () => request("/auth/demo", { method: "POST" }),
  me: () => request("/auth/me"),
  changePassword: (payload) => request("/auth/password", { method: "POST", body: payload }),

  // dashboard + system
  dashboard: () => request("/dashboard"),
  systemStatus: () => request("/system/status"),
  health: () => request("/system/health"),

  // documents
  documents: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") query.set(key, value);
    });
    const suffix = query.toString();
    return request(`/documents${suffix ? `?${suffix}` : ""}`);
  },
  document: (id) => request(`/documents/${id}`),
  documentText: (id) => request(`/documents/${id}/text`),
  uploadDocument: (file, { category = "General", tags = "", onProgress } = {}) => {
    const form = new FormData();
    form.append("file", file);
    form.append("category", category);
    form.append("tags", tags);
    return request("/documents/upload", { method: "POST", body: form });
  },
  updateDocument: (id, payload) =>
    request(`/documents/${id}`, { method: "PATCH", body: payload }),
  deleteDocument: (id) => request(`/documents/${id}`, { method: "DELETE" }),
  reprocessDocument: (id) => request(`/documents/${id}/reprocess`, { method: "POST" }),
  downloadDocument: (id, filename) => downloadUrl(`/documents/${id}/download`, filename),

  // smartpage
  generateSmartPage: (payload, signal) =>
    request("/smartpage/generate", { method: "POST", body: payload, signal }),
  renderSmartPage: (payload) => request("/smartpage/render", { method: "POST", body: payload }),

  // chat
  conversations: () => request("/chat/conversations"),
  conversation: (id) => request(`/chat/conversations/${id}`),
  createConversation: (payload) =>
    request("/chat/conversations", { method: "POST", body: payload }),
  deleteConversation: (id) =>
    request(`/chat/conversations/${id}`, { method: "DELETE" }),
  sendMessage: (id, content) =>
    request(`/chat/conversations/${id}/messages`, { method: "POST", body: { content } }),

  // study
  generateStudy: (payload) => request("/study/generate", { method: "POST", body: payload }),

  // compare
  compare: (payload) => request("/compare", { method: "POST", body: payload }),

  // conversion
  convert: (file, target) => {
    const form = new FormData();
    form.append("file", file);
    form.append("target", target);
    return request("/convert", { method: "POST", body: form });
  },
  conversionCapabilities: () => request("/convert/capabilities"),

  // settings
  settings: () => request("/settings"),
  updateSettings: (payload) => request("/settings", { method: "PATCH", body: payload }),

  // outputs
  outputs: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") query.set(key, value);
    });
    const suffix = query.toString();
    return request(`/outputs${suffix ? `?${suffix}` : ""}`);
  },
  downloadOutput: (id, filename) => downloadUrl(`/outputs/${id}/download`, filename),
  deleteOutput: (id) => request(`/outputs/${id}`, { method: "DELETE" }),
};

export { request as apiRequest };
