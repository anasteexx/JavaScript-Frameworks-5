import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';

import { ProductsList } from './products-list';

describe('ProductsList', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductsList],
      providers: [
        provideRouter([
          {
            path: 'products',
            component: ProductsList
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

  it('should load and display products', async () => {
    const harness = await RouterTestingHarness.create();

    const component = await harness.navigateByUrl(
      '/products',
      ProductsList
    );

    const httpMock = TestBed.inject(HttpTestingController);

    const request = httpMock.expectOne(
      'http://localhost:3000/products'
    );

    expect(request.request.method).toBe('GET');

    request.flush([
      {
        id: '1',
        name: 'Hydra Glow Serum',
        category: 'Догляд за обличчям',
        price: 890,
        stock: 18,
        volume: '30 мл',
        description: 'Зволожувальна сироватка',
        image: 'images/hydra-serum.jpg'
      }
    ]);

    harness.detectChanges();

    expect(component).toBeTruthy();

    expect(harness.routeNativeElement?.textContent)
      .toContain('Hydra Glow Serum');
  });
});