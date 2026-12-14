import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, switchMap, tap } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { Cart } from '../models/cart.model';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class CartService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private url = `${API_BASE_URL}/cart`;
  private userId = computed(() => (this.auth.canShop() ? this.auth.currentUser()!.id : null));

  // null: henüz yüklenmedi
  readonly cart = signal<Cart | null>(null);
  readonly itemCount = computed(() => this.cart()?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0);

  constructor() {
    // giriş yapan değişince menüdeki sepet sayısı da değişsin
    effect(() => {
      const userId = this.userId();
      this.cart.set(null);
      if (userId !== null) this.load().subscribe({ error: () => undefined });
    });
  }

  load(): Observable<Cart> {
    return this.http.get<Cart>(this.url).pipe(tap(cart => this.cart.set(cart)));
  }

  addItem(productId: number, quantity: number): Observable<Cart> {
    return this.thenReload(this.http.post(this.url, { productId, quantity }));
  }

  updateItem(id: number, quantity: number): Observable<Cart> {
    return this.thenReload(this.http.put(`${this.url}/${id}`, { quantity }));
  }

  removeItem(id: number): Observable<Cart> {
    return this.thenReload(this.http.delete(`${this.url}/${id}`));
  }

  clear(): Observable<Cart> {
    return this.thenReload(this.http.delete(this.url));
  }

  // toplamı sunucu hesaplar, bu yüzden her değişiklikten sonra sepet yeniden istenir
  private thenReload(change: Observable<unknown>): Observable<Cart> {
    return change.pipe(switchMap(() => this.load()));
  }
}
