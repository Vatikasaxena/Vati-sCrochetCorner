import axios from 'axios';
import { API_BASE } from './constants';

export function getSessionId() {
  let sid = localStorage.getItem('vcc_session_id');
  if (!sid) {
    sid = `vcc_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem('vcc_session_id', sid);
  }
  return sid;
}

const http = axios.create({
  baseURL: API_BASE,
  timeout: 20000,
});

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, token, isFormData = false } = options;
  const headers = {
    'x-session-id': getSessionId(),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (!isFormData && body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  try {
    const res = await http.request({
      url: path,
      method,
      headers,
      data: body,
    });
    return res.data;
  } catch (err) {
    const message =
      err?.response?.data?.message ||
      err?.response?.data?.errors?.[0]?.message ||
      err.message ||
      'Request failed';
    const error = new Error(message);
    error.status = err?.response?.status;
    error.data = err?.response?.data;
    throw error;
  }
}

export async function downloadProtectedFile(path, token, fallbackFilename) {
  const res = await http.get(path, {
    headers: { Authorization: `Bearer ${token}` },
    responseType: 'blob',
  });
  const blobUrl = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement('a');
  link.href = blobUrl;
  const disposition = res.headers['content-disposition'] || '';
  const match = disposition.match(/filename="([^"]+)"/);
  link.setAttribute('download', match?.[1] || fallbackFilename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
}
