import axios from 'axios';

const PRODUCTION_API_URL = 'https://student-management-system-api-1hsh.onrender.com';

// Priority: VITE_API_URL env var > local Django server (dev) > deployed API.
// Using window.location.hostname keeps localhost/127.0.0.1 on the same site,
// so session cookies work in local development.
export const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? `http://${window.location.hostname}:8000` : PRODUCTION_API_URL);

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// The API is on a different domain, so JavaScript cannot read its csrftoken
// cookie. Ask Django for the token and send it as a header instead.
export async function csrfConfig(config = {}) {
  const { data } = await api.get('/api/auth/csrf/');

  if (!data.csrfToken) {
    throw new Error('Django did not return a CSRF token.');
  }

  return {
    ...config,
    headers: { ...(config.headers || {}), 'X-CSRFToken': data.csrfToken },
  };
}

// True when the server says we are not logged in (or not allowed).
export function isAuthError(err) {
  const status = err.response?.status;
  return status === 401 || status === 403;
}

// Turn any axios/DRF error into one readable message.
export function formatApiError(err, fallback = 'Something went wrong.') {
  const data = err.response?.data;

  if (!data) return err.message || fallback;
  if (typeof data === 'string') return fallback; // e.g. an HTML error page
  if (data.error) return data.error;
  if (data.detail) return data.detail;

  const parts = Object.entries(data).map(
    ([field, value]) =>
      `${field}: ${Array.isArray(value) ? value.join(', ') : String(value)}`
  );

  return parts.length ? parts.join(' | ') : fallback;
}
