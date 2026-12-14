import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { Product } from '../../../core/models/product.model';
import { CategoryService } from '../../../core/services/category.service';
import { ProductService } from '../../../core/services/product.service';
import { errorMessage } from '../../../core/utils/error-message';

const MAX_IMAGES = 6;

@Component({
  selector: 'app-product-form',
  imports: [FormsModule],
  template: `
    <form (ngSubmit)="save()" #form="ngForm" class="card p-5 sm:p-6 grid sm:grid-cols-2 gap-4">
      <h2 class="sm:col-span-2 text-base font-medium text-slate-900">{{ product() ? 'Ürünü Düzenle' : 'Yeni Ürün' }}</h2>
      <div class="sm:col-span-2">
        <label class="label" for="name">Ürün adı</label>
        <input class="field" id="name" name="name" [(ngModel)]="model.name" required />
      </div>
      <div class="sm:col-span-2">
        <label class="label" for="description">Açıklama</label>
        <textarea class="field resize-none" id="description" name="description" rows="3" [(ngModel)]="model.description"></textarea>
      </div>
      <div class="sm:col-span-2">
        <label class="label" for="categoryId">Kategori</label>
        <select class="field" id="categoryId" name="categoryId" [(ngModel)]="model.categoryId" required>
          <option [ngValue]="null" disabled>Kategori seçin</option>
          @for (category of categories(); track category.id) {
            <option [ngValue]="category.id">{{ category.name }}</option>
          }
        </select>
      </div>
      <div>
        <label class="label" for="price">Fiyat (₺)</label>
        <input class="field" id="price" type="number" name="price" [(ngModel)]="model.price" min="0.01" step="0.01" required />
      </div>
      <div>
        <label class="label" for="stock">Stok adedi</label>
        <input class="field" id="stock" type="number" name="stock" [(ngModel)]="model.stock" min="0" step="1" required />
      </div>
      <div class="sm:col-span-2">
        <label class="label" for="images">Görsel adresleri (her satıra bir adres, en fazla {{ maxImages }}; ilki kapak olur)</label>
        <textarea class="field resize-none" id="images" name="images" rows="3" [(ngModel)]="model.images" placeholder="https://..."></textarea>
      </div>
      <div class="sm:col-span-2">
        <label class="label" for="tags">Etiketler (virgülle ayırın)</label>
        <input class="field" id="tags" name="tags" [(ngModel)]="model.tags" placeholder="hediye, yaz" />
      </div>
      @if (error()) {
        <p class="error-note sm:col-span-2" role="alert">{{ error() }}</p>
      }
      <div class="sm:col-span-2 flex gap-3">
        <button type="submit" class="btn-primary" [disabled]="saving() || form.invalid">{{ saving() ? 'Kaydediliyor...' : 'Kaydet' }}</button>
        <button type="button" class="btn-secondary" (click)="cancelled.emit()">Vazgeç</button>
      </div>
    </form>
  `,
})
export class ProductFormComponent implements OnInit {
  // boşsa yeni ürün eklenir
  product = input<Product | null>(null);
  saved = output<void>();
  cancelled = output<void>();

  private productService = inject(ProductService);
  categories = toSignal(inject(CategoryService).getAll(), { initialValue: [] });

  readonly maxImages = MAX_IMAGES;
  saving = signal(false);
  error = signal('');
  model = {
    name: '', description: '', images: '', tags: '',
    price: null as number | null, stock: null as number | null, categoryId: null as number | null,
  };

  ngOnInit(): void {
    const product = this.product();
    if (!product) return;
    const { name, description, price, stock, categoryId } = product;
    this.model = { name, description, price, stock, categoryId, images: product.imageUrls.join('\n'), tags: product.tags.join(', ') };
  }

  save(): void {
    const { name, description, price, stock, categoryId, images, tags } = this.model;
    const request = {
      name, description, price: price!, stock: stock!, categoryId: categoryId!,
      imageUrls: splitList(images, '\n'),
      tags: splitList(tags, ','),
    };

    const product = this.product();
    const call: Observable<unknown> = product ? this.productService.update(product.id, request) : this.productService.create(request);

    this.saving.set(true);
    this.error.set('');
    call.subscribe({
      next: () => this.saved.emit(),
      error: error => {
        this.error.set(errorMessage(error));
        this.saving.set(false);
      },
    });
  }
}

const splitList = (text: string, separator: string) => text.split(separator).map(part => part.trim()).filter(Boolean);
