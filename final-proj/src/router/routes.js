const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/pages/LoginPage.vue'),
    meta: { guestOnly: true },
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: { name: 'movies' } },
      {
        path: 'movies',
        name: 'movies',
        component: () => import('@/pages/MoviesPage.vue'),
      },
      {
        path: 'movies/:id',
        name: 'movie-detail',
        props: true,
        component: () => import('@/pages/MovieDetailPage.vue'),
      },
      {
        path: 'watchlist',
        name: 'watchlist',
        component: () => import('@/pages/WatchlistPage.vue'),
      },
      {
        path: 'stats',
        name: 'stats',
        component: () => import('@/pages/StatsPage.vue'),
      },
    ],
  },
  {
    path: '/:catchAll(.*)*',
    name: 'not-found',
    component: () => import('@/pages/ErrorNotFound.vue'),
  },
]

export default routes
