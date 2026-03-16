import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./register/register.page').then((m) => m.RegisterPage),
  },
  {
    path: 'details',
    loadComponent: () =>
      import('./details/details.page').then((m) => m.DetailsPage),
  },
  {
    path: 'order-details',
    loadComponent: () =>
      import('./order-details/order-details.page').then((m) => m.OrderDetailsPage),
  },
  {
    path: 'products/new',
    loadComponent: () =>
      import('./products/new-product/new-product.page').then(
        (m) => m.NewProductPage
      ),
  },
  {
    path: 'products/:id/edit',
    loadComponent: () =>
      import('./products/edit-product/edit-product.page').then(
        (m) => m.EditProductPage
      ),
  },
  {
    path: '',
    loadChildren: () => import('./tabs/tabs.routes').then((m) => m.routes),
  },
];
