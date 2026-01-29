import { defineNuxtRouteMiddleware, navigateTo } from "nuxt/app";
import { useAuthStore } from "../../stores/auth";

export default defineNuxtRouteMiddleware((to, from) => {
  const authStore = useAuthStore();
  
  if (process.client) {
    authStore.loadAuth();
  }

  if (!authStore.isAuthenticated) {
    return navigateTo('/login');
  }
});