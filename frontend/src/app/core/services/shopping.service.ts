import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { CartService } from './cart.service';
import { FavoriteService } from './favorite.service';
import { ToastService } from './toast.service';

// "sepete ekle" ve "favorile" birçok sayfada var; giriş kontrolü ve bildirimleri tek yerde
@Injectable({ providedIn: 'root' })
export class ShoppingService {
  private auth = inject(AuthService);
  private cart = inject(CartService);
  private favorites = inject(FavoriteService);
  private toast = inject(ToastService);
  private router = inject(Router);

  addToCart(productId: number, quantity = 1): void {
    if (!this.ensureShopper()) return;
    this.cart.addItem(productId, quantity).subscribe({
      next: () => this.toast.show('Ürün sepete eklendi.'),
      error: error => this.toast.error(error),
    });
  }

  toggleFavorite(productId: number): void {
    if (!this.ensureShopper()) return;
    this.favorites.toggle(productId).subscribe({ error: error => this.toast.error(error) });
  }

  private ensureShopper(): boolean {
    if (this.auth.canShop()) return true;

    if (this.auth.isLoggedIn()) this.toast.show('Yönetici hesabıyla alışveriş yapılamaz.', true);
    else this.router.navigate(['/giris'], { queryParams: { returnUrl: this.router.url } });
    return false;
  }
}
