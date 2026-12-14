import { DestroyRef, inject, signal } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { PagedResult, PageRequest } from '../../core/models/common.model';
import { ToastService } from '../../core/services/toast.service';

// yönetim tablolarının ortak işi: her harfte arama, sayfalama ve yükleme
export class PagedList<T> {
  private toast = inject(ToastService);
  private request: PageRequest = { pageNumber: 1, pageSize: 20 };
  private subscription?: Subscription;
  private timer?: ReturnType<typeof setTimeout>;

  // null: ilk yükleme sürüyor
  readonly result = signal<PagedResult<T> | null>(null);

  constructor(private fetch: (request: PageRequest) => Observable<PagedResult<T>>) {
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.timer);
      this.subscription?.unsubscribe();
    });
    this.load();
  }

  search(searchTerm: string): void {
    this.request = { ...this.request, searchTerm, pageNumber: 1 };
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.load(), 250);
  }

  goToPage(pageNumber: number): void {
    this.request = { ...this.request, pageNumber };
    this.load();
  }

  load(): void {
    // eski aramanın geç gelen yanıtı yenisinin üstüne yazmasın
    this.subscription?.unsubscribe();
    this.subscription = this.fetch(this.request).subscribe({
      next: result => this.result.set(result),
      error: error => this.toast.error(error),
    });
  }
}
