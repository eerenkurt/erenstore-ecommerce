import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { Product } from '../../../core/models/product.model';
import { Category } from '../../../core/models/category.model';
import { ProductCardComponent } from '../../../shared/components/product-card/product-card.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [FormsModule, ProductCardComponent, EmptyStateComponent],
  template: `
    <div class="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <div class="mb-8 flex items-baseline justify-between">
        <h1 class="text-2xl font-semibold text-slate-900">Ürünler</h1>
        <p class="text-sm text-slate-400">{{ totalCount() }} ürün bulundu</p>
      </div>

      <!-- Filters -->
      <div class="mb-8 space-y-4">
        <div class="flex flex-col sm:flex-row gap-3">
          <div class="relative flex-1">
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-4.35-4.35M17 10a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input type="text" name="search" [(ngModel)]="searchTerm" (ngModelChange)="onSearchChange()"
              placeholder="Ürün ara..."
              class="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors" />
          </div>
          <div class="flex gap-3">
            <input type="number" name="minPrice" [(ngModel)]="minPrice" (ngModelChange)="onSearchChange()"
              placeholder="Min ₺" min="0"
              class="w-24 px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors" />
            <input type="number" name="maxPrice" [(ngModel)]="maxPrice" (ngModelChange)="onSearchChange()"
              placeholder="Max ₺" min="0"
              class="w-24 px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors" />
            <select name="sortBy" [(ngModel)]="sortBy" (ngModelChange)="applyFilters()"
              class="px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 bg-white transition-colors">
              <option value="">En Yeni</option>
              <option value="priceAsc">Fiyat: Artan</option>
              <option value="priceDesc">Fiyat: Azalan</option>
            </select>
          </div>
        </div>

        @if (categories().length > 0) {
          <div class="flex flex-wrap gap-2">
            <button (click)="selectCategory(null)"
              [class]="selectedCategoryId() === null
                ? 'px-3.5 py-1.5 text-xs font-medium rounded-full border border-brand-300 bg-brand-50 text-brand-800 transition-colors'
                : 'px-3.5 py-1.5 text-xs font-medium rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors'">
              Tümü
            </button>
            @for (cat of categories(); track cat.id) {
              <button (click)="selectCategory(cat.id)"
                [class]="selectedCategoryId() === cat.id
                  ? 'px-3.5 py-1.5 text-xs font-medium rounded-full border border-brand-300 bg-brand-50 text-brand-800 transition-colors'
                  : 'px-3.5 py-1.5 text-xs font-medium rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors'">
                {{ cat.name }}
              </button>
            }
          </div>
        }
      </div>

      @if (loading()) {
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          @for (i of [1,2,3,4,5,6,7,8]; track i) {
            <div class="border border-slate-100 rounded-xl overflow-hidden animate-pulse">
              <div class="aspect-square bg-slate-100"></div>
              <div class="p-4 space-y-2">
                <div class="h-3 bg-slate-100 rounded w-1/3"></div>
                <div class="h-4 bg-slate-100 rounded w-3/4"></div>
                <div class="h-5 bg-slate-100 rounded w-1/2 mt-1"></div>
              </div>
            </div>
          }
        </div>
      } @else if (products().length === 0) {
        <app-empty-state icon="search"
          title="Aramanızla eşleşen ürün bulunamadı"
          subtitle="Filtreleri temizleyip tekrar deneyebilirsiniz." />
      } @else {
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          @for (product of products(); track product.id) {
            <app-product-card
              [product]="product"
              [showAddToCart]="true"
              (addToCart)="onAddToCart($event)" />
          }
        </div>

        @if (totalPages() > 1) {
          <div class="mt-10 flex items-center justify-center gap-2">
            <button (click)="goToPage(pageNumber() - 1)" [disabled]="pageNumber() <= 1"
              class="px-3 py-1.5 text-xs font-medium border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:hover:bg-white">
              Önceki
            </button>
            @for (page of pages(); track page) {
              <button (click)="goToPage(page)"
                [class]="page === pageNumber()
                  ? 'w-8 h-8 text-xs font-medium rounded-lg border border-brand-300 bg-brand-50 text-brand-800 transition-colors'
                  : 'w-8 h-8 text-xs font-medium rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors'">
                {{ page }}
              </button>
            }
            <button (click)="goToPage(pageNumber() + 1)" [disabled]="pageNumber() >= totalPages()"
              class="px-3 py-1.5 text-xs font-medium border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:hover:bg-white">
              Sonraki
            </button>
          </div>
        }
      }

      @if (toastMessage()) {
        <div class="fixed bottom-6 right-6 bg-slate-900 text-white text-sm px-4 py-3 rounded-xl shadow-lg">
          {{ toastMessage() }}
        </div>
      }
    </div>
  `,
})
export class ProductListComponent implements OnInit {
  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  loading = signal(true);
  toastMessage = signal('');

  totalCount = signal(0);
  pageNumber = signal(1);
  totalPages = signal(1);
  selectedCategoryId = signal<number | null>(null);

  searchTerm = '';
  minPrice: number | null = null;
  maxPrice: number | null = null;
  sortBy: '' | 'priceAsc' | 'priceDesc' = '';

  private readonly pageSize = 12;
  private searchDebounce?: ReturnType<typeof setTimeout>;

  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private cartService = inject(CartService);
  private auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  ngOnInit(): void {
    const categoryId = Number(this.route.snapshot.queryParamMap.get('categoryId'));
    if (categoryId) this.selectedCategoryId.set(categoryId);

    this.categoryService.getAll().subscribe({
      next: (data) => this.categories.set(data),
    });
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading.set(true);
    this.productService.getAll({
      searchTerm: this.searchTerm || undefined,
      categoryId: this.selectedCategoryId() ?? undefined,
      minPrice: this.minPrice ?? undefined,
      maxPrice: this.maxPrice ?? undefined,
      sortBy: this.sortBy || undefined,
      pageNumber: this.pageNumber(),
      pageSize: this.pageSize,
    }).subscribe({
      next: (result) => {
        this.products.set(result.items);
        this.totalCount.set(result.totalCount);
        this.totalPages.set(result.totalPages);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onSearchChange(): void {
    clearTimeout(this.searchDebounce);
    this.searchDebounce = setTimeout(() => this.applyFilters(), 400);
  }

  applyFilters(): void {
    this.pageNumber.set(1);
    this.loadProducts();
  }

  selectCategory(id: number | null): void {
    this.selectedCategoryId.set(id);
    this.applyFilters();
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages()) return;
    this.pageNumber.set(page);
    this.loadProducts();
  }

  pages(): number[] {
    return Array.from({ length: this.totalPages() }, (_, i) => i + 1);
  }

  onAddToCart(product: Product): void {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/giris']);
      return;
    }
    if (this.auth.currentRole() !== 'Customer') {
      this.showToast('Sepete eklemek için müşteri hesabıyla giriş yapmalısınız.');
      return;
    }
    this.cartService.addItem(product.id, 1).subscribe({
      next: () => this.showToast('Sepete eklendi'),
      error: (err) => this.showToast(err.error?.message ?? 'Hata oluştu'),
    });
  }

  private showToast(msg: string): void {
    this.toastMessage.set(msg);
    setTimeout(() => this.toastMessage.set(''), 2500);
  }
}
