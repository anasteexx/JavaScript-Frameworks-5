import {
  Component,
  ChangeDetectionStrategy,
  DestroyRef,
  inject,
  signal,
  computed
} from '@angular/core';

import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError, of, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { Product } from '../../../core/models/product';
import { ProductsService } from '../../../core/services/products';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [
    RouterLink,
    DecimalPipe
  ],
  templateUrl: './product-details.html',
  styleUrl: './product-details.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductDetails {
  private readonly service = inject(ProductsService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly auth = inject(ProductsService);

  readonly product = signal<Product | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  readonly deleting = signal(false);
  readonly deleteError = signal('');
  readonly confirmDelete = signal(false);
  readonly imageFailed = signal(false);

  readonly stockStatus = computed(() => {
    const stock = this.product()?.stock ?? 0;

    if (stock === 0) {
      return 'Немає в наявності';
    }

    if (stock <= 6) {
      return 'Закінчується';
    }

    return 'В наявності';
  });

  readonly stockClass = computed(() => {
    const stock = this.product()?.stock ?? 0;

    if (stock === 0) {
      return 'unavailable';
    }

    if (stock <= 6) {
      return 'limited';
    }

    return 'available';
  });

  readonly totalValue = computed(() => {
    const product = this.product();

    return product
      ? product.price * product.stock
      : 0;
  });

  constructor() {
    this.route.paramMap
      .pipe(
        switchMap(params => {
          const id = params.get('id');

          this.loading.set(true);
          this.error.set('');
          this.product.set(null);
          this.imageFailed.set(false);
          this.confirmDelete.set(false);
          this.deleteError.set('');

          if (!id) {
            this.error.set(
              'Не вказано ідентифікатор товару.'
            );

            return of(null);
          }

          return this.service.get(id).pipe(
            catchError((error: HttpErrorResponse) => {
              if (error.status === 404) {
                this.error.set(
                  'Товар не знайдено або його було видалено.'
                );
              } else {
                this.error.set(
                  'Не вдалося завантажити інформацію про товар.'
                );
              }

              return of(null);
            })
          );
        }),

        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(product => {
        this.product.set(product);
        this.loading.set(false);
      });
  }

  requestDelete(): void {
    this.deleteError.set('');
    this.confirmDelete.set(true);
  }

  cancelDelete(): void {
    this.confirmDelete.set(false);
    this.deleteError.set('');
  }

  deleteProduct(): void {
    const product = this.product();

    if (!product || this.deleting() || !this.confirmDelete()) {
      return;
    }

    this.deleting.set(true);
    this.deleteError.set('');

    this.service.delete(product.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.deleting.set(false);
          this.confirmDelete.set(false);
          this.product.set(null);

          void this.router.navigate(['/products']);
        },

        error: () => {
          this.deleting.set(false);

          this.deleteError.set(
            'Не вдалося видалити товар. Спробуйте ще раз.'
          );
        }
      });
  }

  handleImageError(): void {
    this.imageFailed.set(true);
  }
}