import axios from 'axios';

// 1. Determine Base URL dynamically based on current subdomain/hostname
const hostname = window.location.hostname || 'localhost';
const protocol = window.location.protocol === 'https:' ? 'https:' : 'http:';
const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';

// Subdomain check: if not localhost/127.0.0.1 and not central platform subdomains (platform., admin.)
const isSubdomain = !isLocal && !hostname.startsWith('platform.') && !hostname.startsWith('admin.');

// Dynamic API port (default 8000 for local Laravel backend)
const apiPort = import.meta.env.VITE_API_PORT || '8000';
const originBase = `${protocol}//${hostname}:${apiPort}`;

const baseURL = `${originBase}/api/v1`;
export const csrfCookieURL = `${originBase}/sanctum/csrf-cookie`;
export const getTenantStorageKey = (key) => `tenant_${hostname}_${key}`;

export const clearTenantSession = () => {
  // مسح مفاتيح الفرع المعزولة للعيادة الحالية
  localStorage.removeItem(getTenantStorageKey('active_branch_id'));
  localStorage.removeItem('active_branch_id');

  // تنظيف وقائي لأي مفاتيح توكن قديمة من نسخ سابقة
  localStorage.removeItem(getTenantStorageKey('token'));
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

const api = axios.create({
  baseURL,
  withCredentials: true, // Required: send HttpOnly session cookie + CSRF cookie
  withXSRFToken: true, // Required across localhost/subdomain dev ports (:5173 -> :8000)
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request Interceptor: pass active branch ID and Accept-Language cleanly (no Bearer token in localStorage)
api.interceptors.request.use(
  (config) => {
    const activeBranchId =
      localStorage.getItem(getTenantStorageKey('active_branch_id')) ||
      localStorage.getItem('active_branch_id');

    if (activeBranchId) {
      config.headers['X-Branch-ID'] = activeBranchId;
    }

    // 🌐 Dynamic Language Injection on every request
    const currentLocale = localStorage.getItem('healios_locale') || 'ar';
    config.headers['Accept-Language'] = currentLocale;

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: handle CSRF expiry (419), session expiry (401), branch errors (403), and feedback
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response) {
      const { status, data } = error.response;

      // 419 CSRF Token Mismatch -> refresh CSRF cookie once and replay request seamlessly
      if (status === 419 && error.config && !error.config._csrfRetried) {
        error.config._csrfRetried = true;
        try {
          await axios.get(csrfCookieURL, { withCredentials: true });
          return api.request(error.config);
        } catch {
          // Fall through to normal error handling if CSRF refresh fails
        }
      }

      let humanMessage = data?.message;

      // 401 Unauthorized
      if (status === 401) {
        clearTenantSession();
        humanMessage = humanMessage || 'انتهت صلاحية الجلسة، يرجى تسجيل الدخول مرة أخرى.';
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
      // 403 Forbidden / Branch IDOR
      else if (status === 403) {
        humanMessage = humanMessage || 'عذراً، ليس لديك صلاحية للوصول إلى هذا السجل أو هذا الفرع.';
        if (
          data?.code === 'TENANT_ACCESS_DENIED' ||
          data?.code === 'TENANT_BRANCH_UNASSIGNED' ||
          data?.code === 'ACCOUNT_DISABLED' ||
          data?.code === 'TENANT_SUSPENDED'
        ) {
          clearTenantSession();
          if (window.location.pathname !== '/login') {
            window.location.href = '/login';
          }
        } else if (data?.error_code === 'BRANCH_ACCESS_DENIED') {
          localStorage.removeItem(getTenantStorageKey('active_branch_id'));
          localStorage.removeItem('active_branch_id');
        }
      }
      // 409 Conflict
      else if (status === 409) {
        humanMessage = humanMessage || 'لديك كشف مفتوح بالفعل أو تعارض في العملية، يرجى التحقق.';
      }
      // 422 Unprocessable Content
      else if (status === 422) {
        humanMessage = humanMessage || 'بيانات الإدخال غير صالحة أو غير مكتملة.';
      }
      // 500 Internal Server Error
      else if (status >= 500) {
        humanMessage = humanMessage || 'حدث خطأ غير متوقع في الخادم، تم تسجيل المشكلة وجارٍ التعامل معها.';
      }

      error.userMessage = humanMessage;

      // Dispatch global custom event for notification handling
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('app:api-error', {
            detail: {
              status,
              message: humanMessage,
              errorCode: data?.error_code || data?.code,
              details: data?.details || [],
            },
          })
        );
      }
    }

    return Promise.reject(error);
  }
);

export { isSubdomain, hostname };
export default api;
