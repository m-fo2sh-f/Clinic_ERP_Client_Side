import api, { getAuthToken } from './api';

/**
 * Update user's preferred locale on the server in the background (non-blocking).
 */
export const updateUserLocaleApi = async (locale) => {
  const token = getAuthToken();
  if (!token) return null;

  try {
    const response = await api.patch('/profile/locale', { locale });
    return response.data;
  } catch (err) {
    // Non-blocking background sync: log warning but never throw to UI
    console.warn('Failed to sync locale to backend profile:', err?.response?.data || err?.message);
    return null;
  }
};
