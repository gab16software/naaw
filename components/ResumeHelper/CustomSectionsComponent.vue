<script setup lang="ts">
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
      name: '',
      subtitle: '',
      content: '',
      isVisible: true,
      order: props.content.length + 1
    }
  ])
}
</script>

<template>
  <div class="builder-stack">
    <article
      v-for="(customSection, index) in content"
      :key="`${index}-${customSection.name}`"
      class="builder-entry-card"
    >
      <div class="builder-entry-card-header">
        <h4>Custom section {{ index + 1 }}</h4>
        <button type="button" class="builder-danger-button" @click="removeEntry(index)">Remove</button>
      </div>

      <div class="builder-grid-two">
        <label class="builder-field">
          <span class="builder-label">Section name</span>
          <input :value="customSection.name" class="builder-input" type="text" @input="updateEntry(index, { name: ($event.target as HTMLInputElement).value })" />
        </label>
        <label class="builder-field">
          <span class="builder-label">Subtitle</span>
          <input :value="customSection.subtitle" class="builder-input" type="text" @input="updateEntry(index, { subtitle: ($event.target as HTMLInputElement).value })" />
        </label>
      </div>

      <label class="builder-field">
        <span class="builder-label">Content</span>
        <textarea :value="customSection.content" class="builder-textarea" rows="5" @input="updateEntry(index, { content: ($event.target as HTMLTextAreaElement).value })" />
      </label>
    </article>

    <button type="button" class="builder-secondary-button builder-add-button" @click="addEntry">Add custom section</button>
  </div>
</template>
