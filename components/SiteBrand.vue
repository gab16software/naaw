<script setup lang="ts">
withDefaults(
  defineProps<{
    compact?: boolean
  }>(),
  {
    compact: false
  }
)
</script>

<template>
  <NuxtLink to="/" class="site-brand" :class="{ 'site-brand-compact': compact }" aria-label="Go to NAAW home">
    <span class="site-brand-mark">N</span>
    <div class="site-brand-line">
      <p class="site-brand-name">NAAW</p>
      <span class="site-brand-separator" aria-hidden="true">|</span>
      <p class="site-brand-tag">Not Another AI Wrapper</p>
    </div>
  </NuxtLink>
</template>
