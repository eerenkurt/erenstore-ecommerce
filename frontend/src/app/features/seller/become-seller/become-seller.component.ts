import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Seller, SellerStatus } from '../../../core/models/seller.model';
import { AuthService } from '../../../core/services/auth.service';
import { SellerService } from '../../../core/services/seller.service';
import { ToastService } from '../../../core/services/toast.service';
import { errorMessage } from '../../../core/utils/error-message';

@Component({
  selector: 'app-become-seller',
  imports: [FormsModule],
  template: `
    <div class="page max-w-xl">
      <h1 class="page-title">Satıcı Ol</h1>
      <p class="mt-1.5 mb-8 text-sm text-slate-500">Mağazanızı açın, ürünlerinizi ErenStore'da satın.</p>

      @if (loading()) {
        <div class="skeleton h-64"></div>
      } @else {
        @switch (seller()?.status) {
          @case (statuses.Pending) {
            <p class="info-note">"{{ seller()!.storeName }}" başvurunuz inceleniyor. Onaylandığında menüde "Mağazam" bölümünü göreceksiniz.</p>
          }
          @case (statuses.Suspended) {
            <p class="error-note">Mağazanız askıya alındı. Ayrıntı için yönetimle iletişime geçin.</p>
          }
          @default {
            @if (seller()?.status === statuses.Rejected) {
              <p class="error-note mb-6">Önceki başvurunuz reddedildi. Bilgilerinizi düzeltip yeniden başvurabilirsiniz.</p>
            }
            <form (ngSubmit)="submit()" #form="ngForm" class="grid sm:grid-cols-2 gap-4">
              <div class="sm:col-span-2">
                <label class="label" for="storeName">Mağaza adı</label>
                <input class="field" id="storeName" name="storeName" [(ngModel)]="model.storeName" required minlength="3" maxlength="100" />
              </div>
              <div>
                <label class="label" for="taxNumber">Vergi ya da T.C. kimlik no</label>
                <input class="field" id="taxNumber" name="taxNumber" [(ngModel)]="model.taxNumber" required pattern="[0-9]{10,11}" maxlength="11" inputmode="numeric" />
              </div>
              <div>
                <label class="label" for="taxOffice">Vergi dairesi</label>
                <input class="field" id="taxOffice" name="taxOffice" [(ngModel)]="model.taxOffice" required maxlength="100" />
              </div>
              <div>
                <label class="label" for="contactEmail">İletişim e-postası</label>
                <input class="field" id="contactEmail" type="email" name="contactEmail" [(ngModel)]="model.contactEmail" required email />
              </div>
              <div>
                <label class="label" for="contactPhone">İletişim telefonu</label>
                <input class="field" id="contactPhone" type="tel" name="contactPhone" [(ngModel)]="model.contactPhone" required placeholder="05xx xxx xx xx" />
              </div>
              <div class="sm:col-span-2">
                <label class="label" for="supportLine">Müşteri destek hattı (isteğe bağlı, mağaza sayfanızda görünür)</label>
                <input class="field" id="supportLine" name="supportLine" [(ngModel)]="model.supportLine" maxlength="30" />
              </div>
              @if (error()) {
                <p class="error-note sm:col-span-2" role="alert">{{ error() }}</p>
              }
              <button type="submit" class="btn-primary sm:col-span-2" [disabled]="submitting() || form.invalid">
                {{ submitting() ? 'Gönderiliyor...' : 'Başvuruyu Gönder' }}
              </button>
            </form>
          }
        }
      }
    </div>
  `,
})
export class BecomeSellerComponent {
  private sellerService = inject(SellerService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);

  readonly statuses = SellerStatus;
  seller = signal<Seller | null>(null);
  loading = signal(true);
  submitting = signal(false);
  error = signal('');
  model = {
    storeName: '', taxNumber: '', taxOffice: '',
    contactEmail: this.auth.currentUser()?.email ?? '', contactPhone: '', supportLine: '',
  };

  constructor() {
    this.load();
  }

  submit(): void {
    this.submitting.set(true);
    this.error.set('');
    const request = {
      ...this.model,
      contactPhone: this.model.contactPhone.replace(/\s/g, ''),
      supportLine: this.model.supportLine || undefined,
    };
    this.sellerService.apply(request).subscribe({
      next: response => {
        this.submitting.set(false);
        this.toast.show(response.message);
        this.load();
      },
      error: error => {
        this.error.set(errorMessage(error));
        this.submitting.set(false);
      },
    });
  }

  private load(): void {
    this.sellerService.getMine().subscribe({
      next: seller => {
        if (seller?.status === SellerStatus.Approved) {
          this.openPanel();
          return;
        }
        this.seller.set(seller);
        this.loading.set(false);
      },
      error: error => {
        this.loading.set(false);
        this.toast.error(error);
      },
    });
  }

  // başvuru onaylandıysa eldeki token hâlâ "müşteri" der; yenilenince satıcı rolü gelir
  private openPanel(): void {
    if (this.auth.currentRole() === 'Seller') {
      this.router.navigate(['/satici']);
      return;
    }
    this.auth.refresh().subscribe({
      next: () => this.router.navigate(['/satici']),
      error: error => this.toast.error(error),
    });
  }
}
