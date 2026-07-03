import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { Product } from '../../../core/models/product.model';
import { Category } from '../../../core/models/category.model';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-my-products',
  standalone: true,
  imports: [FormsModule, EmptyStateComponent],
  template: `
    <div class="max-w-4xl mx-auto px-6 py-12">
      <h1 class="text-2xl font-semibold text-slate-900 mb-8">Ürünlerim</h1>

      @if (pendingMessage()) {
        <div class="mb-8 p-4 bg-brand-50 border border-brand-200 rounded-xl text-sm text-brand-900">
          {{ pendingMessage() }}
        </div>
      }

      @if (!pendingMessage()) {
        <div class="mb-8 border border-slate-100 rounded-xl p-6">
          <h2 class="text-sm font-medium text-slate-900 mb-4">{{ editingProduct() ? 'Ürünü Güncelle' : 'Yeni Ürün Ekle' }}</h2>
          <form (ngSubmit)="onSubmit()" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="sm:col-span-2">
              <label class="block text-xs font-medium text-slate-700 mb-1.5">Ürün Adı</label>
              <input type="text" name="name" [(ngModel)]="form.name" required
                class="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors" />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-xs font-medium text-slate-700 mb-1.5">Açıklama (opsiyonel)</label>
              <textarea name="description" [(ngModel)]="form.description" rows="2"
                class="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors resize-none"></textarea>
            </div>
            <div class="sm:col-span-2">
              <label class="block text-xs font-medium text-slate-700 mb-1.5">Kategori</label>
              <select name="categoryId" [(ngModel)]="form.categoryId" required
                class="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 bg-white transition-colors">
                <option [ngValue]="null" disabled>Kategori seçin</option>
                @for (cat of categories(); track cat.id) {
                  <option [ngValue]="cat.id">{{ cat.name }}</option>
                }
              </select>
            </div>
            <div>
              <label class="block text-xs font-medium text-slate-700 mb-1.5">Fiyat (₺)</label>
              <input type="number" name="price" [(ngModel)]="form.price" min="0" step="0.01" required
                class="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors" />
            </div>
            <div>
              <label class="block text-xs font-medium text-slate-700 mb-1.5">Stok Adedi</label>
              <input type="number" name="stock" [(ngModel)]="form.stock" min="0" required
                class="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors" />
            </div>
            @if (formError()) {
              <div class="sm:col-span-2">
                <p class="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{{ formError() }}</p>
              </div>
            }
            @if (formSuccess()) {
              <div class="sm:col-span-2">
                <p class="text-xs text-brand-800 bg-brand-50 px-3 py-2 rounded-lg">{{ formSuccess() }}</p>
              </div>
            }
            <div class="sm:col-span-2 flex gap-3">
              <button type="submit" [disabled]="formLoading()"
                class="px-5 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-700 transition-colors disabled:opacity-50">
                {{ formLoading() ? 'Kaydediliyor...' : (editingProduct() ? 'Güncelle' : 'Ekle') }}
              </button>
              @if (editingProduct()) {
                <button type="button" (click)="cancelEdit()"
                  class="px-5 py-2 border border-slate-200 text-sm text-slate-600 rounded-lg hover:bg-slate-50 transition-colors">
                  İptal
                </button>
              }
            </div>
          </form>
        </div>
      }

      @if (loading()) {
        <div class="space-y-2">
          @for (i of [1,2,3]; track i) {
            <div class="animate-pulse h-16 bg-slate-50 rounded-xl"></div>
          }
        </div>
      } @else if (products().length === 0) {
        <app-empty-state icon="box"
          title="Henüz ürün eklemediniz"
          subtitle="Yukarıdaki formdan ilk ürününüzü ekleyerek satışa başlayın." />
      } @else {
        <div class="border border-slate-100 rounded-xl overflow-hidden">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-slate-100">
                <th class="text-left px-5 py-3 text-xs font-medium text-slate-400">Ürün</th>
                <th class="text-left px-5 py-3 text-xs font-medium text-slate-400">Kategori</th>
                <th class="text-right px-5 py-3 text-xs font-medium text-slate-400">Fiyat</th>
                <th class="text-right px-5 py-3 text-xs font-medium text-slate-400">Stok</th>
                <th class="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              @for (product of products(); track product.id) {
                <tr class="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                  <td class="px-5 py-4 font-medium text-slate-900">{{ product.name }}</td>
                  <td class="px-5 py-4 text-slate-500 text-xs">{{ product.categoryName || categoryName(product.categoryId) }}</td>
                  <td class="px-5 py-4 text-right text-slate-600">{{ formatPrice(product.price) }}</td>
                  <td class="px-5 py-4 text-right">
                    <span [class]="product.stock > 0 ? 'text-slate-600' : 'text-red-400'">{{ product.stock }}</span>
                  </td>
                  <td class="px-5 py-4 text-right">
                    <div class="flex items-center justify-end gap-3">
                      <button (click)="startEdit(product)" class="text-xs text-slate-500 hover:text-slate-900 transition-colors">Düzenle</button>
                      <button (click)="deleteProduct(product.id)" class="text-xs text-slate-400 hover:text-red-500 transition-colors">Sil</button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
})
export class MyProductsComponent implements OnInit {
  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  loading = signal(true);
  editingProduct = signal<Product | null>(null);
  formLoading = signal(false);
  formError = signal('');
  formSuccess = signal('');
  pendingMessage = signal('');

  form: { name: string; description: string; price: number | null; stock: number | null; categoryId: number | null } = {
    name: '', description: '', price: null, stock: null, categoryId: null,
  };

  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);

  ngOnInit(): void {
    this.categoryService.getAll().subscribe({
      next: (data) => this.categories.set(data),
    });
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading.set(true);
    this.productService.getMyProducts().subscribe({
      next: (data) => { this.products.set(data); this.loading.set(false); },
      error: (err) => {
        if (err.status === 403 || err.error?.message?.toLowerCase().includes('onay')) {
          this.pendingMessage.set(err.error?.message ?? 'Mağazanız henüz onaylanmamış. Onay sonrası ürün ekleyebilirsiniz.');
        }
        this.loading.set(false);
      },
    });
  }

  startEdit(product: Product): void {
    this.editingProduct.set(product);
    this.form = { name: product.name, description: product.description ?? '', price: product.price, stock: product.stock, categoryId: product.categoryId };
    this.formError.set('');
    this.formSuccess.set('');
  }

  cancelEdit(): void {
    this.editingProduct.set(null);
    this.resetForm();
  }

  onSubmit(): void {
    if (!this.form.name || this.form.price == null || this.form.stock == null) return;
    if (this.form.categoryId == null) {
      this.formError.set('Lütfen bir kategori seçin.');
      return;
    }
    this.formLoading.set(true);
    this.formError.set('');
    this.formSuccess.set('');

    const editing = this.editingProduct();
    const obs = editing
      ? this.productService.update({
          id: editing.id,
          name: this.form.name,
          description: this.form.description,
          price: this.form.price!,
          stock: this.form.stock!,
          categoryId: this.form.categoryId!,
        })
      : this.productService.create({
          name: this.form.name,
          price: this.form.price!,
          stock: this.form.stock!,
          description: this.form.description,
          categoryId: this.form.categoryId!,
        });

    obs.subscribe({
      next: () => {
        this.formSuccess.set(editing ? 'Ürün güncellendi.' : 'Ürün eklendi.');
        this.formLoading.set(false);
        this.editingProduct.set(null);
        this.resetForm();
        setTimeout(() => this.formSuccess.set(''), 2500);
        this.loadProducts();
      },
      error: (err) => {
        const msg = err.error?.message ?? 'Hata oluştu.';
        if (msg.toLowerCase().includes('onay') || msg.toLowerCase().includes('pending')) {
          this.pendingMessage.set('Mağazanız henüz onaylanmamış. Onay sonrası ürün ekleyebilirsiniz.');
        } else {
          this.formError.set(msg);
        }
        this.formLoading.set(false);
      },
    });
  }

  deleteProduct(id: number): void {
    this.productService.delete(id).subscribe({ next: () => this.loadProducts() });
  }

  private resetForm(): void {
    this.form = { name: '', description: '', price: null, stock: null, categoryId: null };
  }

  categoryName(id: number): string {
    return this.categories().find(c => c.id === id)?.name ?? '—';
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(price);
  }
}
