<script setup lang="ts">
import { reactive, watch } from 'vue'

const props = defineProps<{
  content: Record<string, any>
}>()

const emit = defineEmits<{
  updateContent: [Record<string, any>]
}>()

const contentCopy = reactive({ ...props.content })

watch(
  () => props.content,
  (value) => Object.assign(contentCopy, value),
  { deep: true }
)

watch(
  contentCopy,
  () => emit('updateContent', { ...contentCopy }),
  { deep: true }
)
</script>

<template>
  <div class="builder-section-form">
    <div class="builder-grid-two">
      <label class="builder-field">
        <span class="builder-label">Full name</span>
        <input v-model="contentCopy.fullName" class="builder-input" type="text" />
      </label>
      <label class="builder-field">
        <span class="builder-label">Job title</span>
        <input v-model="contentCopy.jobTitle" class="builder-input" type="text" />
      </label>
    </div>

    <label class="builder-field">
      <span class="builder-label">Summary</span>
      <textarea v-model="contentCopy.summary" class="builder-textarea" rows="5" />
    </label>

    <div class="builder-grid-two">
      <label class="builder-field">
        <span class="builder-label">Email</span>
        <input v-model="contentCopy.email" class="builder-input" type="email" />
      </label>
      <label class="builder-field">
        <span class="builder-label">Phone</span>
        <input v-model="contentCopy.phone" class="builder-input" type="text" />
      </label>
    </div>

    <div class="builder-grid-two">
      <label class="builder-field">
        <span class="builder-label">Location</span>
        <input v-model="contentCopy.location" class="builder-input" type="text" />
      </label>
      <label class="builder-field">
        <span class="builder-label">LinkedIn</span>
        <input v-model="contentCopy.linkedin" class="builder-input" type="text" />
      </label>
    </div>

    <label class="builder-field">
      <span class="builder-label">Website</span>
      <input v-model="contentCopy.website" class="builder-input" type="text" />
    </label>
  </div>
</template>
