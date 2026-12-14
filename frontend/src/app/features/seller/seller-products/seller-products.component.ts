import { Component, computed, inject, signal } from '@angular/core';
import { Product } from '../../../core/models/product.model';
import { ConfirmService } from '../../../core/services/confirm.service';
import { ProductService } from '../../../core/services/product.service';
import { ToastService } from '../../../core/services/toast.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ProductImageComponent } from '../../../shared/components/product-image/product-image.component';
import { PricePipe } from '../../../shared/pipes/price.pipe';
import { ProductFormComponent } from '../product-form/product-form.component';

@Component({
  selector: 'app-seller-products',
  imports: [EmptyStateComponent, PricePipe, ProductFormComponent, ProductImageComponent],
  template: `
    @if (editing() !== undefined) {
      <app-product-form [product]="editing() ?? null" (saved)="onSaved()" (cancelled)="editing.set(undefined)" />
    } @else {
      <div class="mb-5 flex gap-3">
        <input class="field" type="search" placeholder="Ürünlerimde ara" aria-label="Ürünlerimde ara" #search (input)="searchTerm.set(search.value)" />
        <button type="button" class="btn-primary whitespace-nowrap" (click)="editing.set(null)">Ürün Ekle</button>
      </div>

      @if (visible(); as list) {
        @if (list.length === 0) {
          <app-empty-state icon="box" [title]="searchTerm() ? 'Eşleşen ürün yok' : 'Henüz ürün eklemediniz'" />
        } @else {
          <div class="table-wrap">
            <table>
              <thead><tr><th>Ürün</th><th>Kategori</th><th class="text-right">Fiyat</th><th class="text-right">Stok</th><th></th></tr></thead>
              <tbody>
                @for (product of list; track product.id) {
                  <tr>
                    <td>
                      <div class="flex items-center gap-3 min-w-48">
                        <app-product-image class="w-10 rounded-md shrink-0" [url]="product.imageUrls[0]" [name]="product.name" />
                        <span class="font-medium text-slate-900">{{ product.name }}</span>
                      </div>
                    </td>
                    <td>{{ product.categoryName }}</td>
                    <td class="text-right whitespace-nowrap">{{ product.price | price }}</td>
                    <td class="text-right" [class.text-red-600]="product.stock === 0">{{ product.stock }}</td>
                    <td class="text-right whitespace-nowrap">
                      <button type="button" class="link text-xs mr-4" (click)="editing.set(product)">Düzenle</button>
                      <button type="button" class="link-danger" (click)="delete(product)">Sil</button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      } @else {
        <div class="skeleton h-48"></div>
      }
    }
  `,
})
export class SellerProductsComponent {
  private productService = inject(ProductService);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);

  private products = signal<Product[] | null>(null);
  searchTerm = signal('');
  // undefined: form kapalı, null: yeni ürün
  editing = signal<Product | null | undefined>(undefined);

  visible = computed(() => {
    const term = this.searchTerm().trim().toLocaleLowerCase('tr-TR');
    return this.products()?.filter(p => p.name.toLocaleLowerCase('tr-TR').includes(term)) ?? null;
  });

  constructor() {
    this.load();
  }

  onSaved(): void {
    this.editing.set(undefined);
    this.searchTerm.set('');
    this.toast.show('Ürün kaydedildi.');
    this.load();
  }

  async delete(product: Product): Promise<void> {
    if (!(await this.confirm.ask('Ürün silinsin mi?', `"${product.name}" satıştan kaldırılacak.`))) return;
    this.productService.delete(product.id).subscribe({
      next: response => {
        this.toast.show(response.message);
        this.load();
      },
      error: error => this.toast.error(error),
    });
  }

  private load(): void {
    this.productService.getMine().subscribe({
      next: products => this.products.set(products),
      error: error => {
        this.products.set([]);
        this.toast.error(error);
      },
    });
  }
}
