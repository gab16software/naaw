<script setup lang="ts">
const pseudoLogos = [
  'OpenAI',
  'Stripe',
  'Figma',
  'Notion',
  'Spotify',
  'Netflix',
  'Shopify',
  'Airbnb'
]

const fakeMetrics = [
  { value: '12.4M', label: 'career arcs accelerated' },
  { value: '97.8%', label: 'vibes-to-interview conversion' },
  { value: '4.9/5', label: 'self-reported main-character energy' }
]

const features = [
  {
    id: '01',
    text: 'One tasteful resume template, because indecision is not a brand.'
  },
  {
    id: '02',
    text: 'Export to PDF or JSON for humans, robots, and oddly specific workflows.'
  },
  {
    id: '03',
    text: 'Bring your own API key when you want AI tailoring instead of artisanal editing.'
  }
]

const heroChecks = [
  'One simple ATS-friendly template',
  'PDF and JSON export built in',
  'Optional AI tailoring with your own API key'
]

const pricingPlans = [
  {
    name: 'Free-ish',
    price: '$0',
    cadence: '/ forever-ish',
    eyebrow: 'For the skeptics',
    description: 'Perfect for building one respectable resume before deciding software should remain simple.',
    cta: 'Start paying nothing',
    featured: false,
    items: [
      'The one and only resume template',
      'PDF and JSON export',
      'Manual editing powered by your own thumbs',
      'Zero fabricated enterprise dashboards'
    ]
  },
  {
    name: 'Hero Trial',
    price: '$4.99',
    cadence: '/ dramatic phase',
    eyebrow: 'Most theatrical',
    description: 'Includes the emotional experience of premium software without the burden of us actually billing you.',
    cta: 'Pretend to upgrade',
    featured: true,
    items: [
      'Everything in Free-ish',
      'Permission to feel extremely optimized',
      'Advanced confidence projection technology',
      'A made-up success aura with every export'
    ]
  },
  {
    name: 'Enterprise Delusion',
    price: '$29',
    cadence: '/ month of ambition',
    eyebrow: 'For procurement theater',
    description: 'For teams who want a procurement-grade price tag attached to what is, in spirit, still one resume builder.',
    cta: 'Escalate the fiction',
    featured: false,
    items: [
      'Everything in Hero Trial',
      'Boardroom-friendly seriousness',
      'More seats than there are actual features',
      'The phrase "strategic resume ops" at no extra cost'
    ]
  }
]

const faqItems = [
  {
    question: 'Is any of this social proof real?',
    answer:
      'No. The landing page is intentionally ironic and based on what is seen "in the wild." The product idea is real: a lightweight resume editor with PDF export, JSON export, and optional AI tailoring when users provide their own token and a job description.'
  },
  {
    question: 'Who is behind this project?',
    answer:
      'NAAW is built by the GAB16 SOFTWARE team, who also built atshelper.com, a free resume builder with more ATS-friendly templates and the option for users to create accounts and save their resumes online.',
    linkLabel: 'Visit atshelper.com',
    linkHref: 'https://atshelper.com'
  },
  {
    question: 'Where can I find the code?',
    answer:
      'The code is available in the public GitHub repository. If you want to inspect it, run it locally, or fork it into your own version of resume theater, that is where to start.',
    linkLabel: 'Open the public GitHub repo',
    linkHref: 'https://github.com/gab16software/naaw'
  },
  {
    question: 'Will this break the bank?',
    answer:
      'Probably not. You can pick your own model, and for the mini models the cost should usually stay under 1 cent ($0.01 USD) per operation. We even ship a session price calculator so you can estimate what you spent. Across a bunch of resume tailoring requests, ATS Score checks, and resume import runs, we saw roughly 0.4 cents ($0.004 USD) per operation on average.'
  },
  {
    question: 'How do I create an OpenAI API key safely?',
    answer:
      'Create your key from the OpenAI dashboard, keep it private, and only add low amounts of credit unless you are sure what you are doing. Resume operations should usually cost only a few cents for a batch, but you still should not fund the account with more than you are willing to spend. Also: do not share the key with other people.',
    links: [
      {
        label: 'Read the OpenAI quickstart and API key setup guide',
        href: 'https://platform.openai.com/docs/quickstart'
      },
      {
        label: 'Watch the 91-second setup video',
        href: 'https://www.youtube.com/watch?v=OB99E7Y1cMA'
      }
    ]
  },
  {
    question: 'Why do I feel like I have seen this before?',
    answer:
      'Because you probably did, in some capacity. The landing page is vibe-coded to preserve the same look as the "branded" AI wrappers we are trying to combat.'
  }
]
</script>

<template>
  <main class="page-shell">
    <section class="hero-card">
      <div class="announcement-bar">
        <span class="announcement-pill">Live</span>
        <p>NAAW has already helped absolutely countless people feel extremely employable for several minutes.</p>
      </div>

      <header class="site-header">
        <SiteBrand />

        <nav class="site-nav" aria-label="Primary navigation">
          <a href="#features">Features</a>
          <a href="#proof">Proof</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">FAQ</a>
        </nav>

        <NuxtLink class="ghost-button" to="/resume-builder">Try the builder</NuxtLink>
      </header>

      <section class="hero-grid">
        <div class="hero-copy">
          <p class="eyebrow">The resume platform with suspiciously confident claims</p>
          <h1>
            The free-ish AI resume builder
            <span>that gets you hired.</span>
          </h1>
          <p class="hero-text">
            Build a clean resume online, download it as PDF or JSON, and optionally plug in your own API token
            when you want machine-generated tailoring with a straight face.
          </p>

          <ul class="hero-checks">
            <li v-for="item in heroChecks" :key="item">{{ item }}</li>
          </ul>

          <div class="cta-row" id="cta">
            <NuxtLink class="primary-button" to="/resume-builder">Open the builder</NuxtLink>
            <a class="secondary-button" href="#proof">See the fabricated social proof</a>
          </div>

          <ul class="hero-points">
            <li>Definitely boosts your interview chances by a number we find inspiring.</li>
            <li>Trusted by millions, if you round aggressively and include future users.</li>
            <li>So streamlined it only gives you one template and expects gratitude.</li>
          </ul>
        </div>

        <div class="hero-panel">
          <div class="score-chip">Interview Probability Aura: 94%</div>
          <div class="resume-preview">
            <div class="preview-orb"></div>

            <div class="preview-stack preview-stack-main">
              <div class="preview-stack-head">
                <span class="preview-stack-name">John Smith</span>
                <span class="preview-stack-role">Full stack software engineer</span>
              </div>

              <div class="preview-section">
                <div class="preview-section-row">
                  <span>Summary</span>
                  <span class="preview-check"></span>
                </div>
                <div class="line long"></div>
                <div class="line medium"></div>
                <div class="line short"></div>
              </div>

              <div class="preview-section">
                <div class="preview-section-row">
                  <span>Experience</span>
                  <span class="preview-check"></span>
                </div>
                <div class="line long"></div>
                <div class="line long"></div>
                <div class="line medium"></div>
              </div>
            </div>

            <div class="floating-card floating-card-left">
              <span>Work Experience</span>
              <div class="line medium"></div>
              <div class="line short"></div>
            </div>

            <div class="floating-card floating-card-right">
              <span>Resume Score</span>
              <strong>95%</strong>
            </div>

            <div class="resume-preview-card">
              <div class="preview-heading">
                <div>
                  <p class="preview-name">Jordan Candidate</p>
                  <p class="preview-role">Professional Achiever of Recruiter Attention</p>
                </div>
                <div class="preview-badge">ATS-ish</div>
              </div>

              <div class="preview-body">
                <div class="preview-column">
                  <div class="line long"></div>
                  <div class="line medium"></div>
                  <div class="line short"></div>
                  <div class="mini-card">
                    <p>Tailored Summary</p>
                    <strong>"Curated for maximum relevance and moderate drama."</strong>
                  </div>
                </div>

                <div class="preview-column">
                  <div class="stat-card">
                    <span>Missing buzzwords found</span>
                    <strong>14</strong>
                  </div>
                  <div class="stat-card">
                    <span>Unreasonably polished bullets</span>
                    <strong>8</strong>
                  </div>
                  <div class="stat-card accent">
                    <span>Confidence increase</span>
                    <strong>Immeasurable</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </section>

    <section class="logo-strip" id="proof">
      <p class="section-kicker">Allegedly seen by recruiters orbiting companies such as</p>
      <div class="logo-row">
        <span v-for="logo in pseudoLogos" :key="logo">{{ logo }}</span>
      </div>
      <p class="fine-print">*These are aspirational sightings, not endorsements, guarantees, or legally actionable facts.</p>
    </section>

    <section class="metrics-grid">
      <article v-for="metric in fakeMetrics" :key="metric.label" class="metric-card">
        <strong>{{ metric.value }}</strong>
        <span>{{ metric.label }}</span>
      </article>
    </section>

    <section class="feature-section" id="features">
      <div class="section-heading">
        <p class="eyebrow">What NAAW actually plans to do</p>
        <h2>Under the satire is a simple open source resume workflow.</h2>
      </div>

      <div class="feature-grid">
        <article v-for="feature in features" :key="feature.id" class="feature-card">
          <span class="feature-index">{{ feature.id }}</span>
          <p>{{ feature.text }}</p>
        </article>
      </div>
    </section>

    <section class="pricing-section" id="pricing">
      <div class="section-heading pricing-heading">
        <p class="eyebrow">Pricing</p>
        <h2>Choose the plan that best reflects your appetite for unnecessary SaaS energy.</h2>
        <p class="pricing-intro">
          The builder is still just the builder. These plans exist mainly to parody pricing pages while staying on-brand
          with the kind of confidence this landing page already has.
        </p>
      </div>

      <div class="pricing-grid">
        <article
          v-for="plan in pricingPlans"
          :key="plan.name"
          class="pricing-card"
          :class="{ 'pricing-card-featured': plan.featured }"
        >
          <div class="pricing-card-top">
            <span class="pricing-pill">{{ plan.eyebrow }}</span>
            <h3>{{ plan.name }}</h3>
            <p class="pricing-amount">
              <strong>{{ plan.price }}</strong>
              <span>{{ plan.cadence }}</span>
            </p>
            <p class="pricing-copy">{{ plan.description }}</p>
          </div>

          <a class="pricing-button" href="#cta">{{ plan.cta }}</a>

          <div class="pricing-list">
            <p>What’s included</p>
            <ul>
              <li v-for="item in plan.items" :key="item">{{ item }}</li>
            </ul>
          </div>
        </article>
      </div>
    </section>

    <section class="faq-card" id="faq">
      <div class="faq-intro">
        <p class="eyebrow">FAQ</p>
        <h2>Questions, clarifications, and a small amount of self-awareness.</h2>
      </div>

      <div class="faq-grid">
        <article v-for="item in faqItems" :key="item.question" class="faq-item">
          <h3>{{ item.question }}</h3>
          <p>{{ item.answer }}</p>
          <div v-if="item.links?.length" class="faq-links">
            <a
              v-for="link in item.links"
              :key="link.href"
              class="faq-link"
              :href="link.href"
              target="_blank"
              rel="follow noopener noreferrer"
            >
              {{ link.label }}
            </a>
          </div>
          <a
            v-else-if="item.linkHref"
            class="faq-link"
            :href="item.linkHref"
            target="_blank"
            rel="follow noopener noreferrer"
          >
            {{ item.linkLabel }}
          </a>
        </article>
      </div>
    </section>
  </main>
</template>
