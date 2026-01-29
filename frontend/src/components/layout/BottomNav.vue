<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useApplicationsStore } from '@/stores';

const route = useRoute();
const router = useRouter();
const applicationsStore = useApplicationsStore();

const navItems = [
  { name: 'map', path: '/', icon: '🗺️', label: 'Карта' },
  { name: 'my-ads', path: '/ads', icon: '📝', label: 'Мои объявления' },
  { name: 'applications', path: '/applications', icon: '📬', label: 'Заявки' },
  { name: 'profile', path: '/profile', icon: '👤', label: 'Профиль' },
];

const pendingCount = computed(() => applicationsStore.pendingIncoming.length);

function navigate(path: string) {
  if (window.Telegram?.WebApp?.HapticFeedback) {
    window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
  }
  router.push(path);
}
</script>

<template>
  <nav class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-bottom z-[9999] shadow-lg">
    <div class="flex justify-around items-center h-16 px-2">
      <button
        v-for="item in navItems"
        :key="item.name"
        @click="navigate(item.path)"
        type="button"
        class="flex flex-col items-center justify-center flex-1 h-full relative transition-colors min-w-0"
        :class="[
          route.path === item.path || route.path.startsWith(item.path + '/')
            ? 'text-primary-600'
            : 'text-gray-600'
        ]"
      >
        <span class="text-2xl mb-0.5 leading-none">{{ item.icon }}</span>
        <span class="text-[10px] font-medium leading-tight text-center">{{ item.label }}</span>
        
        <!-- Badge for pending applications -->
        <span
          v-if="item.name === 'applications' && pendingCount > 0"
          class="absolute top-0.5 right-1/4 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1"
        >
          {{ pendingCount > 9 ? '9+' : pendingCount }}
        </span>
      </button>
    </div>
  </nav>
</template>

