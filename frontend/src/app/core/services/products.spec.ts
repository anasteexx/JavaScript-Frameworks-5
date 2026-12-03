import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';

import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';

import { ProductsService } from './products';
import { Product, ProductInput } from '../models/product';
import { firstValueFrom } from 'rxjs';

describe('ProductsService', () => {
  let service: ProductsService;
  let httpMock: HttpTestingController;

  const apiUrl = 'http://localhost:3000/products';

  const productInput: ProductInput = {
    name: 'Hydra Glow Serum',
    category: 'Догляд за обличчям',
    price: 890,
    stock: 18,
    volume: '30 мл',
    description: 'Зволожувальна сироватка для обличчя.',
    image: 'images/hydra-serum.jpg'
  };

  const product: Product = {
    id: '1',
    ...productInput
  };

  const secondProduct: Product = {
    ...product,
    id: '2',
    name: 'Rose Cloud Cream',
    price: 1150
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProductsService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ProductsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create the service', () => {
    expect(service).toBeTruthy();
  });

  it('should get all products using GET', async () => {
    const products = [product, secondProduct];

    const result = firstValueFrom(service.list());

    const request = httpMock.expectOne(apiUrl);

    expect(request.request.method).toBe('GET');

    request.flush(products);

    expect(await result).toEqual(products);
  });

  it('should get a product by id', async () => {
    const result = firstValueFrom(service.get('1'));

    const request = httpMock.expectOne(`${apiUrl}/1`);

    expect(request.request.method).toBe('GET');

    request.flush(product);

    expect(await result).toEqual(product);
  });

  it('should create a product using POST', async () => {
    const result = firstValueFrom(
      service.create(productInput)
    );

    const request = httpMock.expectOne(apiUrl);

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(productInput);

    request.flush(product);

    expect(await result).toEqual(product);
  });

  it('should update a product using PUT', async () => {
    const updatedInput: ProductInput = {
      ...productInput,
      price: 990,
      stock: 25
    };

    const updatedProduct: Product = {
      id: '1',
      ...updatedInput
    };

    const result = firstValueFrom(
      service.update('1', updatedInput)
    );

    const request = httpMock.expectOne(`${apiUrl}/1`);

    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(updatedInput);

    request.flush(updatedProduct);

    expect(await result).toEqual(updatedProduct);
  });

  it('should delete a product using DELETE', async () => {
    const result = firstValueFrom(service.delete('1'));

    const request = httpMock.expectOne(`${apiUrl}/1`);

    expect(request.request.method).toBe('DELETE');

    request.flush(null, {
      status: 204,
      statusText: 'No Content'
    });

    expect(await result).toBeNull();
  });

  it('should handle a 404 error', () => {
    let status = 0;

    service.get('999').subscribe({
      next: () => {
        throw new Error('Expected an HTTP error');
      },
      error: error => {
        status = error.status;
      }
    });

    const request = httpMock.expectOne(`${apiUrl}/999`);

    request.flush('Product not found', {
      status: 404,
      statusText: 'Not Found'
    });

    expect(status).toBe(404);
  });

  it('should handle a 500 server error', () => {
    let status = 0;

    service.list().subscribe({
      next: () => {
        throw new Error('Expected a server error');
      },
      error: error => {
        status = error.status;
      }
    });

    const request = httpMock.expectOne(apiUrl);

    request.flush('Internal server error', {
      status: 500,
      statusText: 'Internal Server Error'
    });

    expect(status).toBe(500);
  });

  it('should handle a network error', () => {
    let status = -1;

    service.list().subscribe({
      next: () => {
        throw new Error('Expected a network error');
      },
      error: error => {
        status = error.status;
      }
    });

    const request = httpMock.expectOne(apiUrl);

    request.error(new ProgressEvent('error'));

    expect(status).toBe(0);
  });
});