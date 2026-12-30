import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { getApiUrl } from '@/lib/env';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: string;
  organizationId: string;
}

export interface AuthContextType {
  user: AuthUser | null;
  accessToken: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    organizationName: string,
    organizationSlug: string,
  ) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
  csrfToken: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [csrfToken, setCsrfToken] = useState<string | null>(null);

  const API_URL = getApiUrl();

  // Initialize from session storage (safer than localStorage)
  useEffect(() => {
    const storedToken = sessionStorage.getItem('accessToken');
    const storedUser = sessionStorage.getItem('user');
    
    if (storedToken && storedUser) {
      try {
        setAccessToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch (err) {
        console.error('Failed to restore session:', err);
        sessionStorage.removeItem('accessToken');
        sessionStorage.removeItem('user');
      }
    }

    // Fetch CSRF token
    fetchCsrfToken();
  }, []);

  const fetchCsrfToken = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/auth/csrf`, {
        method: 'GET',
        credentials: 'include',
      });
      const token = response.headers.get('X-CSRF-Token');
      if (token) {
        setCsrfToken(token);
      }
    } catch (err) {
      console.error('Failed to fetch CSRF token:', err);
    }
  }, [API_URL]);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(csrfToken && { 'X-CSRF-Token': csrfToken }),
        },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Login failed');
      }

      const data = await response.json();
      
      // Store in sessionStorage (more secure than localStorage)
      // Tokens should ideally be in httpOnly cookies (handled by server)
      sessionStorage.setItem('accessToken', data.accessToken);
      sessionStorage.setItem('user', JSON.stringify(data.user));
      
      setAccessToken(data.accessToken);
      setUser(data.user);

      // Refresh CSRF token
      await fetchCsrfToken();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login error';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [API_URL, csrfToken, fetchCsrfToken]);

  const register = useCallback(
    async (
      email: string,
      password: string,
      firstName: string,
      lastName: string,
      organizationName: string,
      organizationSlug: string,
    ) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(csrfToken && { 'X-CSRF-Token': csrfToken }),
        },
        credentials: 'include',
        body: JSON.stringify({ email, password, firstName, lastName, organizationName, organizationSlug }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Registration failed');
      }

      const data = await response.json();
      sessionStorage.setItem('accessToken', data.accessToken);
      sessionStorage.setItem('user', JSON.stringify(data.user));
      
      setAccessToken(data.accessToken);
      setUser(data.user);

      // Refresh CSRF token
      await fetchCsrfToken();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Registration error';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  },
  [API_URL, csrfToken, fetchCsrfToken],
);

  const logout = useCallback(() => {
    setUser(null);
    setAccessToken(null);
    setCsrfToken(null);
    
    // Clear session storage
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('user');
    
    // Call logout endpoint to invalidate token on server
    fetch(`${API_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(csrfToken && { 'X-CSRF-Token': csrfToken }),
      },
    }).catch(err => console.error('Logout error:', err));
  }, [API_URL, csrfToken]);

  const refreshToken = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/auth/refresh-token`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(csrfToken && { 'X-CSRF-Token': csrfToken }),
        },
      });

      if (!response.ok) {
        throw new Error('Refresh failed');
      }

      const data = await response.json();
      sessionStorage.setItem('accessToken', data.accessToken);
      setAccessToken(data.accessToken);

      // Refresh CSRF token
      await fetchCsrfToken();
    } catch (err) {
      console.error('Token refresh failed:', err);
      logout();
      throw err;
    }
  }, [API_URL, csrfToken, fetchCsrfToken, logout]);

  return (
    <AuthContext.Provider value={{ user, accessToken, isLoading, error, login, register, logout, refreshToken, csrfToken }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
