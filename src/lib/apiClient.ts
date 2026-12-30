import { useAuth } from '@/lib/AuthContext';
import { getApiUrl, getApiTimeout } from '@/lib/env';

export const API_URL = getApiUrl();
export const API_TIMEOUT = getApiTimeout();

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  statusCode?: number;
  error?: string;
}

class ApiClient {
  private baseUrl = API_URL;
  private timeout = API_TIMEOUT;
  private retryAttempts = 3;
  private retryDelay = 1000;

  private getHeaders(token?: string, csrfToken?: string): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      'X-Request-ID': this.generateRequestId(),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(csrfToken && { 'X-CSRF-Token': csrfToken }),
    };
  }

  private generateRequestId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private async withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
    return Promise.race([
      promise,
      new Promise<T>((_, reject) =>
        setTimeout(() => reject(new Error('Request timeout')), ms),
      ),
    ]);
  }

  private async withRetry<T>(
    fn: () => Promise<T>,
    attempt = 0,
  ): Promise<T> {
    try {
      return await fn();
    } catch (error) {
      if (attempt < this.retryAttempts && this.isRetryableError(error)) {
        await new Promise(resolve =>
          setTimeout(resolve, this.retryDelay * Math.pow(2, attempt)),
        );
        return this.withRetry(fn, attempt + 1);
      }
      throw error;
    }
  }

  private isRetryableError(error: any): boolean {
    return error?.status === 408 || error?.status === 429 || error?.status >= 500;
  }

  async request<T>(
    endpoint: string,
    options: {
      method?: string;
      body?: any;
      token?: string;
      csrfToken?: string;
    } = {},
  ): Promise<T> {
    const { method = 'GET', body, token, csrfToken } = options;
    const url = `${this.baseUrl}${endpoint}`;

    const fetchOptions: RequestInit = {
      method,
      headers: this.getHeaders(token, csrfToken),
      credentials: 'include',
    };

    if (body) {
      fetchOptions.body = JSON.stringify(body);
    }

    return this.withRetry(async () => {
      const response = await this.withTimeout(
        fetch(url, fetchOptions),
        this.timeout,
      );

      // Handle rate limiting
      const remaining = response.headers.get('X-RateLimit-Remaining');
      if (remaining) {
        console.debug(`Remaining requests: ${remaining}`);
      }

      if (!response.ok) {
        const error = await response.json().catch(() => ({
          message: response.statusText,
        }));

        const apiError = new Error(error.message || `API error: ${response.status}`) as any;
        apiError.status = response.status;
        apiError.data = error;
        throw apiError;
      }

      return response.json();
    });
  }

  get<T>(endpoint: string, token?: string, csrfToken?: string) {
    return this.request<T>(endpoint, { method: 'GET', token, csrfToken });
  }

  post<T>(endpoint: string, body: any, token?: string, csrfToken?: string) {
    return this.request<T>(endpoint, { method: 'POST', body, token, csrfToken });
  }

  put<T>(endpoint: string, body: any, token?: string, csrfToken?: string) {
    return this.request<T>(endpoint, { method: 'PUT', body, token, csrfToken });
  }

  delete<T>(endpoint: string, token?: string) {
    return this.request<T>(endpoint, { method: 'DELETE', token });
  }
}

export const apiClient = new ApiClient();

// React Hook for API calls with auth
export const useApi = () => {
  const { accessToken } = useAuth();

  return {
    get: <T,>(endpoint: string) => apiClient.get<T>(endpoint, accessToken),
    post: <T,>(endpoint: string, body: any) => apiClient.post<T>(endpoint, body, accessToken),
    put: <T,>(endpoint: string, body: any) => apiClient.put<T>(endpoint, body, accessToken),
    delete: <T,>(endpoint: string) => apiClient.delete<T>(endpoint, accessToken),
  };
};
