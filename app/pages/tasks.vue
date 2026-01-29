<script setup lang="ts">

import { ref } from 'vue';
import { useApi } from '../composables/useApi';

import { navigateTo, useAsyncData } from 'nuxt/app';
import { taskSchema } from '~~/utils/validation';
import { useAuthStore } from '~~/stores/auth';
import { useTaskStore, type Task } from '~~/stores/task'


const { apiFetch } = useApi();
const authStore = useAuthStore();
const taskStore = useTaskStore();

const newTaskTitle = ref('');
const errors = ref<any>({});
const loading = ref(false);

// SSR: Fetch tasks on server
const { data: initialTasks } = await useAsyncData('tasks', async () => {
  try {
    const tasks = await apiFetch('/tasks');
    return tasks;
  } catch {
    return [];
  }
});

if (initialTasks.value) {
  taskStore.setTasks(initialTasks.value as Task[]);
}

const validateTask = () => {
  try {
    taskSchema.parse({ title: newTaskTitle.value });
    errors.value = {};
    return true;
  } catch (e: any) {
    errors.value = e.flatten().fieldErrors;
    return false;
  }
};

const createTask = async () => {
  if (!validateTask()) return;

  loading.value = true;
  try {
    const task = await apiFetch('/tasks', {
      method: 'POST',
      body: { title: newTaskTitle.value },
    });
    taskStore.addTask(task as Task);
    newTaskTitle.value = '';
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
};

const toggleStatus = async (task: Task) => {
  const newStatus = task.status === 'TODO' ? 'DONE' : 'TODO';
  try {
    await apiFetch(`/tasks/${task.id}`, {
      method: 'PATCH',
      body: { status: newStatus },
    });
    taskStore.updateTask(task.id, { status: newStatus });
  } catch (e) {
    console.error(e);
  }
};

const deleteTask = async (id: string) => {
  try {
    await apiFetch(`/tasks/${id}`, { method: 'DELETE' });
    taskStore.removeTask(id);
  } catch (e) {
    console.error(e);
  }
};

const handleLogout = () => {
  authStore.logout();
  taskStore.clearTasks();
  navigateTo('/login');
};
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <nav class="bg-white shadow-sm border-b">
      <div class="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
        <h1 class="text-2xl font-bold text-gray-800">My Tasks</h1>
        <div class="flex items-center gap-4">
          <span class="text-sm text-gray-600">{{ authStore.user?.email }}</span>
          <button
            @click="handleLogout"
            class="text-sm text-red-600 hover:text-red-700 font-medium"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>

    <div class="max-w-4xl mx-auto px-4 py-8">
      <div class="bg-white rounded-xl shadow-sm p-6 mb-6">
        <form @submit.prevent="createTask" class="flex gap-3">
          <div class="flex-1">
            <input
              v-model="newTaskTitle"
              type="text"
              placeholder="What needs to be done?"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            />
            <p v-if="errors.title" class="text-red-500 text-sm mt-1">{{ errors.title[0] }}</p>
          </div>
          <button
            type="submit"
            :disabled="loading"
            class="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 font-medium"
          >
            Add
          </button>
        </form>
      </div>

      <div class="space-y-4">
        <div class="bg-white rounded-xl shadow-sm p-6">
          <h2 class="text-lg font-semibold text-gray-700 mb-4">
            To Do ({{ taskStore.todoTasks.length }})
          </h2>
          <div v-if="taskStore.todoTasks.length === 0" class="text-gray-400 text-center py-4">
            No tasks yet
          </div>
          <div v-else class="space-y-2">
            <div
              v-for="task in taskStore.todoTasks"
              :key="task.id"
              class="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
            >
              <button
                @click="toggleStatus(task)"
                class="w-5 h-5 border-2 border-gray-300 rounded hover:border-indigo-500"
              />
              <span class="flex-1 text-gray-700">{{ task.title }}</span>
              <button
                @click="deleteTask(task.id)"
                class="text-red-500 hover:text-red-700 text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-sm p-6">
          <h2 class="text-lg font-semibold text-gray-700 mb-4">
            Done ({{ taskStore.doneTasks.length }})
          </h2>
          <div v-if="taskStore.doneTasks.length === 0" class="text-gray-400 text-center py-4">
            No completed tasks
          </div>
          <div v-else class="space-y-2">
            <div
              v-for="task in taskStore.doneTasks"
              :key="task.id"
              class="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
            >
              <button
                @click="toggleStatus(task)"
                class="w-5 h-5 bg-green-500 border-2 border-green-500 rounded flex items-center justify-center"
              >
                <svg class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                </svg>
              </button>
              <span class="flex-1 text-gray-400 line-through">{{ task.title }}</span>
              <button
                @click="deleteTask(task.id)"
                class="text-red-500 hover:text-red-700 text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>