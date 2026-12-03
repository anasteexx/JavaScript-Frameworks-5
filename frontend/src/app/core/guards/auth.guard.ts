import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ProductsService } from '../services/products';

export const authGuard: CanActivateFn = () => {
  const service = inject(ProductsService);
  const router = inject(Router);

  return service.isAuthenticated()
    ? true
    : router.createUrlTree(['/products']);
};