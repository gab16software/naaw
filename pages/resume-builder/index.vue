<script setup lang="ts">
import { ref } from 'vue'
import sampleCV from '@/assets/SampleCV.json'
import EditorShell from '~/components/ResumeHelper/EditorShell.vue'
import { normalizeResumeJson } from '~/utils/resumeNormalization'

useHead({
  title: 'Resume Builder | NAAW',
  meta: [
    {
      name: 'description',
      content:
        'Build a resume online with a simple OSS editor, a single clean template, JSON import/export, and browser PDF output.'
    }
  ]
})

const resumeData = ref(normalizeResumeJson(JSON.parse(JSON.stringify(sampleCV))))
</script>

<template>
  <EditorShell :resume-data="resumeData" @update-resume="resumeData = $event" />
</template>
