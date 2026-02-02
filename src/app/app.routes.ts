import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/guard/guard').then(m => m.Guard),
    title: 'Task Manager - Organize Your Tasks',
  },
  {
    path: 'signin',
    loadComponent: () => import('./pages/signin/signin').then(m => m.Signin),
    title: 'Sign In - Task Manager',
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register').then(m => m.Register),
    title: 'Register - Task Manager',
  },
  {
    path: 'home',
    loadComponent: () => import('./components/layout/main/main').then(m => m.Main),
    title: 'Home - Task Manager',
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/home/home').then(m => m.Home),
        title: 'Home - Task Manager',
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
