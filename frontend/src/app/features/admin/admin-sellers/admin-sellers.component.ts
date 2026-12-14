import { Component, computed, inject, signal } from '@angular/core';
import { SELLER_STATUS_LABELS, Seller, SellerStatus } from '../../../core/models/seller.model';
import { AdminService } from '../../../core/services/admin.service';
import { ToastService } from '../../../core/services/toast.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { TrDatePipe } from '../../../shared/pipes/tr-date.pipe';

@Component({
  selector: 'app-admin-sellers',
  imports: [EmptyStateComponent, TrDatePipe],
  template: `
    <input class="field mb-5" type="search" placeholder="Mağaza, sahibi ya da e-posta ara" aria-label="Mağaza ara" #search (input)="searchTerm.set(search.value)" />
    @if (visible(); as list) {
      @if (list.length === 0) {
        <app-empty-state icon="box" title="Mağaza bulunamadı" />
      } @else {
        <div class="table-wrap">
          <table>
            <thead><tr><th>Mağaza</th><th>Sahibi</th><th>Vergi bilgisi</th><th>Başvuru</th><th>Durum</th><th></th></tr></thead>
            <tbody>
              @for (seller of list; track seller.id) {
                <tr>
                  <td class="font-medium text-slate-900">{{ seller.storeName }}</td>
                  <td>{{ seller.ownerName }}<br /><span class="text-xs text-slate-400">{{ seller.ownerEmail }}</span></td>
                  <td class="text-xs">{{ seller.taxNumber }}<br />{{ seller.taxOffice }}</td>
                  <td class="text-xs whitespace-nowrap">{{ seller.createdDate | trDate }}</td>
                  <td><span class="badge" [class]="statusClass(seller.status)">{{ statusLabels[seller.status] }}</span></td>
                  <td class="text-right whitespace-nowrap">
                    @switch (seller.status) {
                      @case (statuses.Pending) {
                        <button type="button" class="btn-primary btn-small mr-2" (click)="setStatus(seller, statuses.Approved)">Onayla</button>
                        <button type="button" class="btn-secondary btn-small" (click)="setStatus(seller, statuses.Rejected)">Reddet</button>
                      }
                      @case (statuses.Approved) {
                        <button type="button" class="btn-secondary btn-small" (click)="setStatus(seller, statuses.Suspended)">Askıya Al</button>
                      }
                      @default {
                        <button type="button" class="btn-secondary btn-small" (click)="setStatus(seller, statuses.Approved)">Onayla</button>
                      }
                    }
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
  `,
})
export class AdminSellersComponent {
  private adminService = inject(AdminService);
  private toast = inject(ToastService);

  readonly statuses = SellerStatus;
  readonly statusLabels = SELLER_STATUS_LABELS;
  private sellers = signal<Seller[] | null>(null);
  searchTerm = signal('');

  // onay bekleyenler en üstte durur
  visible = computed(() => {
    const term = this.searchTerm().trim().toLocaleLowerCase('tr-TR');
    return (
      this.sellers()
        ?.filter(s => `${s.storeName} ${s.ownerName} ${s.ownerEmail}`.toLocaleLowerCase('tr-TR').includes(term))
        .sort((a, b) => Number(b.status === SellerStatus.Pending) - Number(a.status === SellerStatus.Pending)) ?? null
    );
  });

  constructor() {
    this.load();
  }

  setStatus(seller: Seller, status: SellerStatus): void {
    this.adminService.setSellerStatus(seller.id, status).subscribe({
      next: response => {
        this.toast.show(response.message);
        this.load();
      },
      error: error => this.toast.error(error),
    });
  }

  statusClass(status: SellerStatus): string {
    if (status === SellerStatus.Approved) return 'bg-brand-50 text-brand-800';
    if (status === SellerStatus.Pending) return 'bg-slate-900 text-white';
    return 'bg-red-50 text-red-600';
  }

  private load(): void {
    this.adminService.getSellers().subscribe({
      next: sellers => this.sellers.set(sellers),
      error: error => this.toast.error(error),
    });
  }
}
