<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import Card from '@/components/ui/Card.vue';
import Button from '@/components/ui/Button.vue';
import Input from '@/components/ui/Input.vue';
import Rating from '@/components/ui/Rating.vue';
import Loader from '@/components/ui/Loader.vue';
import EmptyState from '@/components/ui/EmptyState.vue';
import { useAuthStore } from '@/stores';
import { usersApi } from '@/api';
import type { Review } from '@/types';

const router = useRouter();
const authStore = useAuthStore();

const isEditing = ref(false);
const isSaving = ref(false);
const reviews = ref<Review[]>([]);
const isLoadingReviews = ref(false);

const editForm = ref({
  first_name: '',
  last_name: '',
  phone: '',
});

const user = computed(() => authStore.user);

async function loadReviews() {
  if (!user.value) return;
  
  isLoadingReviews.value = true;
  try {
    reviews.value = await usersApi.getUserReviews(user.value.id);
  } catch (error) {
    console.error('Failed to load reviews:', error);
  } finally {
    isLoadingReviews.value = false;
  }
}

function startEditing() {
  if (!user.value) return;
  
  editForm.value = {
    first_name: user.value.first_name,
    last_name: user.value.last_name || '',
    phone: user.value.phone || '',
  };
  isEditing.value = true;
}

function cancelEditing() {
  isEditing.value = false;
}

async function saveProfile() {
  isSaving.value = true;
  try {
    await usersApi.updateProfile(editForm.value);
    await authStore.refresh();
    isEditing.value = false;
    
    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.notificationOccurred('success');
    }
  } catch (error) {
    console.error('Failed to save profile:', error);
  } finally {
    isSaving.value = false;
  }
}

function goToMyAds() {
  router.push('/ads');
}

onMounted(() => {
  if (user.value) {
    loadReviews();
  }
});
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white border-b border-gray-200 px-4 py-4">
      <h1 class="text-xl font-bold text-gray-900">Профиль</h1>
    </header>

    <!-- Not authenticated -->
    <EmptyState
      v-if="!authStore.isAuthenticated"
      icon="🔐"
      title="Войдите через Telegram"
      description="Откройте приложение через Telegram Mini App для автоматической авторизации"
    />

    <!-- Loading -->
    <Loader v-else-if="authStore.isLoading" class="py-12" />

    <!-- Profile Content -->
    <div v-else-if="user" class="p-4 space-y-4">
      <!-- User Card -->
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

        <!-- Edit Form -->
        <div v-if="isEditing" class="space-y-4">
          <Input
            v-model="editForm.first_name"
            label="Имя"
            required
          />
          <Input
            v-model="editForm.last_name"
            label="Фамилия"
          />
          <Input
            v-model="editForm.phone"
            label="Телефон"
            type="tel"
            placeholder="+7 (999) 123-45-67"
          />
          
          <div class="flex gap-3">
            <Button variant="secondary" @click="cancelEditing" class="flex-1">
              Отмена
            </Button>
            <Button @click="saveProfile" :loading="isSaving" class="flex-1">
              Сохранить
            </Button>
          </div>
        </div>

        <!-- View Mode -->
        <div v-else class="space-y-3">
          <div v-if="user.phone" class="flex items-center gap-2 text-sm">
            <span>📱</span>
            <span class="text-gray-600">{{ user.phone }}</span>
          </div>
          
          <Button variant="outline" full-width @click="startEditing">
            ✏️ Редактировать профиль
          </Button>
        </div>
      </Card>

      <!-- Quick Actions -->
      <Card>
        <h3 class="font-semibold text-gray-900 mb-3">Быстрые действия</h3>
        <div class="space-y-2">
          <Button variant="secondary" full-width @click="goToMyAds">
            📝 Мои объявления
          </Button>
          <Button variant="secondary" full-width @click="router.push('/applications')">
            📬 Мои заявки
          </Button>
        </div>
      </Card>

      <!-- Reviews -->
      <Card>
        <h3 class="font-semibold text-gray-900 mb-3">
          Отзывы ({{ reviews.length }})
        </h3>

        <Loader v-if="isLoadingReviews" size="sm" />

        <div v-else-if="reviews.length === 0" class="text-center py-4 text-gray-500">
          <span class="text-3xl mb-2 block">⭐</span>
          <p class="text-sm">Пока нет отзывов</p>
        </div>

        <div v-else class="space-y-3">
          <div
            v-for="review in reviews"
            :key="review.id"
            class="border-b border-gray-100 pb-3 last:border-0 last:pb-0"
          >
            <div class="flex items-center gap-2 mb-1">
              <Rating :value="review.rating" size="sm" :show-value="false" />
              <span class="text-sm text-gray-500">
                {{ review.author?.first_name || 'Аноним' }}
              </span>
            </div>
            <p v-if="review.text" class="text-sm text-gray-600">
              {{ review.text }}
            </p>
          </div>
        </div>
      </Card>
    </div>
  </div>
</template>

