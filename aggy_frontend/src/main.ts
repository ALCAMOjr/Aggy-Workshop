import { createApp } from 'vue';
import { createPinia } from 'pinia';
import PrimeVue from 'primevue/config';
import ToastService from 'primevue/toastservice';
import 'primeicons/primeicons.css';
import App from '@/App.vue';
import { AggyTheme } from '@/plugins/aggy-theme';
import { router } from '@/router';
import '@/main.css';

/** Mounts the workshop application and its shared plugins. */
createApp(App)
  .use(createPinia())
  .use(router)
  .use(PrimeVue, { theme: { preset: AggyTheme, options: { darkModeSelector: '.dark' } } })
  .use(ToastService)
  .mount('#app');
