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
      organization: '',
      startDate: '',
      endDate: '',
      isActivePosition: false,
      credentialId: '',
      credentialLink: '',
      skills: []
    }
  ])
}
</script>

<template>
  <div class="builder-stack">
    <article
      v-for="(certification, index) in content"
      :key="`${index}-${certification.title}`"
      class="builder-entry-card"
    >
      <div class="builder-entry-card-header">
        <h4>Certification {{ index + 1 }}</h4>
        <button type="button" class="builder-danger-button" @click="removeEntry(index)">Remove</button>
      </div>

      <div class="builder-grid-two">
        <label class="builder-field">
          <span class="builder-label">Title</span>
          <input :value="certification.title" class="builder-input" type="text" @input="updateEntry(index, { title: ($event.target as HTMLInputElement).value })" />
        </label>
        <label class="builder-field">
          <span class="builder-label">Organization</span>
          <input :value="certification.organization" class="builder-input" type="text" @input="updateEntry(index, { organization: ($event.target as HTMLInputElement).value })" />
        </label>
      </div>

      <div class="builder-grid-three">
        <label class="builder-field">
          <span class="builder-label">Start date</span>
          <input :value="certification.startDate" class="builder-input" type="month" @input="updateEntry(index, { startDate: ($event.target as HTMLInputElement).value })" />
        </label>
        <label class="builder-field">
          <span class="builder-label">End date</span>
          <input :value="certification.endDate" class="builder-input" type="month" :disabled="certification.isActivePosition" @input="updateEntry(index, { endDate: ($event.target as HTMLInputElement).value })" />
        </label>
        <label class="builder-checkbox-field">
          <input :checked="certification.isActivePosition" type="checkbox" @change="updateEntry(index, { isActivePosition: ($event.target as HTMLInputElement).checked })" />
          <span>Still active</span>
        </label>
      </div>

      <div class="builder-grid-two">
        <label class="builder-field">
          <span class="builder-label">Credential ID</span>
          <input :value="certification.credentialId" class="builder-input" type="text" @input="updateEntry(index, { credentialId: ($event.target as HTMLInputElement).value })" />
        </label>
        <label class="builder-field">
          <span class="builder-label">Credential link</span>
          <input :value="certification.credentialLink" class="builder-input" type="text" @input="updateEntry(index, { credentialLink: ($event.target as HTMLInputElement).value })" />
        </label>
      </div>

      <StringListEditor
        label="Skills"
        :model-value="certification.skills"
        @update:model-value="(value) => updateEntry(index, { skills: value })"
      />
    </article>

    <button type="button" class="builder-secondary-button builder-add-button" @click="addEntry">Add certification</button>
  </div>
</template>
