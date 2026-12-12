export default defineNuxtConfig({
  compatibilityDate: '2026-01-01',
  build: { transpile: ['gsap'] },
  // Four small static routes need no separate payload cache/files.
  experimental: { payloadExtraction: false },
  devtools: { enabled: false },
  css: ['@fontsource/space-grotesk/latin-500.css','@fontsource/space-grotesk/vietnamese-500.css','~/assets/css/ordered.css','~/assets/css/ordered-sections.css','~/assets/css/slideshow.css','~/assets/css/cinema.css','~/assets/css/cinematic-v7.css'],
  app: { head: { htmlAttrs: { lang: 'en' }, title: 'HerokeyVN - Backend Developer', meta: [{name:'theme-color',content:'#101010'},{name:'description',content:'I build identity systems, messaging tools, and community products.'}], link:[{rel:'icon',href:'/favicon.svg',type:'image/svg+xml'}] } },
  nitro: { prerender: { routes: ['/','/work/sky-sheet-store','/work/fb-messenger-e2ee','/work/sky-auto-piano'], crawlLinks: true } },
  typescript: { strict: true },
});
