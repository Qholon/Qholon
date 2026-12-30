import { useAuth } from '@/lib/AuthContext';
import { ApiClient } from '@/lib/apiClient';

export const useApi = (): ApiClient => {
  const { accessToken, csrfToken } = useAuth();
  
  // Create a wrapper to automatically include auth tokens
  const client = new ApiClient();
  
  return {
    ...client,
    async get<T>(endpoint: string) {
      return (client as any).get<T>(endpoint, accessToken, csrfToken);
    },
    async post<T>(endpoint: string, body: any) {
      return (client as any).post<T>(endpoint, body, accessToken, csrfToken);
    },
    async put<T>(endpoint: string, body: any) {
      return (client as any).put<T>(endpoint, body, accessToken, csrfToken);
    },
    async patch<T>(endpoint: string, body: any) {
      return (client as any).patch<T>(endpoint, body, accessToken, csrfToken);
    },
    async delete<T>(endpoint: string) {
      return (client as any).delete<T>(endpoint, accessToken, csrfToken);
    },
  } as any;
};
