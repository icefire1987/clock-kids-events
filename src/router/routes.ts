import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/pages/ClockPage.vue'),
  },
  {
    path: '/admin',
    component: () => import('@/pages/AdminPage.vue'),
  },

  // Always leave this as last one.
  {
    path: '/:catchAll(.*)*',
    redirect: '/',
  },
];

export default routes;
