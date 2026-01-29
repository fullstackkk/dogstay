<script setup lang="ts">
interface Props {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  interactive?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  max: 5,
  size: 'md',
  showValue: true,
  interactive: false,
});

const emit = defineEmits<{
  'update:value': [value: number];
}>();

const sizeClasses = {
  sm: 'text-sm',
  md: 'text-lg',
  lg: 'text-2xl',
};

function handleClick(star: number) {
  if (props.interactive) {
    emit('update:value', star);
  }
}
</script>

<template>
  <div class="flex items-center gap-1">
    <span
      v-for="star in max"
      :key="star"
      :class="[
        sizeClasses[size],
        interactive ? 'cursor-pointer hover:scale-110 transition-transform' : ''
      ]"
      @click="handleClick(star)"
    >
      {{ star <= value ? '⭐' : '☆' }}
    </span>
    <span v-if="showValue" class="ml-1 text-gray-600 font-medium">
      {{ value.toFixed(1) }}
    </span>
  </div>
</template>

