<script setup lang="ts">
const props = defineProps<{
  score: number
}>()

function clampScore(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)))
}
</script>

<template>
  <div class="builder-ats-bar">
    <div class="builder-ats-bar-track">
      <div class="builder-ats-bar-fill" :style="{ width: `${clampScore(props.score)}%` }"></div>
    </div>
    <div class="builder-ats-bar-meta">
      <span>0</span>
      <strong>{{ clampScore(props.score) }}%</strong>
      <span>100</span>
    </div>
  </div>
</template>
