import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authApi } from '@/api';
import type { User } from '@/types';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const isLoading = ref(false);
  const isInitialized = ref(false);

  const isAuthenticated = computed(() => !!user.value);

  async function init() {
    if (isInitialized.value) return;

    isLoading.value = true;
    try {
      const initData = window.Telegram?.WebApp?.initData;

      if (initData) {
        user.value = await authApi.login(initData);
      }
    } catch (error) {
      console.error('Auth init error:', error);
    } finally {
      isLoading.value = false;
      isInitialized.value = true;
    }
  }

  async function refresh() {
    if (!isAuthenticated.value) return;

    try {
      user.value = await authApi.getMe();
    } catch (error) {
      console.error('Auth refresh error:', error);
    }
  }

  function logout() {
    user.value = null;
  }

  return {
    user,
    isLoading,
    isInitialized,
    isAuthenticated,
    init,
    refresh,
    logout,
  };
});

