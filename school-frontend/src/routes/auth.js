// src/routes/auth.js
import { lazy } from 'react';

export const authRoutes = [
  {
    path: '/login',
    component: lazy(() => import('../pages/auth/Login'))
  },
  {
    path: '/register',
    component: lazy(() => import('../pages/auth/Register'))
  },
  {
    path: '/verify-email',
    component: lazy(() => import('../pages/auth/EmailVerification'))
  },
  {
    path: '/agreement',
    component: lazy(() => import('../pages/auth/Agreement'))
  }
];