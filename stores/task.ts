import { defineStore } from 'pinia';

export interface Task {
  id: string;
  title: string;
  status: 'TODO' | 'DONE';
  userId: string;
}

interface TaskState {
  tasks: Task[];
}

export const useTaskStore = defineStore('task', {
  state: (): TaskState => ({
    tasks: [],
  }),

  getters: {
    todoTasks: (state) => state.tasks.filter((t) => t.status === 'TODO'),
    doneTasks: (state) => state.tasks.filter((t) => t.status === 'DONE'),
  },

  actions: {
    setTasks(tasks: Task[]) {
      this.tasks = tasks;
    },

    addTask(task: Task) {
      this.tasks.unshift(task);
    },

    updateTask(id: string, updates: Partial<Task>) {
      const index = this.tasks.findIndex((t) => t.id === id);
      if (index !== -1) {
        this.tasks[index] = { ...this.tasks[index], ...updates } as Task;
      }
    },

    removeTask(id: string) {
      this.tasks = this.tasks.filter((t) => t.id !== id);
    },

    clearTasks() {
      this.tasks = [];
    },
  },
});