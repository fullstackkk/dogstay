import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'map',
      component: () => import('@/views/MapView.vue'),
    },
    {
      path: '/ads',
      name: 'my-ads',
      component: () => import('@/views/MyAdsView.vue'),
    },
    {
      path: '/ads/create',
      name: 'create-ad',
      component: () => import('@/views/CreateAdView.vue'),
    },
    {
      path: '/ads/:id',
      name: 'ad-detail',
      component: () => import('@/views/AdDetailView.vue'),
    },
    {
      path: '/ads/:id/edit',
      name: 'edit-ad',
      component: () => import('@/views/EditAdView.vue'),
    },
    {
      path: '/applications',
      name: 'applications',
      component: () => import('@/views/ApplicationsView.vue'),
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('@/views/ProfileView.vue'),
    },
    {
      path: '/profile/:id',
      name: 'user-profile',
      component: () => import('@/views/UserProfileView.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
});

export default router;

