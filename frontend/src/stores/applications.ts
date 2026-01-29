import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { applicationsApi } from '@/api';
import type { Application } from '@/types';

export const useApplicationsStore = defineStore('applications', () => {
  const incoming = ref<Application[]>([]);
  const outgoing = ref<Application[]>([]);
  const isLoading = ref(false);

  const pendingIncoming = computed(() =>
    incoming.value.filter((app) => app.status === 'pending')
  );

  const pendingOutgoing = computed(() =>
    outgoing.value.filter((app) => app.status === 'pending')
  );

  async function fetchIncoming() {
    isLoading.value = true;
    try {
      incoming.value = await applicationsApi.getIncoming();
    } catch (error) {
      console.error('Failed to fetch incoming applications:', error);
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchOutgoing() {
    isLoading.value = true;
    try {
      outgoing.value = await applicationsApi.getOutgoing();
    } catch (error) {
      console.error('Failed to fetch outgoing applications:', error);
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchAll() {
    await Promise.all([fetchIncoming(), fetchOutgoing()]);
  }

  async function createApplication(adId: string, message?: string) {
    isLoading.value = true;
    try {
      const application = await applicationsApi.create(adId, message);
      outgoing.value.unshift(application);
      return application;
    } catch (error) {
      console.error('Failed to create application:', error);
      throw error;
    } finally {
      isLoading.value = false;
    }
  }

  async function acceptApplication(id: string) {
    try {
      const updated = await applicationsApi.accept(id);
      const index = incoming.value.findIndex((app) => app.id === id);
      if (index !== -1) {
        incoming.value[index] = updated;
      }
      return updated;
    } catch (error) {
      console.error('Failed to accept application:', error);
      throw error;
    }
  }

  async function rejectApplication(id: string) {
    try {
      const updated = await applicationsApi.reject(id);
      const index = incoming.value.findIndex((app) => app.id === id);
      if (index !== -1) {
        incoming.value[index] = updated;
      }
      return updated;
    } catch (error) {
      console.error('Failed to reject application:', error);
      throw error;
    }
  }

  return {
    incoming,
    outgoing,
    isLoading,
    pendingIncoming,
    pendingOutgoing,
    fetchIncoming,
    fetchOutgoing,
    fetchAll,
    createApplication,
    acceptApplication,
    rejectApplication,
  };
});

