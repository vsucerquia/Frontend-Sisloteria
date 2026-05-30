import { Routes } from '@angular/router';

import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    loadComponent: () => import('./features/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./features/shell/shell-layout.page').then((m) => m.ShellLayoutPage),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./features/home/home.page').then((m) => m.HomePage),
      },
      {
        path: 'jugadores',
        loadComponent: () => import('./features/crud/crud.page').then((m) => m.CrudPage),
        data: { resource: 'jugadores' },
      },
      {
        path: 'juegos',
        loadComponent: () => import('./features/crud/crud.page').then((m) => m.CrudPage),
        data: { resource: 'juegos' },
      },
      {
        path: 'sorteos',
        loadComponent: () => import('./features/crud/crud.page').then((m) => m.CrudPage),
        data: { resource: 'sorteos' },
      },
      {
        path: 'boletos',
        loadComponent: () => import('./features/crud/crud.page').then((m) => m.CrudPage),
        data: { resource: 'boletos' },
      },
      {
        path: 'premios',
        loadComponent: () => import('./features/crud/crud.page').then((m) => m.CrudPage),
        data: { resource: 'premios' },
      },
      {
        path: 'pagos',
        loadComponent: () => import('./features/crud/crud.page').then((m) => m.CrudPage),
        data: { resource: 'pagos' },
      },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
