<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import MapComponent from '@/components/map/MapView.vue';
import FilterPanel from '@/components/filters/FilterPanel.vue';
import AdCard from '@/components/ads/AdCard.vue';
import Loader from '@/components/ui/Loader.vue';
import { useAdsStore } from '@/stores';
import type { Ad, AdFilters } from '@/types';

const router = useRouter();
const adsStore = useAdsStore();

const filters = ref<AdFilters>({});
const showList = ref(false);
const selectedAd = ref<Ad | null>(null);

onMounted(async () => {
  await adsStore.fetchAds();
});

async function handleFilterApply() {
  await adsStore.fetchAds(filters.value);
}

function handleFilterReset() {
  filters.value = {};
  adsStore.fetchAds({});
}

function handleMarkerClick(ad: Ad) {
  selectedAd.value = ad;
}

function goToAdDetail(ad: Ad) {
  router.push(`/ads/${ad.id}`);
}

function toggleView() {
  showList.value = !showList.value;
}
</script>

<template>
  <div class="h-screen flex flex-col">
    <!-- Filter Panel -->
    <div class="absolute top-2 left-2 right-2 z-[1000]">
      <FilterPanel
        v-model="filters"
        @apply="handleFilterApply"
        @reset="handleFilterReset"
      />
    </div>

    <!-- Map / List Toggle -->
    <button
      @click="toggleView"
      class="absolute top-[140px] right-3 z-[1000] bg-white px-4 py-2 rounded-full shadow-lg font-medium text-sm hover:bg-gray-50 transition-colors"
    >
      {{ showList ? '🗺️ Карта' : '📋 Список' }}
    </button>

    <!-- Loading -->
    <Loader v-if="adsStore.isLoading" full-screen />

    <!-- Map View -->
    <div v-show="!showList" class="flex-1 pb-20 overflow-hidden">
      <MapComponent
        :ads="adsStore.activeAds"
        @marker-click="handleMarkerClick"
      />
    </div>

    <!-- List View -->
    <div
      v-show="showList"
      class="flex-1 overflow-auto pt-[180px] pb-4 px-4 space-y-3"
    >
      <div v-if="adsStore.activeAds.length === 0" class="text-center py-12 text-gray-500">
        <span class="text-5xl mb-4 block">🔍</span>
        <p>Объявления не найдены</p>
        <p class="text-sm mt-1">Попробуйте изменить фильтры</p>
      </div>
      
      <AdCard
        v-for="ad in adsStore.activeAds"
        :key="ad.id"
        :ad="ad"
      />
    </div>

    <!-- Selected Ad Preview -->
    <transition name="slide-up">
      <div
        v-if="selectedAd && !showList"
        class="absolute bottom-20 left-4 right-4 z-[1000]"
      >
        <div
          @click="goToAdDetail(selectedAd)"
          class="bg-white rounded-2xl shadow-xl p-4 cursor-pointer hover:shadow-2xl transition-shadow"
        >
          <div class="flex items-center justify-between mb-2">
            <span
              class="text-xs font-medium px-2 py-0.5 rounded-full"
              :class="[
                selectedAd.type === 'looking'
                  ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-green-100 text-green-700'
              ]"
            >
              {{ selectedAd.type === 'looking' ? 'Ищу передержку' : 'Предлагаю передержку' }}
            </span>
            <button
              @click.stop="selectedAd = null"
              class="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
          <h3 class="font-semibold text-gray-900 mb-1">{{ selectedAd.title }}</h3>
          <div class="flex items-center justify-between">
            <span v-if="selectedAd.price" class="text-primary-600 font-bold">
              {{ selectedAd.price.toLocaleString('ru-RU') }} ₽/день
            </span>
            <span class="text-sm text-primary-500">Подробнее →</span>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
  transform: translateY(20px);
}
</style>

