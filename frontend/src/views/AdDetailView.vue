<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import Button from '@/components/ui/Button.vue';
import Badge from '@/components/ui/Badge.vue';
import Card from '@/components/ui/Card.vue';
import Rating from '@/components/ui/Rating.vue';
import Loader from '@/components/ui/Loader.vue';
import { useAdsStore, useAuthStore, useApplicationsStore } from '@/stores';

const route = useRoute();
const router = useRouter();
const adsStore = useAdsStore();
const authStore = useAuthStore();
const applicationsStore = useApplicationsStore();

const showApplyModal = ref(false);
const applyMessage = ref('');
const isApplying = ref(false);

const ad = computed(() => adsStore.currentAd);
const isOwner = computed(() => ad.value?.author_id === authStore.user?.id);

const typeLabel = computed(() =>
  ad.value?.type === 'looking' ? 'Ищу передержку' : 'Предлагаю передержку'
);

const dogSizeLabel = computed(() => {
  const sizes: Record<string, string> = {
    small: 'Маленькая (до 10 кг)',
    medium: 'Средняя (10-25 кг)',
    large: 'Большая (более 25 кг)',
  };
  return ad.value?.dog_size ? sizes[ad.value.dog_size] : null;
});

const dateRange = computed(() => {
  if (!ad.value?.date_from) return null;
  
  const from = format(new Date(ad.value.date_from), 'd MMMM yyyy', { locale: ru });
  const to = ad.value.date_to
    ? format(new Date(ad.value.date_to), 'd MMMM yyyy', { locale: ru })
    : null;
  
  return to ? `${from} — ${to}` : `с ${from}`;
});

async function loadAd() {
  const id = route.params.id as string;
  await adsStore.fetchAdById(id);
}

async function handleApply() {
  if (!ad.value) return;
  
  isApplying.value = true;
  try {
    await applicationsStore.createApplication(ad.value.id, applyMessage.value);
    
    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.notificationOccurred('success');
    }
    
    showApplyModal.value = false;
    applyMessage.value = '';
    
    window.Telegram?.WebApp?.showAlert('Заявка успешно отправлена!');
  } catch (error) {
    console.error('Failed to apply:', error);
  } finally {
    isApplying.value = false;
  }
}

function openTelegram() {
  if (ad.value?.author?.username) {
    window.Telegram?.WebApp?.openTelegramLink(`https://t.me/${ad.value.author.username}`);
  }
}

function goToUserProfile() {
  if (ad.value?.author) {
    router.push(`/profile/${ad.value.author.id}`);
  }
}

function editAd() {
  router.push(`/ads/${ad.value?.id}/edit`);
}

onMounted(() => {
  loadAd();
  
  if (window.Telegram?.WebApp?.BackButton) {
    window.Telegram.WebApp.BackButton.show();
    window.Telegram.WebApp.BackButton.onClick(() => router.back());
  }
});

onUnmounted(() => {
  adsStore.clearCurrentAd();
  
  if (window.Telegram?.WebApp?.BackButton) {
    window.Telegram.WebApp.BackButton.hide();
  }
});
</script>

<template>
  <div class="min-h-screen bg-gray-50 pb-24">
    <Loader v-if="adsStore.isLoading" full-screen />

    <template v-else-if="ad">
      <!-- Photo Gallery -->
      <div class="bg-gray-200 h-56 relative">
        <img
          v-if="ad.photos && ad.photos.length > 0"
          :src="ad.photos[0]"
          :alt="ad.title"
          class="w-full h-full object-cover"
        />
        <div v-else class="w-full h-full flex items-center justify-center text-6xl">
          {{ ad.type === 'looking' ? '🐶' : '🏠' }}
        </div>
        
        <!-- Back button -->
        <button
          @click="router.back()"
          class="absolute top-4 left-4 bg-white/90 backdrop-blur p-2 rounded-full shadow"
        >
          ←
        </button>
      </div>

      <!-- Content -->
      <div class="p-4 -mt-6 relative">
        <Card class="mb-4">
          <!-- Type & Status -->
          <div class="flex items-center justify-between mb-3">
            <Badge
              :variant="ad.type === 'looking' ? 'warning' : 'success'"
            >
              {{ typeLabel }}
            </Badge>
            <Badge v-if="!ad.is_active" variant="secondary">
              Неактивно
            </Badge>
          </div>

          <!-- Title -->
          <h1 class="text-xl font-bold text-gray-900 mb-2">{{ ad.title }}</h1>

          <!-- Price -->
          <div v-if="ad.price" class="text-2xl font-bold text-primary-600 mb-4">
            {{ ad.price.toLocaleString('ru-RU') }} ₽
            <span class="text-sm font-normal text-gray-500">/ день</span>
          </div>

          <!-- Info Grid -->
          <div class="space-y-3 text-sm">
            <div v-if="dogSizeLabel" class="flex items-center gap-2">
              <span>🐕</span>
              <span class="text-gray-600">{{ dogSizeLabel }}</span>
            </div>
            <div v-if="dateRange" class="flex items-center gap-2">
              <span>📅</span>
              <span class="text-gray-600">{{ dateRange }}</span>
            </div>
            <div v-if="ad.address" class="flex items-center gap-2">
              <span>📍</span>
              <span class="text-gray-600">{{ ad.address }}</span>
            </div>
          </div>
        </Card>

        <!-- Description -->
        <Card v-if="ad.description" class="mb-4">
          <h2 class="font-semibold text-gray-900 mb-2">Описание</h2>
          <p class="text-gray-600 whitespace-pre-line">{{ ad.description }}</p>
        </Card>

        <!-- Pet Features (for "looking" type) -->
        <Card v-if="ad.type === 'looking' && ad.pet_features" class="mb-4">
          <h2 class="font-semibold text-gray-900 mb-2">🐶 Особенности питомца</h2>
          <p class="text-gray-600 whitespace-pre-line">{{ ad.pet_features }}</p>
        </Card>

        <!-- Experience & Conditions (for "offering" type) -->
        <template v-if="ad.type === 'offering'">
          <Card v-if="ad.experience" class="mb-4">
            <h2 class="font-semibold text-gray-900 mb-2">📚 Опыт</h2>
            <p class="text-gray-600 whitespace-pre-line">{{ ad.experience }}</p>
          </Card>
          <Card v-if="ad.conditions" class="mb-4">
            <h2 class="font-semibold text-gray-900 mb-2">🏠 Условия</h2>
            <p class="text-gray-600 whitespace-pre-line">{{ ad.conditions }}</p>
          </Card>
        </template>

        <!-- Author -->
        <Card v-if="ad.author" class="mb-4" clickable @click="goToUserProfile">
          <div class="flex items-center gap-3">
            <img
              v-if="ad.author.photo_url"
              :src="ad.author.photo_url"
              class="w-12 h-12 rounded-full object-cover"
            />
            <div v-else class="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-xl">
              👤
            </div>
            <div class="flex-1">
              <div class="font-semibold text-gray-900">
                {{ ad.author.first_name }}
                {{ ad.author.last_name || '' }}
              </div>
              <div v-if="ad.author.username" class="text-sm text-gray-500">
                @{{ ad.author.username }}
              </div>
            </div>
            <Rating
              v-if="ad.author.rating > 0"
              :value="ad.author.rating"
              size="sm"
            />
          </div>
        </Card>
      </div>

      <!-- Action Buttons (fixed at bottom) -->
      <div class="fixed bottom-20 left-0 right-0 p-4 bg-white border-t border-gray-200">
        <template v-if="isOwner">
          <Button full-width @click="editAd">
            ✏️ Редактировать
          </Button>
        </template>
        <template v-else>
          <div class="flex gap-3">
            <Button
              v-if="ad.author?.username"
              variant="secondary"
              @click="openTelegram"
              class="flex-1"
            >
              💬 Telegram
            </Button>
            <Button
              @click="showApplyModal = true"
              :disabled="!ad.is_active"
              class="flex-1"
            >
              📩 Откликнуться
            </Button>
          </div>
        </template>
      </div>
    </template>

    <!-- Apply Modal -->
    <div
      v-if="showApplyModal"
      class="fixed inset-0 bg-black/50 z-50 flex items-end justify-center"
      @click.self="showApplyModal = false"
    >
      <div class="bg-white w-full max-w-lg rounded-t-3xl p-6 animate-slide-up">
        <h2 class="text-xl font-bold text-gray-900 mb-4">Отправить заявку</h2>
        
        <textarea
          v-model="applyMessage"
          placeholder="Напишите сообщение автору объявления..."
          class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
          rows="4"
        ></textarea>

        <div class="flex gap-3 mt-4">
          <Button
            variant="secondary"
            @click="showApplyModal = false"
            class="flex-1"
          >
            Отмена
          </Button>
          <Button
            @click="handleApply"
            :loading="isApplying"
            class="flex-1"
          >
            Отправить
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>

