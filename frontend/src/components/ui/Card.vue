<script setup lang="ts">
interface Props {
  clickable?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const props = withDefaults(defineProps<Props>(), {
  clickable: false,
  padding: 'md',
});

const paddingClasses = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};
</script>

<template>
  <div
    class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
    :class="[
      paddingClasses[padding],
      { 'cursor-pointer hover:shadow-md transition-shadow active:scale-[0.99]': clickable }
    ]"
  >
    <slot />
  </div>
</template>

