// Pembungkus fetch: otomatis menambah token JWT dan melempar Error berisi pesan dari server.
const API_URL = '/api';
const TOKEN_KEY = 'invenpro_token';

export const ambilToken = () => localStorage.getItem(TOKEN_KEY);
export const simpanToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const hapusToken = () => localStorage.removeItem(TOKEN_KEY);

let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

export async function api(path, { method = 'GET', body, formData } = {}) {
  const headers = {};
  const token = ambilToken();
  if (token) headers.Authorization = 'Bearer ' + token;
  const opts = { method, headers };
  if (formData) {
    opts.body = formData;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(API_URL + path, opts);
  } catch {
    throw new Error('Tidak dapat terhubung ke server.');
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token && path !== '/auth/login') {
    hapusToken();
    onUnauthorized();
  }
  if (!res.ok) throw new Error(data.message || 'Terjadi kesalahan pada server.');
  return data;
}

export const authApi = {
  login: (email, password) => api('/auth/login', { method: 'POST', body: { email, password } }),
  me: () => api('/auth/me'),
  logout: () => api('/auth/logout', { method: 'POST' })
};

export const barangApi = {
  list: () => api('/barang'),
  create: (body) => api('/barang', { method: 'POST', body }),
  update: (id, body) => api('/barang/' + encodeURIComponent(id), { method: 'PUT', body }),
  remove: (id) => api('/barang/' + encodeURIComponent(id), { method: 'DELETE' }),
  upload: (file) => {
    const formData = new FormData();
    formData.append('foto', file);
    return api('/upload', { method: 'POST', formData });
  }
};

export const transaksiApi = {
  list: (limit) => api('/transaksi' + (limit ? `?limit=${limit}` : '')),
  create: (body) => api('/transaksi', { method: 'POST', body })
};

export const distributorApi = {
  list: () => api('/distributors'),
  create: (body) => api('/distributors', { method: 'POST', body }),
  remove: (id) => api('/distributors/' + encodeURIComponent(id), { method: 'DELETE' })
};

export const peminjamanApi = {
  list: () => api('/peminjaman'),
  create: (body) => api('/peminjaman', { method: 'POST', body }),
  kembali: (id, body) => api(`/peminjaman/${encodeURIComponent(id)}/kembali`, { method: 'POST', body })
};

export const userApi = {
  list: () => api('/users'),
  ubahRole: (id, role) => api('/users/' + encodeURIComponent(id) + '/role', { method: 'PATCH', body: { role } })
};

export const activityApi = { list: () => api('/activity') };
