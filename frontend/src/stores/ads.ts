import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { adsApi } from '@/api';
import type { Ad, AdFilters, CreateAdData } from '@/types';

export const useAdsStore = defineStore('ads', () => {
  const ads = ref<Ad[]>([]);
  const currentAd = ref<Ad | null>(null);
  const myAds = ref<Ad[]>([]);
  const isLoading = ref(false);
  const filters = ref<AdFilters>({});
  const pagination = ref({
    page: 1,
    limit: 50,
    total: 0,
    totalPages: 0,
  });

  const activeAds = computed(() => ads.value.filter((ad) => ad.is_active));

  async function fetchAds(newFilters?: AdFilters, page = 1) {
    isLoading.value = true;
    try {
      if (newFilters) {
        filters.value = newFilters;
      }

      const result = await adsApi.getAll(filters.value, {
        page,
        limit: pagination.value.limit,
      });

      ads.value = result.ads;
      if (result.pagination) {
        pagination.value = result.pagination;
      }
    } catch (error) {
      console.error('Failed to fetch ads:', error);
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchAdById(id: string) {
    isLoading.value = true;
    try {
      currentAd.value = await adsApi.getById(id);
      return currentAd.value;
    } catch (error) {
      console.error('Failed to fetch ad:', error);
      return null;
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchMyAds() {
    isLoading.value = true;
    try {
      myAds.value = await adsApi.getMyAds();
    } catch (error) {
      console.error('Failed to fetch my ads:', error);
    } finally {
      isLoading.value = false;
    }
  }

  async function createAd(data: CreateAdData) {
    isLoading.value = true;
    try {
      const newAd = await adsApi.create(data);
      myAds.value.unshift(newAd);
      return newAd;
    } catch (error) {
      console.error('Failed to create ad:', error);
      throw error;
    } finally {
      isLoading.value = false;
    }
  }

  async function updateAd(id: string, data: Partial<CreateAdData>) {
    isLoading.value = true;
    try {
      const updatedAd = await adsApi.update(id, data);
      
      // Update in local state
      const index = myAds.value.findIndex((ad) => ad.id === id);
      if (index !== -1) {
        myAds.value[index] = updatedAd;
      }
      
      if (currentAd.value?.id === id) {
        currentAd.value = updatedAd;
      }
      
      return updatedAd;
    } catch (error) {
      console.error('Failed to update ad:', error);
      throw error;
    } finally {
      isLoading.value = false;
    }
  }

  async function deleteAd(id: string) {
    isLoading.value = true;
    try {
      await adsApi.delete(id);
      myAds.value = myAds.value.filter((ad) => ad.id !== id);
    } catch (error) {
      console.error('Failed to delete ad:', error);
      throw error;
    } finally {
      isLoading.value = false;
    }
  }

  function clearCurrentAd() {
    currentAd.value = null;
  }

  return {
    ads,
    currentAd,
    myAds,
    isLoading,
    filters,
    pagination,
    activeAds,
    fetchAds,
    fetchAdById,
    fetchMyAds,
    createAd,
    updateAd,
    deleteAd,
    clearCurrentAd,
  };
});

