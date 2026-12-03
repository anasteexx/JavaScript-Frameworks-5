import {
  Component,
  ChangeDetectionStrategy,
  input,
  computed
} from '@angular/core';

import { DecimalPipe } from '@angular/common';

import {
  Product,
  PRODUCT_CATEGORIES
} from '../../../core/models/product';

@Component({
  selector: 'app-product-stats',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './product-stats.html',
  styleUrl: './product-stats.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductStats {
  readonly products = input.required<Product[]>();

  readonly totalProducts = computed(() =>
    this.products().length
  );

  readonly totalStock = computed(() =>
    this.products().reduce(
      (total, product) => total + product.stock,
      0
    )
  );

  readonly totalValue = computed(() =>
    this.products().reduce(
      (total, product) =>
        total + product.price * product.stock,
      0
    )
  );

  readonly outOfStock = computed(() =>
    this.products().filter(
      product => product.stock === 0
    ).length
  );

  readonly categoryStats = computed(() =>
    PRODUCT_CATEGORIES.map(category => {
      const count = this.products().filter(
        product => product.category === category
      ).length;

      const percentage = this.totalProducts()
        ? Math.round(count / this.totalProducts() * 100)
        : 0;

      return {
        category,
        count,
        percentage
      };
    })
  );
}