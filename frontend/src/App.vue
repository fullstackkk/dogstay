<script setup lang="ts">
import { onMounted } from 'vue';
import { RouterView } from 'vue-router';
import BottomNav from '@/components/layout/BottomNav.vue';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

onMounted(async () => {
  await authStore.init();
});
</script>

<template>
  <div class="min-h-screen flex flex-col bg-telegram-bg">
    <main class="flex-1 pb-20">
      <RouterView v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </RouterView>
    </main>
    <BottomNav />
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

