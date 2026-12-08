import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['nuxt-auth-utils'],
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()]
  },
  app: {
    head: {
      title: 'PalembangKost — Peta & Direktori Kos-kosan Sumatera Selatan',
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }
      ],
      meta: [
        {
          name: 'description',
          content:
            'Sistem informasi pemetaan kos-kosan interaktif di Kota Palembang dan Sumatera Selatan. Cari kos berdasarkan lokasi peta, harga, tipe, dan fasilitas.'
        }
      ],
      htmlAttrs: {
        lang: 'id'
      }
    }
  },
  runtimeConfig: {
    supabaseUrl: '',
    supabaseServiceKey: '',
    supabaseBucket: ''
  },
  nitro: {
    preset: 'netlify'
  }
})
