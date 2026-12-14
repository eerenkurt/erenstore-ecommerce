import { Component, inject, input, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ProductFilter } from '../../../core/models/product.model';
import { CategoryService } from '../../../core/services/category.service';
import { ProductService } from '../../../core/services/product.service';

@Component({
  selector: 'app-product-filters',
  imports: [FormsModule],
  template: `
    <div class="space-y-4">
      <div class="flex flex-col lg:flex-row gap-3">
        <input class="field lg:flex-1" type="search" placeholder="Ürün, mağaza ya da etiket ara" aria-label="Ürün ara"
          [ngModel]="filter().searchTerm" (ngModelChange)="changeLater({ searchTerm: $event || undefined })" />
        <div class="grid grid-cols-2 sm:grid-cols-4 lg:flex gap-3">
          <input class="field lg:w-28" type="number" min="0" placeholder="En az ₺" aria-label="En düşük fiyat"
            [ngModel]="filter().minPrice" (ngModelChange)="changeLater({ minPrice: $event ?? undefined })" />
          <input class="field lg:w-28" type="number" min="0" placeholder="En çok ₺" aria-label="En yüksek fiyat"
            [ngModel]="filter().maxPrice" (ngModelChange)="changeLater({ maxPrice: $event ?? undefined })" />
          <select class="field lg:w-36" aria-label="Etiket" [ngModel]="filter().tag ?? ''" (ngModelChange)="change({ tag: $event || undefined })">
            <option value="">Tüm etiketler</option>
            @for (tag of tags(); track tag) {
              <option [value]="tag">{{ tag }}</option>
            }
          </select>
          <select class="field lg:w-40" aria-label="Sıralama" [ngModel]="filter().sortBy ?? ''" (ngModelChange)="change({ sortBy: $event || undefined })">
            <option value="">En yeni</option>
            <option value="priceAsc">Fiyat: artan</option>
            <option value="priceDesc">Fiyat: azalan</option>
            <option value="rating">En yüksek puan</option>
            <option value="nameAsc">İsme göre</option>
          </select>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button type="button" class="chip" [class.chip-active]="!filter().categoryId" (click)="change({ categoryId: undefined })">Tümü</button>
        @for (category of categories(); track category.id) {
          <button type="button" class="chip" [class.chip-active]="filter().categoryId === category.id"
            (click)="change({ categoryId: category.id })">{{ category.name }}</button>
        }
        <label class="ml-auto flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
          <input type="checkbox" class="accent-brand-700" [ngModel]="!!filter().inStock" (ngModelChange)="change({ inStock: $event || undefined })" />
          Yalnızca stokta olanlar
        </label>
      </div>
    </div>
  `,
})
export class ProductFiltersComponent {
  filter = input.required<ProductFilter>();
  filterChange = output<Partial<ProductFilter>>();

  categories = toSignal(inject(CategoryService).getAll(), { initialValue: [] });
  tags = toSignal(inject(ProductService).getTags(), { initialValue: [] });

  private pending: Partial<ProductFilter> = {};
  private timer?: ReturnType<typeof setTimeout>;

  // yazarken her harfte arama yapılır; istekler üst üste binmesin diye kısa bir an beklenir
  changeLater(change: Partial<ProductFilter>): void {
    this.pending = { ...this.pending, ...change };
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.change({}), 250);
  }

  change(change: Partial<ProductFilter>): void {
    clearTimeout(this.timer);
    this.filterChange.emit({ ...this.pending, ...change });
    this.pending = {};
  }
}
