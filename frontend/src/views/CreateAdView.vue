<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import AdForm from '@/components/ads/AdForm.vue';
import { useAdsStore } from '@/stores';
import type { CreateAdData } from '@/types';

const router = useRouter();
const adsStore = useAdsStore();
const isSubmitting = ref(false);

async function handleSubmit(data: CreateAdData) {
  isSubmitting.value = true;
  try {
    const ad = await adsStore.createAd(data);
    
    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.notificationOccurred('success');
    }
    
    router.push(`/ads/${ad.id}`);
  } catch (error) {
    console.error('Failed to create ad:', error);
  } finally {
    isSubmitting.value = false;
  }
}

// Setup back button
onMounted(() => {
  if (window.Telegram?.WebApp?.BackButton) {
    window.Telegram.WebApp.BackButton.show();
    window.Telegram.WebApp.BackButton.onClick(() => router.back());
  }
});

onUnmounted(() => {
  if (window.Telegram?.WebApp?.BackButton) {
    window.Telegram.WebApp.BackButton.hide();
  }
});
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white border-b border-gray-200 px-4 py-4 sticky top-0 z-10">
      <div class="flex items-center gap-3">
        <button @click="router.back()" class="text-xl">←</button>
        <h1 class="text-xl font-bold text-gray-900">Новое объявление</h1>
      </div>
    </header>

    <!-- Form -->
    <div class="p-4">
      <AdForm
        :loading="isSubmitting"
        submit-label="Опубликовать"
        @submit="handleSubmit"
      />
    </div>
  </div>
</template>

