import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import { vMagnetic } from './composables/vMagnetic'
import { i18n, setLocale } from './i18n'
import { createAppRouter } from './router'

setLocale(i18n.global.locale.value)

const router = createAppRouter()
const app = createApp(App).use(createPinia()).use(i18n).use(router).directive('magnetic', vMagnetic)

// Cede a thread entre avaliar os módulos e montar (evita uma única tarefa longa).
void router.isReady().then(() => setTimeout(() => app.mount('#app'), 0))
