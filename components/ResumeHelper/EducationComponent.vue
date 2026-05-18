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
      institutionName: '',
      fieldOfStudy: '',
      location: '',
      startDate: '',
      endDate: '',
      isActivePosition: false,
      summary: '',
      skills: []
    }
  ])
}
</script>

<template>
  <div class="builder-stack">
    <article
      v-for="(education, index) in content"
      :key="`${index}-${education.institutionName}`"
      class="builder-entry-card"
    >
      <div class="builder-entry-card-header">
        <h4>Education entry {{ index + 1 }}</h4>
        <button type="button" class="builder-danger-button" @click="removeEntry(index)">Remove</button>
      </div>

      <div class="builder-grid-two">
        <label class="builder-field">
          <span class="builder-label">Institution</span>
          <input :value="education.institutionName" class="builder-input" type="text" @input="updateEntry(index, { institutionName: ($event.target as HTMLInputElement).value })" />
        </label>
        <label class="builder-field">
          <span class="builder-label">Field of study</span>
          <input :value="education.fieldOfStudy" class="builder-input" type="text" @input="updateEntry(index, { fieldOfStudy: ($event.target as HTMLInputElement).value })" />
        </label>
      </div>

      <div class="builder-grid-three">
        <label class="builder-field">
          <span class="builder-label">Location</span>
          <input :value="education.location" class="builder-input" type="text" @input="updateEntry(index, { location: ($event.target as HTMLInputElement).value })" />
        </label>
        <label class="builder-field">
          <span class="builder-label">Start date</span>
          <input :value="education.startDate" class="builder-input" type="month" @input="updateEntry(index, { startDate: ($event.target as HTMLInputElement).value })" />
        </label>
        <label class="builder-field">
          <span class="builder-label">End date</span>
          <input :value="education.endDate" class="builder-input" type="month" :disabled="education.isActivePosition" @input="updateEntry(index, { endDate: ($event.target as HTMLInputElement).value })" />
        </label>
      </div>

      <label class="builder-checkbox-field">
        <input :checked="education.isActivePosition" type="checkbox" @change="updateEntry(index, { isActivePosition: ($event.target as HTMLInputElement).checked })" />
        <span>Currently studying here</span>
      </label>

      <label class="builder-field">
        <span class="builder-label">Summary</span>
        <textarea :value="education.summary" class="builder-textarea" rows="4" @input="updateEntry(index, { summary: ($event.target as HTMLTextAreaElement).value })" />
      </label>

      <StringListEditor
        label="Relevant skills"
        :model-value="education.skills"
        @update:model-value="(value) => updateEntry(index, { skills: value })"
      />
    </article>

    <button type="button" class="builder-secondary-button builder-add-button" @click="addEntry">Add education entry</button>
  </div>
</template>
