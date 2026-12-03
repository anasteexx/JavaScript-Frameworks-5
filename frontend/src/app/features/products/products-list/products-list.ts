import {
  Component,
  ChangeDetectionStrategy,
  DestroyRef,
  inject,
  signal,
  computed
} from '@angular/core';

import { DecimalPipe } from '@angular/common';

import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import {
  Product,
  PRODUCT_CATEGORIES
} from '../../../core/models/product';

import { ProductsService } from '../../../core/services/products';

import { ProductStats } from '../product-stats/product-stats';

@Component({
  selector: 'app-products-list',
  standalone: true,
  imports: [
    RouterLink,
    DecimalPipe,
    ProductStats
  ],
  templateUrl: './products-list.html',
  styleUrl: './products-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductsList {
  readonly service = inject(ProductsService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  readonly selectedCategory = signal('');
  readonly searchQuery = signal('');
  readonly sortOrder = signal('default');

  readonly categories = PRODUCT_CATEGORIES;

  readonly page = signal(1);
  readonly pageSize = 8;

  readonly filteredProducts = computed(() => {
    const category = this.selectedCategory();
    const query = this.searchQuery().trim().toLowerCase();
    const sort = this.sortOrder();

    let result = this.products().filter(product => {
      const matchesCategory =
        !category || product.category === category;

      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });

    if (sort === 'price-asc') {
      result = [...result].sort((a, b) => a.price - b.price);
    }

    if (sort === 'price-desc') {
      result = [...result].sort((a, b) => b.price - a.price);
    }

    if (sort === 'name') {
      result = [...result].sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    }

    return result;
  });

  readonly totalPages = computed(() =>
    Math.max(
      1,
      Math.ceil(this.filteredProducts().length / this.pageSize)
    )
  );

  readonly pages = computed(() =>
    Array.from(
      { length: this.totalPages() },
      (_, index) => index + 1
    )
  );

  readonly paginatedProducts = computed(() => {
    const start = (this.page() - 1) * this.pageSize;

    return this.filteredProducts().slice(
      start,
      start + this.pageSize
    );
  });

  constructor() {
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(params => {
        const category = params.get('category') ?? '';

        const validCategory = this.categories.some(
          item => item === category
        );

        this.selectedCategory.set(
          validCategory ? category : ''
        );

        this.page.set(1);
      });

    this.loadProducts();
  }

  loadProducts(): void {
    this.loading.set(true);
    this.error.set('');

    this.service.list()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: products => {
          this.products.set(products);
          this.page.set(1);
          this.loading.set(false);
        },

        error: () => {
          this.error.set(
            'Не вдалося завантажити каталог. Перевірте підключення до сервера.'
          );

          this.loading.set(false);
        }
      });
  }

  changeCategory(category: string): void {
    this.selectedCategory.set(category);
    this.page.set(1);

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        category: category || null
      },
      queryParamsHandling: 'merge'
    });
  }

  changeSearch(query: string): void {
    this.searchQuery.set(query);
    this.page.set(1);
  }

  changeSort(sort: string): void {
    this.sortOrder.set(sort);
    this.page.set(1);
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.page.set(page);
    }
  }

  resetFilters(): void {
    this.searchQuery.set('');
    this.sortOrder.set('default');
    this.changeCategory('');
  }

  hideImage(event: Event): void {
    const image = event.target as HTMLImageElement;
    image.hidden = true;
  }
}