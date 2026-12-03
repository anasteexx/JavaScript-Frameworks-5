import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import { ProductStats } from './product-stats';
import { Product } from '../../../core/models/product';

describe('ProductStats', () => {
  let component: ProductStats;
  let fixture: ComponentFixture<ProductStats>;

  const products: Product[] = [
    {
      id: '1',
      name: 'Hydra Glow Serum',
      category: 'Догляд за обличчям',
      price: 890,
      stock: 10,
      volume: '30 мл',
      description: 'Зволожувальна сироватка',
      image: 'images/hydra-serum.jpg'
    },
    {
      id: '2',
      name: 'Rose Cloud Cream',
      category: 'Догляд за обличчям',
      price: 1150,
      stock: 5,
      volume: '50 мл',
      description: 'Крем для обличчя',
      image: 'images/rose-cream.jpg'
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductStats]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductStats);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('products', products);

    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate the total number of products', () => {
    expect(component.totalProducts()).toBe(2);
  });

  it('should handle an empty product list', () => {
    fixture.componentRef.setInput('products', []);
    fixture.detectChanges();

    expect(component.totalProducts()).toBe(0);
  });

  it('should update statistics when products change', () => {
    fixture.componentRef.setInput(
      'products',
      [products[0]]
    );

    fixture.detectChanges();

    expect(component.totalProducts()).toBe(1);
  });
});