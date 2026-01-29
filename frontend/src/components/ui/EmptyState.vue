<script setup lang="ts">
interface Props {
  icon?: string;
  title: string;
  description?: string;
}

const props = withDefaults(defineProps<Props>(), {
  icon: '📭',
});
</script>

<template>
  <div class="flex flex-col items-center justify-center py-12 px-4 text-center">
    <span class="text-6xl mb-4">{{ icon }}</span>
    <h3 class="text-lg font-semibold text-gray-800 mb-2">{{ title }}</h3>
    <p v-if="description" class="text-gray-500 max-w-sm">{{ description }}</p>
    <div class="mt-4">
      <slot />
    </div>
  </div>
</template>

