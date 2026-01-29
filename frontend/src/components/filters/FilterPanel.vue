<script setup lang="ts">
import { ref, watch } from 'vue';
import Select from '@/components/ui/Select.vue';
import Input from '@/components/ui/Input.vue';
import Button from '@/components/ui/Button.vue';
import type { AdFilters } from '@/types';

interface Props {
  modelValue: AdFilters;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  'update:modelValue': [filters: AdFilters];
  apply: [];
  reset: [];
}>();

const isExpanded = ref(false);

const localFilters = ref<AdFilters>({ ...props.modelValue });

const typeOptions = [
  { value: '', label: 'Все объявления' },
  { value: 'looking', label: '🐶 Ищу передержку' },
  { value: 'offering', label: '🏠 Предлагаю передержку' },
];

const dogSizeOptions = [
  { value: '', label: 'Любой размер' },
  { value: 'small', label: 'Маленькая' },
  { value: 'medium', label: 'Средняя' },
  { value: 'large', label: 'Большая' },
];

function applyFilters() {
  const filters: AdFilters = {};
  
  if (localFilters.value.type) filters.type = localFilters.value.type;
  if (localFilters.value.dog_size) filters.dog_size = localFilters.value.dog_size;
  if (localFilters.value.price_min) filters.price_min = localFilters.value.price_min;
  if (localFilters.value.price_max) filters.price_max = localFilters.value.price_max;
  if (localFilters.value.date_from) filters.date_from = localFilters.value.date_from;
  if (localFilters.value.date_to) filters.date_to = localFilters.value.date_to;

  emit('update:modelValue', filters);
  emit('apply');
  isExpanded.value = false;
}

function resetFilters() {
  localFilters.value = {};
  emit('update:modelValue', {});
  emit('reset');
  isExpanded.value = false;
}

watch(() => props.modelValue, (newVal) => {
  localFilters.value = { ...newVal };
}, { deep: true });
</script>

<template>
  <div class="bg-white rounded-2xl shadow-lg overflow-hidden">
    <!-- Header -->
    <button
      @click="isExpanded = !isExpanded"
      class="w-full px-4 py-3 flex items-center justify-between bg-white hover:bg-gray-50 transition-colors"
    >
      <span class="font-medium text-gray-700">🔍 Фильтры</span>
      <span
        class="transform transition-transform"
        :class="{ 'rotate-180': isExpanded }"
      >
        ▼
      </span>
    </button>

    <!-- Quick type filter (always visible) -->
    <div class="px-4 pb-3 flex gap-2">
      <button
        v-for="option in typeOptions.slice(1)"
        :key="option.value"
        @click="localFilters.type = localFilters.type === option.value ? undefined : option.value as AdFilters['type']; applyFilters()"
        class="px-3 py-1.5 text-sm rounded-full transition-colors"
        :class="[
          localFilters.type === option.value
            ? 'bg-primary-500 text-white'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        ]"
      >
        {{ option.label }}
      </button>
    </div>

    <!-- Expanded filters -->
    <div
      v-show="isExpanded"
      class="px-4 pb-4 space-y-4 border-t border-gray-100 pt-4"
    >
      <!-- Dog Size -->
      <Select
        v-model="localFilters.dog_size!"
        :options="dogSizeOptions"
        label="Размер собаки"
      />

      <!-- Price Range -->
      <div class="grid grid-cols-2 gap-3">
        <Input
          v-model="localFilters.price_min!"
          type="number"
          label="Цена от"
          placeholder="0"
        />
        <Input
          v-model="localFilters.price_max!"
          type="number"
          label="Цена до"
          placeholder="10000"
        />
      </div>

      <!-- Date Range -->
      <div class="grid grid-cols-2 gap-3">
        <Input
          v-model="localFilters.date_from!"
          type="date"
          label="Дата от"
        />
        <Input
          v-model="localFilters.date_to!"
          type="date"
          label="Дата до"
        />
      </div>

      <!-- Actions -->
      <div class="flex gap-3 pt-2">
        <Button variant="secondary" @click="resetFilters" class="flex-1">
          Сбросить
        </Button>
        <Button @click="applyFilters" class="flex-1">
          Применить
        </Button>
      </div>
    </div>
  </div>
</template>

