import axios from 'axios';

export const api = axios.create({
  baseURL: `${(import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '')}/api`,
});

api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('sl_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch { /* storage unavailable */ }
  return config;
});

export const errMsg = (e) =>
  e?.response?.data?.message ||
  (e?.code === 'ERR_NETWORK' ? 'Cannot reach the server. Check your connection and try again.' : e?.message) ||
  'Something went wrong. Try again.';

export async function downloadResume(path, fallbackName = 'resume.pdf') {
  const { data } = await api.get(path, { responseType: 'blob' });
  const url = URL.createObjectURL(data);
  const a = document.createElement('a');
  a.href = url;
  a.download = fallbackName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
