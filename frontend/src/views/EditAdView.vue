<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AdForm from '@/components/ads/AdForm.vue';
import Button from '@/components/ui/Button.vue';
import Loader from '@/components/ui/Loader.vue';
import { useAdsStore } from '@/stores';
import type { CreateAdData } from '@/types';

const route = useRoute();
const router = useRouter();
const adsStore = useAdsStore();
const isSubmitting = ref(false);

// Convert Ad to CreateAdData (null -> undefined)
const initialFormData = computed((): Partial<CreateAdData> | undefined => {
  const ad = adsStore.currentAd;
  if (!ad) return undefined;
  
  return {
    type: ad.type,
    title: ad.title,
    description: ad.description || undefined,
    price: ad.price || undefined,
    date_from: ad.date_from || undefined,
    date_to: ad.date_to || undefined,
    dog_size: ad.dog_size || undefined,
    experience: ad.experience || undefined,
    conditions: ad.conditions || undefined,
    pet_features: ad.pet_features || undefined,
    latitude: ad.latitude || undefined,
    longitude: ad.longitude || undefined,
    address: ad.address || undefined,
    photos: ad.photos,
  };
});

async function loadAd() {
  const id = route.params.id as string;
  await adsStore.fetchAdById(id);
}

async function handleSubmit(data: CreateAdData) {
  if (!adsStore.currentAd) return;
  
  isSubmitting.value = true;
  try {
    await adsStore.updateAd(adsStore.currentAd.id, data);
    
    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.notificationOccurred('success');
    }
    
    router.back();
  } catch (error) {
    console.error('Failed to update ad:', error);
  } finally {
    isSubmitting.value = false;
  }
}

async function handleDelete() {
  if (!adsStore.currentAd) return;
  
  window.Telegram?.WebApp?.showConfirm(
    'Вы уверены, что хотите удалить это объявление?',
    async (confirmed) => {
      if (confirmed) {
        try {
          await adsStore.deleteAd(adsStore.currentAd!.id);
          router.push('/ads');
        } catch (error) {
          console.error('Failed to delete ad:', error);
        }
      }
    }
  );
}

onMounted(() => {
  loadAd();
  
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
        <h1 class="text-xl font-bold text-gray-900">Редактирование</h1>
      </div>
    </header>

    <Loader v-if="adsStore.isLoading" class="py-12" />

    <!-- Form -->
    <div v-else-if="adsStore.currentAd && initialFormData" class="p-4">
      <AdForm
        :initial-data="initialFormData"
        :loading="isSubmitting"
        submit-label="Сохранить изменения"
        @submit="handleSubmit"
      />

      <!-- Delete button -->
      <div class="mt-6 pt-6 border-t border-gray-200">
        <Button
          variant="danger"
          full-width
          @click="handleDelete"
        >
          🗑️ Удалить объявление
        </Button>
      </div>
    </div>
  </div>
</template>

