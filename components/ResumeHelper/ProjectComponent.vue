<script setup lang="ts">
import StringListEditor from '~/components/ResumeHelper/StringListEditor.vue'

const props = defineProps<{
  content: Array<Record<string, any>>
}>()

const emit = defineEmits<{
  updateContent: [Array<Record<string, any>>]
}>()

function updateEntry(index: number, updates: Record<string, any>) {
  emit(
    'updateContent',
    props.content.map((entry, entryIndex) => (entryIndex === index ? { ...entry, ...updates } : entry))
  )
}

function removeEntry(index: number) {
  emit('updateContent', props.content.filter((_, entryIndex) => entryIndex !== index))
}

function addEntry() {
  emit('updateContent', [
    ...props.content,
    {
      title: '',
      subtitle: '',
      startDate: '',
      endDate: '',
      isActivePosition: false,
      summary: '',
      achievements: [],
      skills: [],
      presentationUrl: ''
    }
  ])
}
</script>

<template>
  <div class="builder-stack">
    <article
      v-for="(project, index) in content"
      :key="`${index}-${project.title}`"
      class="builder-entry-card"
    >
      <div class="builder-entry-card-header">
        <h4>Project {{ index + 1 }}</h4>
        <button type="button" class="builder-danger-button" @click="removeEntry(index)">Remove</button>
      </div>

      <div class="builder-grid-two">
        <label class="builder-field">
          <span class="builder-label">Title</span>
          <input :value="project.title" class="builder-input" type="text" @input="updateEntry(index, { title: ($event.target as HTMLInputElement).value })" />
        </label>
        <label class="builder-field">
          <span class="builder-label">Subtitle</span>
          <input :value="project.subtitle" class="builder-input" type="text" @input="updateEntry(index, { subtitle: ($event.target as HTMLInputElement).value })" />
        </label>
      </div>

      <div class="builder-grid-three">
        <label class="builder-field">
          <span class="builder-label">Start date</span>
          <input :value="project.startDate" class="builder-input" type="month" @input="updateEntry(index, { startDate: ($event.target as HTMLInputElement).value })" />
        </label>
        <label class="builder-field">
          <span class="builder-label">End date</span>
          <input :value="project.endDate" class="builder-input" type="month" :disabled="project.isActivePosition" @input="updateEntry(index, { endDate: ($event.target as HTMLInputElement).value })" />
        </label>
        <label class="builder-checkbox-field">
          <input :checked="project.isActivePosition" type="checkbox" @change="updateEntry(index, { isActivePosition: ($event.target as HTMLInputElement).checked })" />
          <span>Ongoing project</span>
        </label>
      </div>

      <label class="builder-field">
        <span class="builder-label">Summary</span>
        <textarea :value="project.summary" class="builder-textarea" rows="4" @input="updateEntry(index, { summary: ($event.target as HTMLTextAreaElement).value })" />
      </label>

      <StringListEditor
        label="Achievements"
        :model-value="project.achievements"
        @update:model-value="(value) => updateEntry(index, { achievements: value })"
      />
      <StringListEditor
        label="Skills"
        :model-value="project.skills"
        @update:model-value="(value) => updateEntry(index, { skills: value })"
      />

      <label class="builder-field">
        <span class="builder-label">Presentation URL</span>
        <input :value="project.presentationUrl" class="builder-input" type="text" @input="updateEntry(index, { presentationUrl: ($event.target as HTMLInputElement).value })" />
      </label>
    </article>

    <button type="button" class="builder-secondary-button builder-add-button" @click="addEntry">Add project</button>
  </div>
</template>
