import { Injectable, inject, signal, computed, isDevMode } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Product, ProductInput } from '../models/product';

interface AuthResponse {
  message: string;
  token: string;
  userName: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProductsService {
  private readonly http = inject(HttpClient);

  private readonly baseUrl = isDevMode()
  ? 'http://localhost:5000'
  : 'https://lume-fullstack-api.onrender.com';
  private readonly apiUrl = `${this.baseUrl}/products`;

  private readonly token = signal<string | null>(
    typeof sessionStorage !== 'undefined'
      ? sessionStorage.getItem('lume5_token')
      : null
  );

  readonly isAuthenticated = computed(() => !!this.token());

  login(userName: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.baseUrl}/auth/login`,
      { userName, password }
    ).pipe(
      tap(response => {
        sessionStorage.setItem('lume5_token', response.token);
        this.token.set(response.token);
      })
    );
  }

  logout(): void {
    sessionStorage.removeItem('lume5_token');
    this.token.set(null);
  }

  private authHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.token() ?? ''}`
    });
  }

  list(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl);
  }

  get(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }

  create(product: ProductInput): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, product, {
      headers: this.authHeaders()
    });
  }

  update(id: string, product: ProductInput): Observable<Product> {
    return this.http.put<Product>(
      `${this.apiUrl}/${id}`,
      product,
      { headers: this.authHeaders() }
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, {
      headers: this.authHeaders()
    });
  }
}