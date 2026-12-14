import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { Product } from '../models/product.model';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class FavoriteService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private url = `${API_BASE_URL}/favorites`;
  private userId = computed(() => (this.auth.canShop() ? this.auth.currentUser()!.id : null));

  // kartlardaki kalpler bu listeye bakar
  readonly ids = signal<ReadonlySet<number>>(new Set());

  constructor() {
    effect(() => {
      const userId = this.userId();
      this.ids.set(new Set());
      if (userId === null) return;
      this.http.get<number[]>(`${this.url}/ids`).subscribe({ next: ids => this.ids.set(new Set(ids)), error: () => undefined });
    });
  }

  getAll(): Observable<Product[]> {
    return this.http.get<Product[]>(this.url);
  }

  toggle(productId: number): Observable<unknown> {
    const isFavorite = this.ids().has(productId);
    const request = isFavorite
      ? this.http.delete(`${this.url}/${productId}`)
      : this.http.post(`${this.url}/${productId}`, null);

    return request.pipe(
      tap(() =>
        this.ids.update(current => {
          const next = new Set(current);
          if (isFavorite) next.delete(productId);
          else next.add(productId);
          return next;
        }),
      ),
    );
  }
}
