import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { EMPTY, catchError, switchMap } from 'rxjs';
import { PagedResult } from '../../../core/models/common.model';
import { Product, ProductFilter, ProductSort } from '../../../core/models/product.model';
import { ProductService } from '../../../core/services/product.service';
import { ToastService } from '../../../core/services/toast.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { ProductGridComponent } from '../../../shared/components/product-grid/product-grid.component';
import { ProductFiltersComponent } from '../product-filters/product-filters.component';

@Component({
  selector: 'app-product-list',
  imports: [EmptyStateComponent, PaginationComponent, ProductGridComponent, ProductFiltersComponent],
  template: `
    <div class="page">
      <div class="mb-6 flex items-baseline justify-between">
        <h1 class="page-title">Ürünler</h1>
        @if (result(); as r) {
          <p class="text-sm text-slate-400">{{ r.totalCount }} ürün</p>
        }
      </div>

      <app-product-filters class="block mb-8" [filter]="filter()" (filterChange)="updateFilter($event)" />

      @if (result()?.totalCount === 0) {
        <app-empty-state icon="search" title="Aramanızla eşleşen ürün bulunamadı" subtitle="Filtreleri değiştirip tekrar deneyebilirsiniz." />
      } @else {
        <app-product-grid [products]="result()?.items ?? null" />
        <app-pagination [page]="filter().pageNumber ?? 1" [totalPages]="result()?.totalPages ?? 1" (pageChange)="goToPage($event)" />
      }
    </div>
  `,
})
export class ProductListComponent {
  private productService = inject(ProductService);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  // filtreler adreste durur; sayfa yenilenince ya da bağlantı paylaşılınca kaybolmaz
  private params = toSignal(this.route.queryParamMap, { requireSync: true });
  filter = computed(() => readFilter(this.params()));
  result = signal<PagedResult<Product> | null>(null);

  constructor() {
    toObservable(this.filter)
      .pipe(
        // yeni arama başlayınca eskisinin yanıtı beklenmez
        switchMap(filter =>
          this.productService.getAll({ ...filter, pageSize: 12 }).pipe(
            catchError(error => {
              this.toast.error(error);
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe(result => this.result.set(result));
  }

  updateFilter(change: Partial<ProductFilter>): void {
    this.navigate({ ...this.filter(), ...change, pageNumber: undefined }, true);
  }

  goToPage(pageNumber: number): void {
    this.navigate({ ...this.filter(), pageNumber }, false);
    window.scrollTo({ top: 0 });
  }

  private navigate(queryParams: ProductFilter, replaceUrl: boolean): void {
    this.router.navigate([], { relativeTo: this.route, queryParams, replaceUrl });
  }
}

function readFilter(params: ParamMap): ProductFilter {
  const number = (name: string) => {
    const value = params.get(name);
    return value !== null && Number.isFinite(Number(value)) ? Number(value) : undefined;
  };
  return {
    searchTerm: params.get('searchTerm') ?? undefined,
    categoryId: number('categoryId'),
    tag: params.get('tag') ?? undefined,
    minPrice: number('minPrice'),
    maxPrice: number('maxPrice'),
    inStock: params.get('inStock') === 'true' || undefined,
    sortBy: (params.get('sortBy') as ProductSort | null) ?? undefined,
    pageNumber: number('pageNumber'),
  };
}
