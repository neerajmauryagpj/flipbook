export default defineNuxtPlugin(() => {
  if (!import.meta.client || !('serviceWorker' in navigator)) return

  const config = useRuntimeConfig()
  const base = config.app.baseURL || '/'
  const swUrl = `${base.endsWith('/') ? base : `${base}/`}sw.js`
  const scope = base.endsWith('/') ? base : `${base}/`

  const register = () => {
    navigator.serviceWorker.register(swUrl, { scope }).catch((err) => {
      console.error('Service worker registration failed:', err)
    })
  }

  if (document.readyState === 'complete') {
    register()
  } else {
    window.addEventListener('load', register, { once: true })
  }
})
