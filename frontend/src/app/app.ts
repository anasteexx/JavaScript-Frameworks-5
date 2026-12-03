import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal
} from '@angular/core';

import {
  RouterOutlet,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import { ProductsService } from './core/services/products';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App {
  readonly productsService = inject(ProductsService);

  readonly showLogin = signal(false);
  readonly loading = signal(false);
  readonly loginError = signal('');

  toggleLogin(): void {
    this.showLogin.update(value => !value);
    this.loginError.set('');
  }

  login(event: Event, userName: string, password: string): void {
    event.preventDefault();

    this.loginError.set('');
    this.loading.set(true);

    this.productsService.login(userName, password).subscribe({
      next: () => {
        this.loading.set(false);
        this.showLogin.set(false);
      },
      error: (error) => {
        this.loading.set(false);

        this.loginError.set(
          error.error?.message || 'Не вдалося увійти'
        );
      }
    });
  }

  logout(): void {
    this.productsService.logout();
    this.showLogin.set(false);
  }
}