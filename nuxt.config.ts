export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css', '~/assets/css/resume-builder.css'],
  app: {
    head: {
      title: 'NAAW',
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon-atshelper.ico' },
        { rel: 'shortcut icon', href: '/favicon-atshelper.ico' }
      ],
      meta: [
        {
          name: 'description',
          content:
            'NAAW is an ironic resume builder landing page that definitely has millions of users and has almost certainly transformed modern hiring.'
        },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' }
      ]
    }
  }
})
