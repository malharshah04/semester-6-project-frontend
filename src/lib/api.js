const env = import.meta.env;
export const API_URL = (env.REACT_APP_API_URL || "https://semester-6-project-backend.onrender.com").replace(/\/+$/, "");

let token = localStorage.getItem("token") || "";
export const getToken = () => token;
export function setToken(value) {
  token = value || "";
  if (token) localStorage.setItem("token", token);
  else localStorage.removeItem("token");
}

// The free server sleeps when nobody uses it. Anyone listening hears when a request is slow.
const waits = new Set();
export const onSlow = (listener) => { waits.add(listener); return () => waits.delete(listener); };
let slow = 0;
const changeSlow = (by) => { slow += by; waits.forEach((listener) => listener(slow > 0)); };

export async function api(path, { method = "GET", body, signal } = {}) {
  const form = body instanceof FormData;
  let late = false;
  const timer = setTimeout(() => { late = true; changeSlow(1); }, 3500);
  try {
    const res = await fetch(`${API_URL}/api${path}`, {
      method, signal, body: form ? body : body && JSON.stringify(body),
      headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(body && !form && { "Content-Type": "application/json" }) },
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      if (res.status === 401 && token) window.dispatchEvent(new Event("signed-out"));
      throw Object.assign(new Error(data?.message || "Something went wrong. Try again."), { status: res.status });
    }
    return data;
  } catch (error) {
    if (error instanceof TypeError) throw new Error("Can't reach Skillex. Check your connection and try again.");
    throw error;
  } finally {
    clearTimeout(timer);
    if (late) changeSlow(-1);
  }
}

export const post = (path, body = {}) => api(path, { method: "POST", body });
export const put = (path, body) => api(path, { method: "PUT", body });
export const remove = (path) => api(path, { method: "DELETE" });
export function sendFile(path, file, fields = {}) {
  const body = new FormData();
  Object.entries(fields).forEach(([key, value]) => body.append(key, value));
  if (file) body.append("file", file);
  return api(path, { method: "POST", body });
}
/** Wakes the server before it's needed. */
export const wake = () => fetch(`${API_URL}/`).catch(() => {});
