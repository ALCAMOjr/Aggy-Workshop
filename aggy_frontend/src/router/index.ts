import { createRouter, createWebHistory } from 'vue-router';
import Home from '@/components/Home.vue';
import Tracking from '@/components/Tracking.vue';

/** Public client routes. */
export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/home' },
    { path: '/home', component: Home },
    { path: '/tracking/:token', component: Tracking },
  ],
});
