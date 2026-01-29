<script setup lang="ts">
import { navigateTo } from 'nuxt/app';
import { onMounted } from 'vue';
import { useAuthStore } from '~~/stores/auth';

const authStore = useAuthStore();

onMounted(() => {
  authStore.loadAuth();
  if (authStore.isAuthenticated) {
    navigateTo('/tasks');
  } else {
    navigateTo('/login');
  }
});
</script>

<template>
  <div class="flex justify-center items-center h-screen">
    <p>Loading...</p>
  </div>
</template>