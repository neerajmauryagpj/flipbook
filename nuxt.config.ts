// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: false },
  modules: [
    '@nuxt/image'
  ],
  css: [
    '~/assets/css/main.css'
  ],
  devServer: {
    host: '0.0.0.0',
  },
  app: {
    baseURL: '/flipbook/',
    head: {
      title: 'Neeraj weds Anamika ❤️',
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>💖</text></svg>" },
        { rel: 'icon', type: 'image/png', sizes: '192x192', href: '/flipbook/icons/icon-192.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/flipbook/icons/apple-touch-icon.png' },
        { rel: 'manifest', href: '/flipbook/manifest.webmanifest' }
      ],
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#c5838e' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
        { name: 'apple-mobile-web-app-title', content: 'N & A Album' },
        { hid: 'description', name: 'description', content: 'Neeraj & Anamika Wedding Photo Album' }
      ]
    }
  },
  nitro: {
    prerender: {
      routes: ['/api/book-data.json']
    }
  }
})
