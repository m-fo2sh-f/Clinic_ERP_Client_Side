import api, { clearTenantSession, csrfCookieURL } from './api';
import { leaveAllEchoChannels } from './echo';

export const getCsrfCookie = async () => {
  return await api.get(csrfCookieURL);
};

export const loginApi = async (email, password) => {
  await getCsrfCookie();
  const response = await api.post('/login', { email, password });
  return response.data;
};

export const exchangeImpersonationApi = async (code) => {
  await getCsrfCookie();
  const response = await api.post('/impersonation/exchange', { code });
  return response.data;
};

export const logoutApi = async () => {
  try {
    const isPlatform = window.location.pathname.startsWith('/platform');
    const endpoint = isPlatform ? '/platform/logout' : '/logout';
    try {
      const response = await api.post(endpoint);
      return response.data;
    } catch (err) {
      if (isPlatform) {
        const fallback = await api.post('/logout');
        return fallback.data;
      }
      throw err;
    }
  } finally {
    leaveAllEchoChannels();
    clearTenantSession();
  }
};

export const getMeApi = async () => {
  const isPlatform = window.location.pathname.startsWith('/platform');
  const endpoint = isPlatform ? '/platform/me' : '/me';
  try {
    const response = await api.get(endpoint);
    return response.data;
  } catch (err) {
    if (isPlatform && err.response?.status === 404) {
      const fallback = await api.get('/me');
      return fallback.data;
    }
    throw err;
  }
};
