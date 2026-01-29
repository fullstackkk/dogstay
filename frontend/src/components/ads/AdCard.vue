<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import Card from '@/components/ui/Card.vue';
import Badge from '@/components/ui/Badge.vue';
import Rating from '@/components/ui/Rating.vue';
import type { Ad } from '@/types';

interface Props {
  ad: Ad;
}

const props = defineProps<Props>();
const router = useRouter();

const typeLabel = computed(() =>
  props.ad.type === 'looking' ? 'Ищу передержку' : 'Предлагаю передержку'
);

const typeVariant = computed(() =>
  props.ad.type === 'looking' ? 'warning' : 'success'
);

const dogSizeLabel = computed(() => {
  const sizes: Record<string, string> = {
    small: '🐕 Маленькая',
    medium: '🐕 Средняя',
    large: '🐕 Большая',
  };
  return props.ad.dog_size ? sizes[props.ad.dog_size] : null;
});

const dateRange = computed(() => {
  if (!props.ad.date_from) return null;
  
  const from = format(new Date(props.ad.date_from), 'd MMM', { locale: ru });
  const to = props.ad.date_to
    ? format(new Date(props.ad.date_to), 'd MMM', { locale: ru })
    : null;
  
  return to ? `${from} — ${to}` : `с ${from}`;
});

const priceFormatted = computed(() => {
  if (!props.ad.price) return null;
  return `${props.ad.price.toLocaleString('ru-RU')} ₽`;
});

function navigateToAd() {
  router.push(`/ads/${props.ad.id}`);
}
</script>

<template>
  <Card clickable @click="navigateToAd">
    <div class="flex gap-3">
      <!-- Photo -->
      <div class="w-24 h-24 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100">
        <img
          v-if="ad.photos && ad.photos.length > 0"
          :src="ad.photos[0]"
          :alt="ad.title"
          class="w-full h-full object-cover"
        />
        <div v-else class="w-full h-full flex items-center justify-center text-4xl">
          {{ ad.type === 'looking' ? '🐶' : '🏠' }}
        </div>
      </div>

      <!-- Content -->
      <div class="flex-1 min-w-0">
        <div class="flex items-start justify-between gap-2 mb-1">
          <Badge :variant="typeVariant" size="sm">{{ typeLabel }}</Badge>
          <span v-if="priceFormatted" class="text-primary-600 font-bold text-sm whitespace-nowrap">
            {{ priceFormatted }}
          </span>
        </div>

        <h3 class="font-semibold text-gray-900 truncate mb-1">{{ ad.title }}</h3>

        <div class="flex flex-wrap gap-2 text-xs text-gray-500">
          <span v-if="dogSizeLabel">{{ dogSizeLabel }}</span>
          <span v-if="dateRange">📅 {{ dateRange }}</span>
        </div>

        <!-- Author info -->
        <div v-if="ad.author" class="flex items-center gap-2 mt-2">
          <img
            v-if="ad.author.photo_url"
            :src="ad.author.photo_url"
            class="w-5 h-5 rounded-full"
          />
          <span class="text-xs text-gray-600">{{ ad.author.first_name }}</span>
          <Rating
            v-if="ad.author.rating > 0"
            :value="ad.author.rating"
            size="sm"
            :show-value="false"
            class="ml-auto"
          />
        </div>
      </div>
    </div>
  </Card>
</template>

