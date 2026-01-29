<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import Input from '@/components/ui/Input.vue';
import Textarea from '@/components/ui/Textarea.vue';
import Select from '@/components/ui/Select.vue';
import Button from '@/components/ui/Button.vue';
import type { CreateAdData } from '@/types';

interface Props {
  initialData?: Partial<CreateAdData>;
  loading?: boolean;
  submitLabel?: string;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  submitLabel: 'Создать объявление',
});

const emit = defineEmits<{
  submit: [data: CreateAdData];
}>();

const form = ref<CreateAdData>({
  type: props.initialData?.type || 'looking',
  title: props.initialData?.title || '',
  description: props.initialData?.description || '',
  price: props.initialData?.price || undefined,
  date_from: props.initialData?.date_from || '',
  date_to: props.initialData?.date_to || '',
  dog_size: props.initialData?.dog_size || undefined,
  experience: props.initialData?.experience || '',
  conditions: props.initialData?.conditions || '',
  pet_features: props.initialData?.pet_features || '',
  address: props.initialData?.address || '',
  latitude: props.initialData?.latitude,
  longitude: props.initialData?.longitude,
});

const typeOptions = [
  { value: 'looking', label: '🐶 Ищу передержку' },
  { value: 'offering', label: '🏠 Предлагаю передержку' },
];

const dogSizeOptions = [
  { value: 'small', label: 'Маленькая (до 10 кг)' },
  { value: 'medium', label: 'Средняя (10-25 кг)' },
  { value: 'large', label: 'Большая (более 25 кг)' },
];

const isLooking = computed(() => form.value.type === 'looking');
const isOffering = computed(() => form.value.type === 'offering');

const isValid = computed(() => {
  return form.value.title.trim().length >= 3;
});

function handleSubmit() {
  if (!isValid.value) return;
  emit('submit', { ...form.value });
}

// Watch for initialData changes
watch(
  () => props.initialData,
  (newData) => {
    if (newData) {
      form.value = { ...form.value, ...newData };
    }
  },
  { deep: true }
);
</script>

<template>
  <form @submit.prevent="handleSubmit" class="space-y-5">
    <!-- Ad Type -->
    <Select
      v-model="form.type"
      :options="typeOptions"
      label="Тип объявления"
      required
    />

    <!-- Title -->
    <Input
      v-model="form.title"
      label="Заголовок"
      placeholder="Например: Ищу ситтера для лабрадора"
      required
    />

    <!-- Description -->
    <Textarea
      v-model="form.description!"
      label="Описание"
      placeholder="Расскажите подробнее..."
      :max-length="2000"
      :rows="4"
    />

    <!-- Price -->
    <Input
      v-model="form.price!"
      type="number"
      label="Цена / Бюджет (₽ в день)"
      placeholder="1500"
    />

    <!-- Dates -->
    <div class="grid grid-cols-2 gap-3">
      <Input
        v-model="form.date_from!"
        type="date"
        label="Дата начала"
      />
      <Input
        v-model="form.date_to!"
        type="date"
        label="Дата окончания"
      />
    </div>

    <!-- Dog Size -->
    <Select
      v-model="form.dog_size!"
      :options="dogSizeOptions"
      label="Размер собаки"
      placeholder="Выберите размер"
    />

    <!-- Fields for "Looking" type -->
    <Textarea
      v-if="isLooking"
      v-model="form.pet_features!"
      label="Особенности питомца"
      placeholder="Характер, привычки, особые требования..."
      :rows="3"
    />

    <!-- Fields for "Offering" type -->
    <template v-if="isOffering">
      <Textarea
        v-model="form.experience!"
        label="Опыт работы с собаками"
        placeholder="Расскажите о вашем опыте..."
        :rows="3"
      />
      <Textarea
        v-model="form.conditions!"
        label="Условия"
        placeholder="Наличие двора, выгул, другие питомцы..."
        :rows="3"
      />
    </template>

    <!-- Address -->
    <Input
      v-model="form.address!"
      label="Адрес / Район"
      placeholder="Москва, Центральный район"
    />

    <!-- Submit -->
    <Button
      type="submit"
      :loading="loading"
      :disabled="!isValid"
      full-width
      size="lg"
    >
      {{ submitLabel }}
    </Button>
  </form>
</template>

