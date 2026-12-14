import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Address } from '../../core/models/address.model';
import { AddressService } from '../../core/services/address.service';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { ToastService } from '../../core/services/toast.service';
import { errorMessage } from '../../core/utils/error-message';
import { AddressFieldsComponent, emptyAddress } from '../../shared/components/address-fields/address-fields.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { PricePipe } from '../../shared/pipes/price.pipe';
import { AddressPickerComponent } from './address-picker/address-picker.component';
import { OrderSummaryComponent } from './order-summary/order-summary.component';

@Component({
  selector: 'app-checkout',
  imports: [FormsModule, AddressFieldsComponent, AddressPickerComponent, EmptyStateComponent, OrderSummaryComponent, PricePipe],
  template: `
    <div class="page max-w-2xl">
      <h1 class="page-title mb-8">Ödeme</h1>

      @if (cart(); as c) {
        @if (c.items.length === 0) {
          <app-empty-state icon="cart" title="Sepetiniz boş" subtitle="Ödeme yapabilmek için önce sepetinize ürün ekleyin."
            ctaLabel="Alışverişe Başla" ctaLink="/urunler" />
        } @else {
          <form (ngSubmit)="submit()" #form="ngForm" class="space-y-6">
            <app-order-summary [cart]="c" />

            <section class="card p-5">
              <h2 class="text-sm font-medium text-slate-900 mb-4">Teslimat Adresi</h2>
              @if (addresses().length > 0) {
                <app-address-picker [addresses]="addresses()" [(selectedId)]="selectedAddressId" />
              }
              @if (selectedAddressId() === null) {
                <app-address-fields class="block" [class.mt-5]="addresses().length > 0" [address]="address" />
                <div class="mt-4 flex items-center gap-4">
                  <label class="flex items-center gap-2 text-sm text-slate-600 cursor-pointer whitespace-nowrap">
                    <input type="checkbox" name="saveAddress" [(ngModel)]="saveAddress" class="accent-brand-700" />
                    Bu adresi kaydet
                  </label>
                  @if (saveAddress) {
                    <input class="field" name="addressTitle" [(ngModel)]="addressTitle" required maxlength="50" placeholder="Adres başlığı (ör. Ev)" aria-label="Adres başlığı" />
                  }
                </div>
              }
            </section>

            <section class="card p-5">
              <h2 class="text-sm font-medium text-slate-900">Kart Bilgileri</h2>
              <p class="mt-1 mb-4 text-xs text-slate-400">Bu bir deneme projesidir. Gerçek kart bilgisi girmeyin; para çekilmez, kart kaydedilmez.</p>
              <div class="grid sm:grid-cols-2 gap-4">
                <div class="sm:col-span-2">
                  <label class="label" for="cardHolderName">Kart üzerindeki isim</label>
                  <input class="field" id="cardHolderName" name="cardHolderName" [(ngModel)]="card.cardHolderName" required autocomplete="off" />
                </div>
                <div class="sm:col-span-2">
                  <label class="label" for="cardNumber">Kart numarası</label>
                  <input class="field" id="cardNumber" name="cardNumber" [ngModel]="card.cardNumber" (ngModelChange)="card.cardNumber = groupDigits($event)"
                    required pattern="([0-9]{4} ?){4}" maxlength="19" inputmode="numeric" placeholder="4242 4242 4242 4242" autocomplete="off" />
                </div>
                <div>
                  <label class="label" for="expiryDate">Son kullanma tarihi</label>
                  <input class="field" id="expiryDate" name="expiryDate" [ngModel]="card.expiryDate" (ngModelChange)="card.expiryDate = formatExpiry($event)"
                    required pattern="(0[1-9]|1[0-2])/[0-9]{2}" maxlength="5" inputmode="numeric" placeholder="AA/YY" autocomplete="off" />
                </div>
                <div>
                  <label class="label" for="cvv">CVV</label>
                  <input class="field" id="cvv" name="cvv" [(ngModel)]="card.cvv" required pattern="[0-9]{3}" maxlength="3" inputmode="numeric" placeholder="123" autocomplete="off" />
                </div>
              </div>
            </section>

            @if (error()) {
              <p class="error-note" role="alert">{{ error() }}</p>
            }
            <button type="submit" class="btn-primary w-full py-3" [disabled]="submitting() || form.invalid">
              {{ submitting() ? 'Sipariş oluşturuluyor...' : 'Siparişi Tamamla · ' + (c.totalAmount | price) }}
            </button>
          </form>
        }
      } @else {
        <div class="space-y-4">
          <div class="skeleton h-28"></div>
          <div class="skeleton h-48"></div>
        </div>
      }
    </div>
  `,
})
export class CheckoutComponent {
  private cartService = inject(CartService);
  private orderService = inject(OrderService);
  private toast = inject(ToastService);
  private router = inject(Router);

  cart = this.cartService.cart;
  addresses = signal<Address[]>([]);
  selectedAddressId = signal<number | null>(null);
  submitting = signal(false);
  error = signal('');

  address = emptyAddress();
  saveAddress = false;
  addressTitle = '';
  card = { cardHolderName: '', cardNumber: '', expiryDate: '', cvv: '' };

  constructor() {
    this.cartService.load().subscribe({ error: error => this.toast.error(error) });
    inject(AddressService).getAll().subscribe({
      next: addresses => {
        this.addresses.set(addresses);
        this.selectedAddressId.set(addresses[0]?.id ?? null);
      },
      error: error => this.toast.error(error),
    });
  }

  // "4242424242424242" yazılırken "4242 4242 4242 4242" olur
  groupDigits(value: string): string {
    return value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
  }

  formatExpiry(value: string): string {
    return value.replace(/\D/g, '').slice(0, 4).replace(/(\d{2})(?=\d)/, '$1/');
  }

  submit(): void {
    this.submitting.set(true);
    this.error.set('');

    const addressId = this.selectedAddressId();
    const newAddress = {
      ...this.address,
      postalCode: this.address.postalCode || undefined,
      saveAddress: this.saveAddress,
      addressTitle: this.addressTitle || undefined,
    };

    this.orderService.placeOrder({ ...this.card, addressId, ...(addressId === null ? newAddress : {}) }).subscribe({
      next: response => {
        this.toast.show(response.message);
        this.router.navigate(['/siparislerim']);
        // sipariş verilince sunucu sepeti boşaltır, menüdeki sayı da sıfırlansın
        this.cartService.load().subscribe({ error: () => undefined });
      },
      error: error => {
        this.error.set(errorMessage(error));
        this.submitting.set(false);
      },
    });
  }
}
