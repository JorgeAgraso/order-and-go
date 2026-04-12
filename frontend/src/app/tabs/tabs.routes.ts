import { Routes } from '@angular/router';
import { TabsPage } from './tabs.page';
import { cafeteriaGuard } from '../guards/cafeteria.guard';

export const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'menu',
        loadComponent: () =>
          import('../menu/tab1.page').then((m) => m.Tab1Page),
      },
      {
        path: 'orders',
        loadComponent: () =>
          import('../orders/tab2.page').then((m) => m.Tab2Page),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('../profile/tab3.page').then((m) => m.Tab3Page),
      },
      {
        path: 'admin',
        canActivate: [cafeteriaGuard],
        loadComponent: () =>
          import('../admin/admin-users.page').then((m) => m.AdminUsersPage),
      },
      {
        path: '',
        redirectTo: '/tabs/menu',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: '/tabs/menu',
    pathMatch: 'full',
  },
];
