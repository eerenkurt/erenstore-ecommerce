import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../core/services/admin.service';
import { OrderService } from '../../../core/services/order.service';
import { CategoryService } from '../../../core/services/category.service';
import { PendingSeller } from '../../../core/models/admin.model';
import { Order, ORDER_STATUS_LABELS, ORDER_STATUS_CLASSES } from '../../../core/models/order.model';
import { Category } from '../../../core/models/category.model';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [FormsModule, EmptyStateComponent],
  template: `
    <div class="max-w-5xl mx-auto px-6 py-12">
      <h1 class="text-2xl font-semibold text-slate-900 mb-10">Admin Panel</h1>

      <!-- Pending Sellers -->
      <section class="mb-12">
        <h2 class="text-base font-medium text-slate-900 mb-4">Onay Bekleyen Satıcılar</h2>
        @if (pendingSellers().length === 0) {
          <app-empty-state icon="box"
            title="Onay bekleyen satıcı yok"
            subtitle="Yeni satıcı başvuruları burada listelenecek." />
        } @else {
          <div class="border border-slate-100 rounded-xl overflow-hidden">
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b border-slate-100">
                  <th class="text-left px-5 py-3 text-xs font-medium text-slate-400">Satıcı</th>
                  <th class="text-left px-5 py-3 text-xs font-medium text-slate-400">Mağaza</th>
                  <th class="text-left px-5 py-3 text-xs font-medium text-slate-400">E-posta</th>
                  <th class="text-left px-5 py-3 text-xs font-medium text-slate-400">Kayıt</th>
                  <th class="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                @for (seller of pendingSellers(); track seller.id) {
                  <tr class="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                    <td class="px-5 py-4 font-medium text-slate-900">{{ seller.firstName }} {{ seller.lastName }}</td>
                    <td class="px-5 py-4 text-slate-600">{{ seller.storeName }}</td>
                    <td class="px-5 py-4 text-slate-500 text-xs">{{ seller.email }}</td>
                    <td class="px-5 py-4 text-slate-400 text-xs">{{ formatDate(seller.createdDate) }}</td>
                    <td class="px-5 py-4">
                      <div class="flex items-center justify-end gap-2">
                        <button (click)="approveSeller(seller.id, true)" class="text-xs px-3 py-1.5 bg-slate-900 text-white rounded-lg hover:bg-slate-700 transition-colors">Onayla</button>
                        <button (click)="approveSeller(seller.id, false)" class="text-xs px-3 py-1.5 border border-red-200 text-red-500 rounded-lg hover:bg-red-50 transition-colors">Reddet</button>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
        @if (sellerMessage()) {
          <p class="mt-3 text-xs text-slate-600">{{ sellerMessage() }}</p>
        }
      </section>

      <!-- Categories -->
      <section class="mb-12">
        <h2 class="text-base font-medium text-slate-900 mb-4">Kategoriler</h2>

        <form (ngSubmit)="addCategory()" class="flex gap-3 mb-4">
          <input type="text" name="newCategoryName" [(ngModel)]="newCategoryName" placeholder="Yeni kategori adı"
            class="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors" />
          <button type="submit" [disabled]="!newCategoryName.trim() || categoryLoading()"
            class="px-5 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-700 transition-colors disabled:opacity-50">
            Ekle
          </button>
        </form>

        @if (categories().length === 0) {
          <app-empty-state icon="box"
            title="Henüz kategori yok"
            subtitle="Yukarıdaki formdan ilk kategoriyi ekleyin." />
        } @else {
          <div class="border border-slate-100 rounded-xl overflow-hidden">
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b border-slate-100">
                  <th class="text-left px-5 py-3 text-xs font-medium text-slate-400">Kategori</th>
                  <th class="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                @for (cat of categories(); track cat.id) {
                  <tr class="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                    <td class="px-5 py-3">
                      @if (editingCategoryId() === cat.id) {
                        <input type="text" name="editCategoryName-{{ cat.id }}" [(ngModel)]="editCategoryName"
                          class="w-full max-w-xs px-3 py-1.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors" />
                      } @else {
                        <span class="font-medium text-slate-900">{{ cat.name }}</span>
                      }
                    </td>
                    <td class="px-5 py-3 text-right">
                      <div class="flex items-center justify-end gap-3">
                        @if (editingCategoryId() === cat.id) {
                          <button (click)="saveCategory(cat.id)" [disabled]="!editCategoryName.trim() || categoryLoading()"
                            class="text-xs px-3 py-1.5 bg-slate-900 text-white rounded-lg hover:bg-slate-700 transition-colors disabled:opacity-50">Kaydet</button>
                          <button (click)="cancelCategoryEdit()" class="text-xs text-slate-500 hover:text-slate-900 transition-colors">İptal</button>
                        } @else {
                          <button (click)="startCategoryEdit(cat)" class="text-xs text-slate-500 hover:text-slate-900 transition-colors">Düzenle</button>
                          <button (click)="deleteCategory(cat.id)" class="text-xs text-slate-400 hover:text-red-500 transition-colors">Sil</button>
                        }
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
        @if (categoryMessage()) {
          <p class="mt-3 text-xs text-slate-600">{{ categoryMessage() }}</p>
        }
      </section>

      <!-- All Orders -->
      <section>
        <h2 class="text-base font-medium text-slate-900 mb-4">Tüm Siparişler</h2>
        @if (ordersLoading()) {
          <div class="space-y-3">
            @for (i of [1,2,3]; track i) {
              <div class="animate-pulse h-14 bg-slate-50 rounded-xl"></div>
            }
          </div>
        } @else if (orders().length === 0) {
          <app-empty-state icon="order"
            title="Henüz sipariş yok"
            subtitle="Müşteriler sipariş verdikçe burada görünecek." />
        } @else {
          <div class="border border-slate-100 rounded-xl overflow-hidden">
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b border-slate-100">
                  <th class="text-left px-5 py-3 text-xs font-medium text-slate-400">Sipariş</th>
                  <th class="text-left px-5 py-3 text-xs font-medium text-slate-400">Müşteri</th>
                  <th class="text-left px-5 py-3 text-xs font-medium text-slate-400">Tarih</th>
                  <th class="text-right px-5 py-3 text-xs font-medium text-slate-400">Tutar</th>
                  <th class="text-left px-5 py-3 text-xs font-medium text-slate-400">Durum</th>
                  <th class="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                @for (order of orders(); track order.id) {
                  <tr class="border-b border-slate-50 last:border-0">
                    <td class="px-5 py-4 font-medium text-slate-900">#{{ order.id }}</td>
                    <td class="px-5 py-4 text-slate-500 text-xs">ID: {{ order.customerId }}</td>
                    <td class="px-5 py-4 text-slate-400 text-xs">{{ formatDate(order.createdDate) }}</td>
                    <td class="px-5 py-4 text-right font-medium text-slate-900">{{ formatPrice(order.totalAmount) }}</td>
                    <td class="px-5 py-4">
                      <span [class]="statusClass(order.status)" class="text-xs font-medium px-2.5 py-1 rounded-full">{{ statusLabel(order.status) }}</span>
                    </td>
                    <td class="px-5 py-4">
                      <select [(ngModel)]="selectedStatuses[order.id]" (ngModelChange)="updateStatus(order.id, $event)"
                        class="text-xs border border-slate-200 rounded-lg px-2 py-1.5 outline-none focus:border-brand-600 bg-white">
                        @for (s of statusOptions; track s.value) {
                          <option [value]="s.value">{{ s.label }}</option>
                        }
                      </select>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </section>
    </div>
  `,
})
export class AdminPanelComponent implements OnInit {
  pendingSellers = signal<PendingSeller[]>([]);
  orders = signal<Order[]>([]);
  ordersLoading = signal(true);
  sellerMessage = signal('');
  selectedStatuses: Record<number, number> = {};

  categories = signal<Category[]>([]);
  categoryLoading = signal(false);
  categoryMessage = signal('');
  editingCategoryId = signal<number | null>(null);
  newCategoryName = '';
  editCategoryName = '';

  readonly statusOptions = [
    { value: 1, label: 'Yeni' },
    { value: 2, label: 'İşleniyor' },
    { value: 3, label: 'Kargoda' },
    { value: 4, label: 'Teslim Edildi' },
    { value: 5, label: 'İptal Edildi' },
  ];

  private adminService = inject(AdminService);
  private orderService = inject(OrderService);
  private categoryService = inject(CategoryService);

  ngOnInit(): void {
    this.adminService.getPendingSellers().subscribe({
      next: (data) => this.pendingSellers.set(data),
    });
    this.loadCategories();
    this.orderService.getAllOrders().subscribe({
      next: (data) => {
        this.orders.set(data);
        data.forEach(o => this.selectedStatuses[o.id] = o.status);
        this.ordersLoading.set(false);
      },
      error: () => this.ordersLoading.set(false),
    });
  }

  approveSeller(userId: number, isApproved: boolean): void {
    this.adminService.approveSeller({ userId, isApproved }).subscribe({
      next: (res) => {
        this.sellerMessage.set(res.message);
        this.pendingSellers.update(sellers => sellers.filter(s => s.id !== userId));
        setTimeout(() => this.sellerMessage.set(''), 3000);
      },
    });
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (data) => this.categories.set(data),
    });
  }

  addCategory(): void {
    const name = this.newCategoryName.trim();
    if (!name) return;
    this.categoryLoading.set(true);
    this.categoryService.create(name).subscribe({
      next: () => {
        this.newCategoryName = '';
        this.categoryLoading.set(false);
        this.showCategoryMessage('Kategori eklendi.');
        this.loadCategories();
      },
      error: (err) => {
        this.categoryLoading.set(false);
        this.showCategoryMessage(err.error?.message ?? 'Kategori eklenemedi.');
      },
    });
  }

  startCategoryEdit(cat: Category): void {
    this.editingCategoryId.set(cat.id);
    this.editCategoryName = cat.name;
  }

  cancelCategoryEdit(): void {
    this.editingCategoryId.set(null);
    this.editCategoryName = '';
  }

  saveCategory(id: number): void {
    const name = this.editCategoryName.trim();
    if (!name) return;
    this.categoryLoading.set(true);
    this.categoryService.update(id, name).subscribe({
      next: (res) => {
        this.categoryLoading.set(false);
        this.cancelCategoryEdit();
        this.showCategoryMessage(res.message ?? 'Kategori güncellendi.');
        this.loadCategories();
      },
      error: (err) => {
        this.categoryLoading.set(false);
        this.showCategoryMessage(err.error?.message ?? 'Kategori güncellenemedi.');
      },
    });
  }

  deleteCategory(id: number): void {
    this.categoryService.delete(id).subscribe({
      next: (res) => {
        this.categories.update(cats => cats.filter(c => c.id !== id));
        this.showCategoryMessage(res.message ?? 'Kategori silindi.');
      },
      error: (err) => this.showCategoryMessage(err.error?.message ?? 'Kategori silinemedi.'),
    });
  }

  private showCategoryMessage(msg: string): void {
    this.categoryMessage.set(msg);
    setTimeout(() => this.categoryMessage.set(''), 3000);
  }

  updateStatus(orderId: number, status: number): void {
    this.orderService.updateOrderStatus(orderId, Number(status)).subscribe({
      next: () => {
        this.orders.update(orders =>
          orders.map(o => o.id === orderId ? { ...o, status: Number(status) } : o)
        );
      },
    });
  }

  statusLabel(status: number): string { return ORDER_STATUS_LABELS[status] ?? 'Bilinmiyor'; }
  statusClass(status: number): string { return ORDER_STATUS_CLASSES[status] ?? 'bg-slate-100 text-slate-500'; }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(price);
  }

  formatDate(d: string): string {
    return new Date(d).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  }
}
