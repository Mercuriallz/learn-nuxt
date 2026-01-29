<script setup lang="ts">
import { ref } from 'vue'
import { useApi } from '../composables/useApi'
import { loginSchema, registerSchema } from '~~/utils/validation'
import { navigateTo } from 'nuxt/app'
import { useAuthStore } from '~~/stores/auth'




const { apiFetch } = useApi()
const authStore = useAuthStore()

const isLogin = ref(true)
const email = ref('')
const password = ref('')
const errors = ref<any>({})
const loading = ref(false)
const errorMessage = ref('')

const validateForm = () => {
  try {
    const schema = isLogin.value ? loginSchema : registerSchema
    schema.parse({ email: email.value, password: password.value })
    errors.value = {}
    return true
  } catch (e: any) {
    errors.value = e.flatten().fieldErrors
    return false
  }
}

const handleSubmit = async () => {
  errorMessage.value = ''
  
  if (!validateForm()) return

  loading.value = true
  
  try {
    const endpoint = isLogin.value ? '/auth/login' : '/auth/register'
    const data: any = await apiFetch(endpoint, {
      method: 'POST',
      body: { email: email.value, password: password.value },
    })

    if (isLogin.value) {
      authStore.setAuth(data.access_token, data.user)
      navigateTo('/tasks')
    } else {
      isLogin.value = true
      email.value = ''
      password.value = ''
    }
  } catch (e: any) {
    errorMessage.value = e.data?.message || 'An error occurred'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
      <h1 class="text-3xl font-bold text-gray-800 mb-2 text-center">
        {{ isLogin ? 'Welcome Back' : 'Create Account' }}
      </h1>
      <p class="text-gray-600 text-center mb-8">
        {{ isLogin ? 'Login to manage your tasks' : 'Register to get started' }}
      </p>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            v-model="email"
            type="email"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
            placeholder="you@example.com"
          />
          <p v-if="errors.email" class="text-red-500 text-sm mt-1">{{ errors.email[0] }}</p>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <input
            v-model="password"
            type="password"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
            placeholder="••••••••"
          />
          <p v-if="errors.password" class="text-red-500 text-sm mt-1">{{ errors.password[0] }}</p>
        </div>

        <p v-if="errorMessage" class="text-red-500 text-sm text-center">{{ errorMessage }}</p>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 font-medium"
        >
          {{ loading ? 'Loading...' : (isLogin ? 'Login' : 'Register') }}
        </button>
      </form>

      <div class="mt-6 text-center">
        <button
          @click="isLogin = !isLogin; errors = {}; errorMessage = ''"
          class="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
        >
          {{ isLogin ? "Don't have an account? Register" : 'Already have an account? Login' }}
        </button>
      </div>
    </div>
  </div>
</template>