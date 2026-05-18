<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import CertificationComponent from '~/components/ResumeHelper/CertificationComponent.vue'
import CustomSectionsComponent from '~/components/ResumeHelper/CustomSectionsComponent.vue'
import EducationComponent from '~/components/ResumeHelper/EducationComponent.vue'
import ProjectComponent from '~/components/ResumeHelper/ProjectComponent.vue'
import SkillsComponent from '~/components/ResumeHelper/SkillsComponent.vue'
import UserMetadataComponent from '~/components/ResumeHelper/UserMetadataComponent.vue'
import WorkExperienceComponent from '~/components/ResumeHelper/WorkExperienceComponent.vue'

const props = defineProps<{
  resumeData: Record<string, any>
}>()

const emit = defineEmits<{
  updateResume: [Record<string, any>]
  openJsonImport: []
}>()

const editableResume = ref(JSON.parse(JSON.stringify(props.resumeData)))
const currentActiveSection = ref('userMetadata')

watch(
  () => props.resumeData,
  (value) => {
    editableResume.value = JSON.parse(JSON.stringify(value))
  },
  { deep: true }
)

const orderedSections = computed(() =>
  [...editableResume.value.sections].sort((a, b) => a.order - b.order)
)

function componentName(sectionName: string) {
  return {
    userMetadata: UserMetadataComponent,
    skills: SkillsComponent,
    workExperience: WorkExperienceComponent,
    education: EducationComponent,
    certifications: CertificationComponent,
    projects: ProjectComponent,
    customSections: CustomSectionsComponent
  }[sectionName]
}

function formatSectionTitle(sectionName: string) {
  return sectionName
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/^./, (character) => character.toUpperCase())
}

function emitUpdatedResume() {
  emit('updateResume', JSON.parse(JSON.stringify(editableResume.value)))
}

function updateSectionContent(sectionName: string, updatedContent: any) {
  const section = editableResume.value.sections.find((entry: any) => entry.name === sectionName)
  if (!section) {
    return
  }

  section.content = updatedContent
  emitUpdatedResume()
}

function moveSection(sectionName: string, direction: -1 | 1) {
  const sections = [...orderedSections.value]
  const index = sections.findIndex((section) => section.name === sectionName)
  const targetIndex = index + direction

  if (index < 0 || targetIndex < 0 || targetIndex >= sections.length) {
    return
  }

  ;[sections[index], sections[targetIndex]] = [sections[targetIndex], sections[index]]
  sections.forEach((section, sectionIndex) => {
    section.order = sectionIndex + 1
  })
  editableResume.value.sections = sections
  emitUpdatedResume()
}
</script>

<template>
  <section class="builder-editor-card">
    <div class="builder-editor-header">
      <div>
        <h2>Resume data</h2>
        <p class="builder-muted">Expand a section, edit fields, and the preview updates immediately.</p>
      </div>
      <button type="button" class="builder-secondary-button" @click="emit('openJsonImport')">Edit JSON</button>
    </div>

    <div class="builder-accordion">
      <article v-for="section in orderedSections" :key="section.name" class="builder-accordion-item">
        <div class="builder-accordion-header">
          <button
            type="button"
            class="builder-accordion-toggle"
            @click="currentActiveSection = currentActiveSection === section.name ? '' : section.name"
          >
            <span class="builder-accordion-title">{{ formatSectionTitle(section.name) }}</span>
            <span class="builder-accordion-hint">
              (click to {{ currentActiveSection === section.name ? 'collapse' : 'expand' }})
            </span>
          </button>

          <div class="builder-accordion-actions">
            <label class="builder-checkbox-field builder-checkbox-inline">
              <input
                v-model="section.isVisible"
                type="checkbox"
                :disabled="section.name === 'userMetadata'"
                @click.stop
                @change="emitUpdatedResume"
              />
              <span>Visible</span>
            </label>

            <button
              type="button"
              class="builder-icon-button"
              :disabled="section.name === 'userMetadata'"
              @click.stop
              @click="moveSection(section.name, -1)"
            >
              ↑
            </button>
            <button
              type="button"
              class="builder-icon-button"
              :disabled="section.name === 'userMetadata'"
              @click.stop
              @click="moveSection(section.name, 1)"
            >
              ↓
            </button>
          </div>
        </div>

        <div v-if="currentActiveSection === section.name" class="builder-accordion-panel">
          <component
            :is="componentName(section.name)"
            :content="section.content"
            @update-content="updateSectionContent(section.name, $event)"
          />
        </div>
      </article>
    </div>
  </section>
</template>
