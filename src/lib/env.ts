// Environment configuration for frontend
export const getApiUrl = (): string => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  
  // Default based on environment
  if (typeof window !== 'undefined') {
    const protocol = window.location.protocol;
    const hostname = window.location.hostname;
    const isDev = hostname === 'localhost' || hostname === '127.0.0.1';
    
    if (isDev) {
      return 'http://localhost:4000/api';
    }
    
    // Production: use same domain
    return `${protocol}//${hostname}/api`;
  }
  
  return 'http://localhost:4000/api';
};

export const getApiTimeout = (): number => {
  return parseInt(import.meta.env.VITE_API_TIMEOUT || '30000');
};

export const isProduction = (): boolean => {
  return import.meta.env.VITE_ENV === 'production' || import.meta.env.PROD;
};

export const isHttpsEnabled = (): boolean => {
  return import.meta.env.VITE_ENABLE_HTTPS === 'true' || isProduction();
};

export const getCookieSecureFlag = (): boolean => {
  return import.meta.env.VITE_COOKIE_SECURE === 'true' || isProduction();
};

export const getCookieSameSite = (): 'Strict' | 'Lax' | 'None' => {
  const value = import.meta.env.VITE_COOKIE_SAME_SITE || 'Lax';
  return value as 'Strict' | 'Lax' | 'None';
};
