<script setup lang="ts">
import { computed } from 'vue'
import {
  filledList,
  formatDates,
  formatLinkedinLabel,
  formatUrl,
  getVisibleSections,
  hasFilledList,
  toDisplayFormat
} from '~/utils/resumeFormatting'

const props = defineProps<{
  data: Record<string, any>
  nameHeadingTag?: string
}>()

const visibleSections = computed(() => getVisibleSections(props.data))

function headerContactInfo(metadata: Record<string, string>) {
  return [
    metadata.location || metadata.address,
    metadata.email,
    metadata.phone,
    metadata.linkedin ? formatLinkedinLabel(metadata.linkedin) : '',
    metadata.website
  ].filter(Boolean)
}
</script>

<template>
  <div class="resume4-sheet">
    <div class="resume4-base">
      <div v-for="section in visibleSections" :key="section.name">
        <template v-if="section.name === 'userMetadata'">
          <component :is="nameHeadingTag || 'h1'" class="resume4-name">
            {{ section.content.fullName }}
          </component>
          <p v-if="section.content.jobTitle" class="resume4-title">{{ section.content.jobTitle }}</p>
          <p v-if="headerContactInfo(section.content).length" class="resume4-contact">
            {{ headerContactInfo(section.content).join(' | ') }}
          </p>

          <section v-if="section.content.summary" class="resume4-section">
            <h2 class="resume4-section-title">Summary</h2>
            <hr class="resume4-rule" />
            <p class="resume4-summary">{{ section.content.summary }}</p>
          </section>
        </template>

        <section v-else-if="section.name === 'skills'" class="resume4-section">
          <h2 class="resume4-section-title">Skills</h2>
          <hr class="resume4-rule" />
          <p v-if="section.content.softSkills?.length" class="resume4-inline-list">
            <strong>Soft Skills:</strong> {{ section.content.softSkills.join(' | ') }}
          </p>
          <p v-if="section.content.hardSkills?.length" class="resume4-inline-list">
            <strong>Hard Skills:</strong> {{ section.content.hardSkills.join(' | ') }}
          </p>
        </section>

        <section v-else-if="section.name === 'workExperience'" class="resume4-section">
          <h2 class="resume4-section-title">Work Experience</h2>
          <hr class="resume4-rule" />
          <article v-for="job in section.content" :key="`${job.companyName}-${job.title}`" class="resume4-item">
            <div class="resume4-row">
              <div>
                <h3 class="resume4-row-title">{{ job.companyName }}</h3>
                <p class="resume4-row-subtitle">
                  {{ job.title }}<span v-if="job.location"> | {{ job.location }}</span>
                </p>
              </div>
              <p class="resume4-row-meta">{{ formatDates(job.startDate, job.endDate, job.isActivePosition) }}</p>
            </div>
            <p v-if="job.summary" class="resume4-copy">{{ job.summary }}</p>
            <ul v-if="hasFilledList(job.responsibilities)" class="resume4-list">
              <li v-for="responsibility in filledList(job.responsibilities)" :key="responsibility">{{ responsibility }}</li>
            </ul>
            <ul v-if="hasFilledList(job.achievements)" class="resume4-list">
              <li v-for="achievement in filledList(job.achievements)" :key="achievement">{{ achievement }}</li>
            </ul>
            <p v-if="job.techStack?.length" class="resume4-inline-list">
              <strong>Tech Stack:</strong> {{ job.techStack.join(' | ') }}
            </p>
          </article>
        </section>

        <section v-else-if="section.name === 'education'" class="resume4-section">
          <h2 class="resume4-section-title">Education</h2>
          <hr class="resume4-rule" />
          <article v-for="education in section.content" :key="`${education.institutionName}-${education.fieldOfStudy}`" class="resume4-item">
            <div class="resume4-row">
              <div>
                <h3 class="resume4-row-title">{{ education.institutionName }}</h3>
                <p class="resume4-row-subtitle">
                  {{ education.fieldOfStudy }}<span v-if="education.location"> | {{ education.location }}</span>
                </p>
              </div>
              <p class="resume4-row-meta">
                {{ toDisplayFormat(education.startDate) }}
                <span v-if="education.startDate || education.endDate"> - </span>
                {{ education.isActivePosition ? 'Present' : (toDisplayFormat(education.endDate) || 'Present') }}
              </p>
            </div>
            <p v-if="education.summary" class="resume4-copy">{{ education.summary }}</p>
            <p v-if="education.skills?.length" class="resume4-inline-list">
              <strong>Relevant Skills:</strong> {{ education.skills.join(' | ') }}
            </p>
          </article>
        </section>

        <section v-else-if="section.name === 'certifications'" class="resume4-section">
          <h2 class="resume4-section-title">Certifications</h2>
          <hr class="resume4-rule" />
          <article v-for="certification in section.content" :key="`${certification.title}-${certification.credentialId}`" class="resume4-item">
            <div class="resume4-row">
              <div>
                <h3 class="resume4-row-title">{{ certification.title }}</h3>
                <p class="resume4-row-subtitle">{{ certification.organization }}</p>
              </div>
              <p class="resume4-row-meta">
                {{ formatDates(certification.startDate, certification.endDate, certification.isActivePosition) }}
              </p>
            </div>
            <p v-if="certification.credentialLink" class="resume4-inline-list">
              <a class="resume4-link" :href="formatUrl(certification.credentialLink)" target="_blank" rel="noreferrer">
                View credential
              </a>
            </p>
          </article>
        </section>

        <section v-else-if="section.name === 'projects'" class="resume4-section">
          <h2 class="resume4-section-title">Projects</h2>
          <hr class="resume4-rule" />
          <article v-for="project in section.content" :key="project.title" class="resume4-item">
            <div class="resume4-row">
              <div>
                <h3 class="resume4-row-title">{{ project.title }}</h3>
                <p v-if="project.subtitle" class="resume4-row-subtitle">{{ project.subtitle }}</p>
              </div>
              <p class="resume4-row-meta">{{ formatDates(project.startDate, project.endDate, project.isActivePosition) }}</p>
            </div>
            <p v-if="project.summary" class="resume4-copy">{{ project.summary }}</p>
            <ul v-if="hasFilledList(project.achievements)" class="resume4-list">
              <li v-for="achievement in filledList(project.achievements)" :key="achievement">{{ achievement }}</li>
            </ul>
            <p v-if="project.skills?.length" class="resume4-inline-list">
              <strong>Skills:</strong> {{ project.skills.join(' | ') }}
            </p>
            <p v-if="project.presentationUrl" class="resume4-inline-list">
              <a class="resume4-link" :href="formatUrl(project.presentationUrl)" target="_blank" rel="noreferrer">
                {{ project.presentationUrl }}
              </a>
            </p>
          </article>
        </section>

        <section v-else-if="section.name === 'customSections'" class="resume4-section">
          <article v-for="customSection in section.content" :key="customSection.name" class="resume4-item">
            <h2 class="resume4-section-title">{{ customSection.name }}</h2>
            <hr class="resume4-rule" />
            <p v-if="customSection.subtitle" class="resume4-row-subtitle">{{ customSection.subtitle }}</p>
            <p class="resume4-copy">{{ customSection.content }}</p>
          </article>
        </section>
      </div>
    </div>
  </div>
</template>
