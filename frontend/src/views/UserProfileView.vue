<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Card from '@/components/ui/Card.vue';
import Button from '@/components/ui/Button.vue';
import Rating from '@/components/ui/Rating.vue';
import Loader from '@/components/ui/Loader.vue';
import AdCard from '@/components/ads/AdCard.vue';
import { usersApi } from '@/api';
import type { User, Ad, Review } from '@/types';

const route = useRoute();
const router = useRouter();

const user = ref<User | null>(null);
const ads = ref<Ad[]>([]);
const reviews = ref<Review[]>([]);
const isLoading = ref(true);
const activeTab = ref<'ads' | 'reviews'>('ads');

async function loadData() {
  const userId = route.params.id as string;
  isLoading.value = true;
  
  try {
    const [userData, userAds, userReviews] = await Promise.all([
      usersApi.getById(userId),
      usersApi.getUserAds(userId),
      usersApi.getUserReviews(userId),
    ]);
    
    user.value = userData;
    ads.value = userAds;
    reviews.value = userReviews;
  } catch (error) {
    console.error('Failed to load user data:', error);
  } finally {
    isLoading.value = false;
  }
}

function openTelegram() {
  if (user.value?.username) {
    window.Telegram?.WebApp?.openTelegramLink(`https://t.me/${user.value.username}`);
  }
}

onMounted(() => {
  loadData();
  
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
        <h1 class="text-xl font-bold text-gray-900">Профиль</h1>
      </div>
    </header>

    <Loader v-if="isLoading" class="py-12" />

    <div v-else-if="user" class="p-4 space-y-4">
      <!-- User Info -->
      <Card>
        <div class="flex items-center gap-4 mb-4">
          <img
            v-if="user.photo_url"
            :src="user.photo_url"
            class="w-16 h-16 rounded-full object-cover"
          />
          <div v-else class="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center text-2xl">
            👤
          </div>
          <div class="flex-1">
            <h2 class="text-lg font-bold text-gray-900">
              {{ user.first_name }} {{ user.last_name || '' }}
            </h2>
            <p v-if="user.username" class="text-gray-500">@{{ user.username }}</p>
          </div>
        </div>

        <!-- Rating -->
        <div class="flex items-center gap-3 mb-4 p-3 bg-gray-50 rounded-xl">
          <Rating :value="user.rating || 0" />
          <span class="text-sm text-gray-500">
            {{ user.reviews_count }} {{ user.reviews_count === 1 ? 'отзыв' : 'отзывов' }}
          </span>
        </div>

        <!-- Contact Button -->
        <Button
          v-if="user.username"
          variant="primary"
          full-width
          @click="openTelegram"
        >
          💬 Написать в Telegram
        </Button>
      </Card>

      <!-- Tabs -->
      <div class="flex gap-2">
        <button
          @click="activeTab = 'ads'"
          class="flex-1 py-2 px-4 rounded-xl text-sm font-medium transition-colors"
          :class="[
            activeTab === 'ads'
              ? 'bg-primary-500 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-50'
          ]"
        >
          Объявления ({{ ads.length }})
        </button>
        <button
          @click="activeTab = 'reviews'"
          class="flex-1 py-2 px-4 rounded-xl text-sm font-medium transition-colors"
          :class="[
            activeTab === 'reviews'
              ? 'bg-primary-500 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-50'
          ]"
        >
          Отзывы ({{ reviews.length }})
        </button>
      </div>

      <!-- Ads Tab -->
      <div v-if="activeTab === 'ads'" class="space-y-3">
        <div v-if="ads.length === 0" class="text-center py-8 text-gray-500">
          <span class="text-4xl mb-2 block">📝</span>
          <p>Нет объявлений</p>
        </div>
        <AdCard v-for="ad in ads" :key="ad.id" :ad="ad" />
      </div>

      <!-- Reviews Tab -->
      <div v-else class="space-y-3">
        <div v-if="reviews.length === 0" class="text-center py-8 text-gray-500">
          <span class="text-4xl mb-2 block">⭐</span>
          <p>Нет отзывов</p>
        </div>
        
        <Card v-for="review in reviews" :key="review.id">
          <div class="flex items-center gap-2 mb-2">
            <Rating :value="review.rating" size="sm" :show-value="false" />
            <span class="text-sm font-medium text-gray-900">
              {{ review.author?.first_name || 'Аноним' }}
            </span>
          </div>
          <p v-if="review.text" class="text-gray-600">
            {{ review.text }}
          </p>
        </Card>
      </div>
    </div>
  </div>
</template>

