<script setup lang="ts">
import StringListEditor from '~/components/ResumeHelper/StringListEditor.vue'

defineProps<{
  content: {
    softSkills: string[]
    hardSkills: string[]
  }
}>()

const emit = defineEmits<{
  updateContent: [{ softSkills: string[]; hardSkills: string[] }]
}>()
</script>

<template>
  <div class="builder-section-form">
    <StringListEditor
      label="Soft skills"
      :model-value="content.softSkills"
      placeholder="Communication&#10;Facilitation&#10;Mentoring"
      @update:model-value="(value) => emit('updateContent', { ...content, softSkills: value })"
    />
    <StringListEditor
      label="Hard skills"
      :model-value="content.hardSkills"
      placeholder="Vue&#10;Nuxt&#10;TypeScript"
      @update:model-value="(value) => emit('updateContent', { ...content, hardSkills: value })"
    />
  </div>
</template>
