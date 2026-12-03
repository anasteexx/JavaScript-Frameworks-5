import { Routes } from '@angular/router';

import { Home } from './features/home/home';
import { ProductsList } from './features/products/products-list/products-list';
import { ProductDetails } from './features/products/product-details/product-details';
import { ProductForm } from './features/products/product-form/product-form';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: Home,
    title: 'LUMÉ — Beauty & Care'
  },
  {
    path: 'products',
    component: ProductsList,
    title: 'Каталог — LUMÉ'
  },
  {
    path: 'products/new',
    component: ProductForm,
    canActivate: [authGuard],
    title: 'Додавання товару — LUMÉ'
  },
  {
    path: 'products/:id/edit',
    component: ProductForm,
    canActivate: [authGuard],
    title: 'Редагування товару — LUMÉ'
  },
  {
    path: 'products/:id',
    component: ProductDetails,
    title: 'Деталі товару — LUMÉ'
  },
  {
    path: '**',
    redirectTo: ''
  }
];