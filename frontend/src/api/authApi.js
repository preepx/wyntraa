const API_BASE = import.meta.env.VITE_API_BASE || '/api/auth';

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const authApi = {
  register: (payload) => request('/register', { method: 'POST', body: payload }),
  verifyOtp: (payload) => request('/verify-otp', { method: 'POST', body: payload }),
  resendOtp: (payload) => request('/resend-otp', { method: 'POST', body: payload }),
  login: (payload) => request('/login', { method: 'POST', body: payload }),
  googleLogin: (payload) => request('/google', { method: 'POST', body: payload }),
  forgotPassword: (payload) => request('/forgot-password', { method: 'POST', body: payload }),
  resetPassword: (payload) => request('/reset-password', { method: 'POST', body: payload }),
  getMe: (token) => request('/me', { method: 'GET', token }),
};
