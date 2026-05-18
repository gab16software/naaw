<script setup lang="ts">
import StringListEditor from '~/components/ResumeHelper/StringListEditor.vue'

const props = defineProps<{
  content: Array<Record<string, any>>
}>()

const emit = defineEmits<{
  updateContent: [Array<Record<string, any>>]
}>()

function updateEntry(index: number, updates: Record<string, any>) {
  const next = props.content.map((entry, entryIndex) =>
    entryIndex === index ? { ...entry, ...updates } : entry
  )
  emit('updateContent', next)
}

function removeEntry(index: number) {
  emit(
    'updateContent',
    props.content.filter((_, entryIndex) => entryIndex !== index)
  )
}

function addEntry() {
  emit('updateContent', [
    ...props.content,
    {
      companyName: '',
      title: '',
      location: '',
      employmentType: '',
      startDate: '',
      endDate: '',
      isActivePosition: false,
      summary: '',
      responsibilities: [],
      achievements: [],
      techStack: []
    }
  ])
}
</script>

<template>
  <div class="builder-stack">
    <article
      v-for="(work, index) in content"
      :key="`${index}-${work.companyName}-${work.title}`"
      class="builder-entry-card"
    >
      <div class="builder-entry-card-header">
        <h4>Work entry {{ index + 1 }}</h4>
        <button type="button" class="builder-danger-button" @click="removeEntry(index)">Remove</button>
      </div>

      <div class="builder-grid-two">
        <label class="builder-field">
          <span class="builder-label">Company</span>
          <input :value="work.companyName" class="builder-input" type="text" @input="updateEntry(index, { companyName: ($event.target as HTMLInputElement).value })" />
        </label>
        <label class="builder-field">
          <span class="builder-label">Position title</span>
          <input :value="work.title" class="builder-input" type="text" @input="updateEntry(index, { title: ($event.target as HTMLInputElement).value })" />
        </label>
      </div>

      <div class="builder-grid-two">
        <label class="builder-field">
          <span class="builder-label">Location</span>
          <input :value="work.location" class="builder-input" type="text" @input="updateEntry(index, { location: ($event.target as HTMLInputElement).value })" />
        </label>
        <label class="builder-field">
          <span class="builder-label">Employment type</span>
          <input :value="work.employmentType" class="builder-input" type="text" @input="updateEntry(index, { employmentType: ($event.target as HTMLInputElement).value })" />
        </label>
      </div>

      <div class="builder-grid-three">
        <label class="builder-field">
          <span class="builder-label">Start date</span>
          <input :value="work.startDate" class="builder-input" type="month" @input="updateEntry(index, { startDate: ($event.target as HTMLInputElement).value })" />
        </label>
        <label class="builder-field">
          <span class="builder-label">End date</span>
          <input :value="work.endDate" class="builder-input" type="month" :disabled="work.isActivePosition" @input="updateEntry(index, { endDate: ($event.target as HTMLInputElement).value })" />
        </label>
        <label class="builder-checkbox-field">
          <input :checked="work.isActivePosition" type="checkbox" @change="updateEntry(index, { isActivePosition: ($event.target as HTMLInputElement).checked })" />
          <span>Current role</span>
        </label>
      </div>

      <label class="builder-field">
        <span class="builder-label">Summary</span>
        <textarea :value="work.summary" class="builder-textarea" rows="4" @input="updateEntry(index, { summary: ($event.target as HTMLTextAreaElement).value })" />
      </label>

      <StringListEditor
        label="Responsibilities"
        :model-value="work.responsibilities"
        @update:model-value="(value) => updateEntry(index, { responsibilities: value })"
      />
      <StringListEditor
        label="Achievements"
        :model-value="work.achievements"
        @update:model-value="(value) => updateEntry(index, { achievements: value })"
      />
      <StringListEditor
        label="Tech stack"
        :model-value="work.techStack"
        @update:model-value="(value) => updateEntry(index, { techStack: value })"
      />
    </article>

    <button type="button" class="builder-secondary-button builder-add-button" @click="addEntry">Add work entry</button>
  </div>
</template>
