import { navigateTo, useRuntimeConfig } from "nuxt/app";
import { useAuthStore } from "../../stores/auth";

export const useApi = () => {
  const config = useRuntimeConfig();
  const authStore = useAuthStore();

  const apiFetch = async (endpoint: string, options: any = {}) => {
    const headers: any = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (authStore.token) {
      headers.Authorization = `Bearer ${authStore.token}`;
    }

    try {
      const response = await $fetch(`${config.public.apiBase}${endpoint}`, {
        ...options,
        headers,
      });
      return response;
    } catch (error: any) {
      if (error.status === 401) {
        authStore.logout();
        navigateTo('/login');
      }
      throw error;
    }
  };

  return { apiFetch };
};