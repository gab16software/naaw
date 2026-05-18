<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  label: string
  modelValue: string[]
  placeholder?: string
  helper?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [string[]]
}>()

const textValue = computed({
  get: () => (props.modelValue || []).join('\n'),
  set: (value: string) => {
    emit(
      'update:modelValue',
      value
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean)
    )
  }
})
</script>

<template>
  <label class="builder-field">
    <span class="builder-label">{{ label }}</span>
    <textarea
      v-model="textValue"
      class="builder-textarea"
      :placeholder="placeholder || 'One item per line'"
      rows="4"
    />
    <small v-if="helper" class="builder-helper">{{ helper }}</small>
  </label>
</template>
