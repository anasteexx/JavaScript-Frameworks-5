import {
  Component,
  ChangeDetectionStrategy,
  DestroyRef,
  inject,
  signal,
  computed
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import { DecimalPipe } from '@angular/common';
import { catchError, of, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import {
  ProductInput,
  PRODUCT_CATEGORIES
} from '../../../core/models/product';

import { ProductsService } from '../../../core/services/products';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    DecimalPipe
  ],
  templateUrl: './product-form.html',
  styleUrl: './product-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductForm {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly service = inject(ProductsService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly categories = PRODUCT_CATEGORIES;

  readonly productId = signal<string | null>(null);
  readonly loading = signal(false);
  readonly saving = signal(false);

  readonly loadError = signal('');
  readonly saveError = signal('');
  readonly imageFailed = signal(false);

  readonly isEdit = computed(() =>
    this.productId() !== null
  );

  readonly pageTitle = computed(() =>
    this.isEdit()
      ? 'Редагування товару'
      : 'Додавання товару'
  );

  readonly cancelLink = computed(() =>
    this.productId()
      ? ['/products', this.productId()]
      : ['/products']
  );

  readonly form = this.fb.group({
    name: [
      '',
      [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(80),
        Validators.pattern(/\S/)
      ]
    ],

    category: [
      '',
      Validators.required
    ],

    price: [
      0,
      [
        Validators.required,
        Validators.min(1),
        Validators.max(1000000)
      ]
    ],

    stock: [
      0,
      [
        Validators.required,
        Validators.min(0),
        Validators.max(100000),
        Validators.pattern(/^\d+$/)
      ]
    ],

    volume: [
      '',
      [
        Validators.required,
        Validators.maxLength(30),
        Validators.pattern(/\S/)
      ]
    ],

    description: [
      '',
      [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(500),
        Validators.pattern(/\S/)
      ]
    ],

    image: [
      '',
      Validators.maxLength(500)
    ]
  });

  constructor() {
    this.route.paramMap
      .pipe(
        switchMap(params => {
          const id = params.get('id');

          this.productId.set(id);
          this.loadError.set('');
          this.saveError.set('');
          this.imageFailed.set(false);

          this.form.reset();

          if (!id) {
            this.loading.set(false);
            return of(null);
          }

          this.loading.set(true);

          return this.service.get(id).pipe(
            catchError(() => {
              this.loadError.set(
                'Не вдалося отримати інформацію про товар.'
              );

              return of(null);
            })
          );
        }),

        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(product => {
        if (product) {
          this.form.patchValue({
            name: product.name,
            category: product.category,
            price: product.price,
            stock: product.stock,
            volume: product.volume,
            description: product.description,
            image: product.image
          });
        }

        this.loading.set(false);
      });
  }

  isInvalid(field: keyof ProductInput): boolean {
    const control = this.form.controls[field];

    return control.invalid &&
      (control.touched || control.dirty);
  }

  getError(field: keyof ProductInput): string {
    const control = this.form.controls[field];

    if (control.hasError('required')) {
      return 'Це поле є обов’язковим.';
    }

    if (control.hasError('minlength')) {
      const length =
        control.getError('minlength').requiredLength;

      return `Мінімальна кількість символів: ${length}.`;
    }

    if (control.hasError('maxlength')) {
      const length =
        control.getError('maxlength').requiredLength;

      return `Максимальна кількість символів: ${length}.`;
    }

    if (control.hasError('min')) {
      if (field === 'price') {
        return 'Ціна повинна бути не меншою за 1 грн.';
      }

      return 'Значення не може бути від’ємним.';
    }

    if (control.hasError('max')) {
      return 'Перевищено максимально допустиме значення.';
    }

    if (control.hasError('pattern')) {
      if (field === 'stock') {
        return 'Введіть ціле невід’ємне число.';
      }

      return 'Поле не може містити лише пробіли.';
    }

    return '';
  }

  resetImagePreview(): void {
    this.imageFailed.set(false);
  }

  handleImageError(): void {
    this.imageFailed.set(true);
  }

  resetForm(): void {
    if (this.isEdit() || this.saving()) {
      return;
    }

    this.form.reset();
    this.saveError.set('');
    this.imageFailed.set(false);
  }

  onSubmit(): void {
    if (this.saving() || this.loading() || this.loadError()) {
      return;
    }

    const value = this.form.getRawValue();

    this.form.patchValue({
      name: value.name.trim(),
      volume: value.volume.trim(),
      description: value.description.trim(),
      image: value.image.trim()
    });

    this.form.markAllAsTouched();

    if (this.form.invalid) {
      return;
    }

    const product: ProductInput = this.form.getRawValue();

    this.saving.set(true);
    this.saveError.set('');

    const id = this.productId();

    const request = id
      ? this.service.update(id, product)
      : this.service.create(product);

    request
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: savedProduct => {
          this.saving.set(false);

          void this.router.navigate([
            '/products',
            savedProduct.id
          ]);
        },

        error: () => {
          this.saving.set(false);

          this.saveError.set(
            'Не вдалося зберегти товар. Перевірте підключення до сервера та спробуйте ще раз.'
          );
        }
      });
  }
}