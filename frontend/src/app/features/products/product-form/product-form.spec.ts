import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';

import { ProductForm } from './product-form';

describe('ProductForm', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductForm],
      providers: [
        provideRouter([
          {
            path: 'products/new',
            component: ProductForm
          }
        ]),
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
  });

  it('should create the form component', async () => {
    const harness = await RouterTestingHarness.create();

    const component = await harness.navigateByUrl(
      '/products/new',
      ProductForm
    );

    expect(component).toBeTruthy();

    expect(
      harness.routeNativeElement?.querySelector('form')
    ).toBeTruthy();
  });

  it('should mark an empty form as invalid', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl(
      '/products/new',
      ProductForm
    );

    harness.detectChanges();

    const form =
      harness.routeNativeElement?.querySelector('form');

    expect(form?.classList.contains('ng-invalid'))
      .toBe(true);
  });
});