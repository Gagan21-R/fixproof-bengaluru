const BASE = import.meta.env.VITE_API_URL || '';
const TOKEN_KEY = 'fixproof_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export async function api(path, { method = 'GET', body, form, query } = {}) {
  const headers = {};
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload;
  if (form) payload = form;
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  let url = `${BASE}/api${path}`;
  if (query) {
    const qs = new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined && v !== '' && v !== null));
    if ([...qs].length) url += `?${qs}`;
  }
  let res;
  try {
    res = await fetch(url, { method, headers, body: payload });
  } catch {
    const e = new Error('network');
    e.network = true;
    throw e;
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) {
      tokenStore.clear();
      window.dispatchEvent(new Event('fixproof:logout'));
    }
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.details = data.details;
    throw err;
  }
  return data;
}

export const mediaUrl = (id) => (id ? `${BASE}/api/media/${id}` : null);

export const CAT_COLORS = {
  pothole: '#d7c9ff',
  garbage: '#00a35c',
  streetlight: '#ffd400',
  waterlogging: '#2f5bff',
  footpath: '#ff7ac6',
  water_leak: '#00b8d9',
};
