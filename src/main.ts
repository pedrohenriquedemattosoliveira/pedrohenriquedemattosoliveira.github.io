import './assets/main.css'

// Carrega o app só depois de o navegador pintar a casca estática (nome). O timer cobre abas em
// segundo plano e navegadores sem a Paint Timing API.
let started = false
function boot() {
  if (started) return
  started = true
  void import('./boot')
}
try {
  new PerformanceObserver((list, observer) => {
    if (!list.getEntriesByName('first-contentful-paint').length) return
    observer.disconnect()
    setTimeout(boot, 0)
  }).observe({ type: 'paint', buffered: true })
} catch {
  boot()
}
// Rotas sem casca não têm conteúdo para pintar antes do app.
if (!document.querySelector('#app h1')) boot()
setTimeout(boot, 1500)
