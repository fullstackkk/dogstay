<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import AdCard from '@/components/ads/AdCard.vue';
import Button from '@/components/ui/Button.vue';
import Loader from '@/components/ui/Loader.vue';
import EmptyState from '@/components/ui/EmptyState.vue';
import { useAdsStore, useAuthStore } from '@/stores';

const router = useRouter();
const adsStore = useAdsStore();
const authStore = useAuthStore();

onMounted(async () => {
  if (authStore.isAuthenticated) {
    await adsStore.fetchMyAds();
  }
});

function createAd() {
  router.push('/ads/create');
}
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white border-b border-gray-200 px-4 py-4 sticky top-0 z-10">
      <div class="flex items-center justify-between">
        <h1 class="text-xl font-bold text-gray-900">Мои объявления</h1>
        <Button size="sm" @click="createAd">
          + Создать
        </Button>
      </div>
    </header>

    <!-- Loading -->
    <Loader v-if="adsStore.isLoading" class="py-12" />

    <!-- Content -->
    <div v-else class="p-4 space-y-3">
      <!-- Not authenticated -->
      <EmptyState
        v-if="!authStore.isAuthenticated"
        icon="🔐"
        title="Авторизуйтесь"
        description="Для просмотра своих объявлений необходимо войти через Telegram"
      />

      <!-- Empty state -->
      <EmptyState
        v-else-if="adsStore.myAds.length === 0"
        icon="📝"
        title="Пока нет объявлений"
        description="Создайте своё первое объявление, чтобы найти ситтера или предложить свои услуги"
      >
        <Button @click="createAd">Создать объявление</Button>
      </EmptyState>

      <!-- Ads list -->
      <template v-else>
        <div class="mb-4 text-sm text-gray-500">
          Всего: {{ adsStore.myAds.length }}
        </div>
        
        <AdCard
          v-for="ad in adsStore.myAds"
          :key="ad.id"
          :ad="ad"
        />
      </template>
    </div>
  </div>
</template>

