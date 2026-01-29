<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import Card from '@/components/ui/Card.vue';
import Badge from '@/components/ui/Badge.vue';
import Button from '@/components/ui/Button.vue';
import Loader from '@/components/ui/Loader.vue';
import EmptyState from '@/components/ui/EmptyState.vue';
import { useApplicationsStore, useAuthStore } from '@/stores';
import type { Application } from '@/types';

const router = useRouter();
const applicationsStore = useApplicationsStore();
const authStore = useAuthStore();

const activeTab = ref<'incoming' | 'outgoing'>('incoming');

onMounted(async () => {
  if (authStore.isAuthenticated) {
    await applicationsStore.fetchAll();
  }
});

function getStatusBadge(status: Application['status']) {
  const config = {
    pending: { label: 'На рассмотрении', variant: 'warning' as const },
    accepted: { label: 'Принята', variant: 'success' as const },
    rejected: { label: 'Отклонена', variant: 'danger' as const },
  };
  return config[status];
}

function formatDate(dateStr: string) {
  return format(new Date(dateStr), 'd MMM, HH:mm', { locale: ru });
}

async function acceptApplication(app: Application) {
  try {
    await applicationsStore.acceptApplication(app.id);
    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.notificationOccurred('success');
    }
  } catch (error) {
    console.error('Failed to accept:', error);
  }
}

async function rejectApplication(app: Application) {
  try {
    await applicationsStore.rejectApplication(app.id);
  } catch (error) {
    console.error('Failed to reject:', error);
  }
}

function openTelegram(username: string) {
  window.Telegram?.WebApp?.openTelegramLink(`https://t.me/${username}`);
}

function goToAd(adId: string) {
  router.push(`/ads/${adId}`);
}
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white border-b border-gray-200 px-4 py-4 sticky top-0 z-10">
      <h1 class="text-xl font-bold text-gray-900 mb-3">Мои заявки</h1>
      
      <!-- Tabs -->
      <div class="flex gap-2">
        <button
          @click="activeTab = 'incoming'"
          class="flex-1 py-2 px-4 rounded-xl text-sm font-medium transition-colors"
          :class="[
            activeTab === 'incoming'
              ? 'bg-primary-500 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          ]"
        >
          Входящие
          <span
            v-if="applicationsStore.pendingIncoming.length > 0"
            class="ml-1 bg-white/20 px-1.5 rounded-full text-xs"
          >
            {{ applicationsStore.pendingIncoming.length }}
          </span>
        </button>
        <button
          @click="activeTab = 'outgoing'"
          class="flex-1 py-2 px-4 rounded-xl text-sm font-medium transition-colors"
          :class="[
            activeTab === 'outgoing'
              ? 'bg-primary-500 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          ]"
        >
          Исходящие
        </button>
      </div>
    </header>

    <!-- Loading -->
    <Loader v-if="applicationsStore.isLoading" class="py-12" />

    <!-- Content -->
    <div v-else class="p-4 space-y-3">
      <!-- Not authenticated -->
      <EmptyState
        v-if="!authStore.isAuthenticated"
        icon="🔐"
        title="Авторизуйтесь"
        description="Для просмотра заявок необходимо войти через Telegram"
      />

      <!-- Incoming Applications -->
      <template v-else-if="activeTab === 'incoming'">
        <EmptyState
          v-if="applicationsStore.incoming.length === 0"
          icon="📭"
          title="Нет входящих заявок"
          description="Здесь появятся отклики на ваши объявления"
        />

        <Card v-for="app in applicationsStore.incoming" :key="app.id">
          <!-- Header -->
          <div class="flex items-start justify-between mb-2">
            <Badge :variant="getStatusBadge(app.status).variant">
              {{ getStatusBadge(app.status).label }}
            </Badge>
            <span class="text-xs text-gray-500">
              {{ formatDate(app.created_at) }}
            </span>
          </div>

          <!-- Ad info -->
          <div
            @click="goToAd(app.ad_id)"
            class="text-sm text-primary-600 mb-2 cursor-pointer hover:underline"
          >
            {{ app.ad?.title || 'Объявление' }} →
          </div>

          <!-- Sender info -->
          <div v-if="app.sender" class="flex items-center gap-2 mb-3">
            <img
              v-if="app.sender.photo_url"
              :src="app.sender.photo_url"
              class="w-8 h-8 rounded-full"
            />
            <div class="flex-1">
              <div class="font-medium text-gray-900 text-sm">
                {{ app.sender.first_name }}
              </div>
              <div v-if="app.sender.username" class="text-xs text-gray-500">
                @{{ app.sender.username }}
              </div>
            </div>
          </div>

          <!-- Message -->
          <p v-if="app.message" class="text-sm text-gray-600 bg-gray-50 p-3 rounded-xl mb-3">
            {{ app.message }}
          </p>

          <!-- Actions -->
          <div v-if="app.status === 'pending'" class="flex gap-2">
            <Button
              variant="danger"
              size="sm"
              @click="rejectApplication(app)"
              class="flex-1"
            >
              Отклонить
            </Button>
            <Button
              size="sm"
              @click="acceptApplication(app)"
              class="flex-1"
            >
              Принять
            </Button>
          </div>

          <!-- Contact button for accepted -->
          <Button
            v-else-if="app.status === 'accepted' && app.sender?.username"
            variant="secondary"
            size="sm"
            full-width
            @click="openTelegram(app.sender.username!)"
          >
            💬 Написать в Telegram
          </Button>
        </Card>
      </template>

      <!-- Outgoing Applications -->
      <template v-else>
        <EmptyState
          v-if="applicationsStore.outgoing.length === 0"
          icon="📤"
          title="Нет отправленных заявок"
          description="Здесь появятся заявки, которые вы отправили"
        />

        <Card v-for="app in applicationsStore.outgoing" :key="app.id">
          <!-- Header -->
          <div class="flex items-start justify-between mb-2">
            <Badge :variant="getStatusBadge(app.status).variant">
              {{ getStatusBadge(app.status).label }}
            </Badge>
            <span class="text-xs text-gray-500">
              {{ formatDate(app.created_at) }}
            </span>
          </div>

          <!-- Ad info -->
          <div
            @click="goToAd(app.ad_id)"
            class="font-medium text-gray-900 mb-2 cursor-pointer hover:text-primary-600"
          >
            {{ app.ad?.title || 'Объявление' }} →
          </div>

          <!-- Author info -->
          <div v-if="app.ad?.author" class="flex items-center gap-2 mb-3 text-sm text-gray-600">
            <span>Автор:</span>
            <span>{{ app.ad.author.first_name }}</span>
          </div>

          <!-- Your message -->
          <p v-if="app.message" class="text-sm text-gray-600 bg-gray-50 p-3 rounded-xl mb-3">
            {{ app.message }}
          </p>

          <!-- Contact button for accepted -->
          <Button
            v-if="app.status === 'accepted' && app.ad?.author?.username"
            variant="secondary"
            size="sm"
            full-width
            @click="openTelegram(app.ad.author.username!)"
          >
            💬 Написать автору
          </Button>
        </Card>
      </template>
    </div>
  </div>
</template>

