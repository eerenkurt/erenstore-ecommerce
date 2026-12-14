import { Component, inject, signal, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { AddressService } from '../../core/services/address.service';
import { Cart } from '../../core/models/cart.model';
import { Address } from '../../core/models/address.model';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [FormsModule, EmptyStateComponent],
  template: `
    <div class="max-w-2xl mx-auto px-6 py-12">
      <h1 class="text-2xl font-semibold text-slate-900 mb-8">Ödeme</h1>

      @if (loading()) {
        <div class="space-y-4">
          @for (i of [1,2,3]; track i) {
            <div class="animate-pulse h-20 bg-slate-50 rounded-xl"></div>
          }
        </div>
      } @else if (!cart() || cart()!.items.length === 0) {
        <app-empty-state icon="cart"
          title="Sepetiniz boş"
          subtitle="Ödeme yapabilmek için önce sepetinize ürün ekleyin."
          ctaLabel="Alışverişe Başla" ctaLink="/urunler" />
      } @else {
        <!-- Sipariş özeti -->
        <div class="mb-8 border border-slate-100 rounded-xl p-5">
          <h2 class="text-sm font-medium text-slate-900 mb-3">Sipariş Özeti</h2>
          <div class="space-y-1.5 mb-3">
            @for (item of cart()!.items; track item.id) {
              <div class="flex items-center justify-between text-xs text-slate-500">
                <span>{{ item.productName }} <span class="text-slate-400">x{{ item.quantity }}</span></span>
                <span>{{ formatPrice(item.lineTotal) }}</span>
              </div>
            }
          </div>
          <div class="border-t border-slate-100 pt-3 flex items-center justify-between">
            <span class="text-sm text-slate-500">Toplam</span>
            <span class="text-base font-semibold text-slate-900">{{ formatPrice(cart()!.totalAmount) }}</span>
          </div>
        </div>

        <form (ngSubmit)="submit()">
          <!-- Teslimat adresi -->
          <div class="mb-8 border border-slate-100 rounded-xl p-5">
            <h2 class="text-sm font-medium text-slate-900 mb-4">Teslimat Adresi</h2>

            @if (addresses().length > 0) {
              <div class="space-y-2 mb-4">
                @for (addr of addresses(); track addr.id) {
                  <label class="flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-colors"
                    [class]="selectedAddressId() === addr.id ? 'border-brand-600 bg-brand-50/40' : 'border-slate-200 hover:bg-slate-50'">
                    <input type="radio" name="addressChoice" [checked]="selectedAddressId() === addr.id"
                      (change)="selectAddress(addr.id)" class="mt-0.5 accent-brand-700" />
                    <div class="min-w-0">
                      <p class="text-sm font-medium text-slate-900">{{ addr.title }}</p>
                      <p class="text-xs text-slate-500 mt-0.5">{{ addr.recipientName }} · {{ addr.phoneNumber }}</p>
                      <p class="text-xs text-slate-400 mt-0.5 truncate">{{ addr.addressLine }}, {{ addr.district }}/{{ addr.city }}</p>
                    </div>
                  </label>
                }
                <label class="flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors"
                  [class]="selectedAddressId() === null ? 'border-brand-600 bg-brand-50/40' : 'border-slate-200 hover:bg-slate-50'">
                  <input type="radio" name="addressChoice" [checked]="selectedAddressId() === null"
                    (change)="selectAddress(null)" class="accent-brand-700" />
                  <span class="text-sm text-slate-700">Yeni adres gir</span>
                </label>
              </div>
            }

            @if (selectedAddressId() === null) {
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-medium text-slate-700 mb-1.5">Alıcı Adı Soyadı</label>
                  <input type="text" name="recipientName" [(ngModel)]="addressForm.recipientName" required
                    class="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors" />
                </div>
                <div>
                  <label class="block text-xs font-medium text-slate-700 mb-1.5">Telefon</label>
                  <input type="tel" name="phoneNumber" [(ngModel)]="addressForm.phoneNumber" required
                    class="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors" />
                </div>
                <div>
                  <label class="block text-xs font-medium text-slate-700 mb-1.5">İl</label>
                  <input type="text" name="city" [(ngModel)]="addressForm.city" required
                    class="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors" />
                </div>
                <div>
                  <label class="block text-xs font-medium text-slate-700 mb-1.5">İlçe</label>
                  <input type="text" name="district" [(ngModel)]="addressForm.district" required
                    class="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors" />
                </div>
                <div class="sm:col-span-2">
                  <label class="block text-xs font-medium text-slate-700 mb-1.5">Adres</label>
                  <textarea name="addressLine" [(ngModel)]="addressForm.addressLine" rows="2" required
                    class="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors resize-none"></textarea>
                </div>
                <div>
                  <label class="block text-xs font-medium text-slate-700 mb-1.5">Posta Kodu (opsiyonel)</label>
                  <input type="text" name="postalCode" [(ngModel)]="addressForm.postalCode"
                    class="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors" />
                </div>
                <div class="sm:col-span-2 flex items-center gap-4">
                  <label class="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                    <input type="checkbox" name="saveAddress" [(ngModel)]="addressForm.saveAddress" class="accent-brand-700" />
                    Bu adresi kaydet
                  </label>
                  @if (addressForm.saveAddress) {
                    <input type="text" name="addressTitle" [(ngModel)]="addressForm.addressTitle" placeholder="Adres başlığı (ör. Ev)"
                      class="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors" />
                  }
                </div>
              </div>
            }
          </div>

          <!-- Ödeme -->
          <div class="mb-6 border border-slate-100 rounded-xl p-5">
            <h2 class="text-sm font-medium text-slate-900 mb-4">Kart Bilgileri</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="sm:col-span-2">
                <label class="block text-xs font-medium text-slate-700 mb-1.5">Kart Üzerindeki İsim</label>
                <input type="text" name="cardHolderName" [(ngModel)]="cardForm.cardHolderName" required
                  class="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors" />
              </div>
              <div class="sm:col-span-2">
                <label class="block text-xs font-medium text-slate-700 mb-1.5">Kart Numarası</label>
                <input type="text" name="cardNumber" [(ngModel)]="cardForm.cardNumber" required
                  placeholder="0000 0000 0000 0000" inputmode="numeric" maxlength="19"
                  class="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors" />
              </div>
              <div>
                <label class="block text-xs font-medium text-slate-700 mb-1.5">Son Kullanma Tarihi</label>
                <input type="text" name="expiryDate" [(ngModel)]="cardForm.expiryDate" required
                  placeholder="MM/YY" maxlength="5"
                  class="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors" />
              </div>
              <div>
                <label class="block text-xs font-medium text-slate-700 mb-1.5">CVV</label>
                <input type="text" name="cvv" [(ngModel)]="cardForm.cvv" required
                  placeholder="123" inputmode="numeric" maxlength="3"
                  class="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors" />
              </div>
            </div>
          </div>

          @if (errorMsg()) {
            <p class="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg mb-4">{{ errorMsg() }}</p>
          }

          <button type="submit" [disabled]="submitting()"
            class="w-full py-3 bg-brand-700 text-white text-sm font-medium rounded-xl hover:bg-brand-800 transition-colors disabled:opacity-50">
            {{ submitting() ? 'Sipariş oluşturuluyor...' : 'Siparişi Tamamla · ' + formatPrice(cart()!.totalAmount) }}
          </button>
        </form>
      }
    </div>
  `,
})
export class CheckoutComponent implements OnInit {
  cart = signal<Cart | null>(null);
  addresses = signal<Address[]>([]);
  loading = signal(true);
  submitting = signal(false);
  errorMsg = signal('');
  selectedAddressId = signal<number | null>(null);

  addressForm = {
    recipientName: '', phoneNumber: '', city: '', district: '',
    addressLine: '', postalCode: '', saveAddress: false, addressTitle: '',
  };

  cardForm = { cardHolderName: '', cardNumber: '', expiryDate: '', cvv: '' };

  private cartService = inject(CartService);
  private orderService = inject(OrderService);
  private addressService = inject(AddressService);
  private router = inject(Router);

  ngOnInit(): void {
    this.cartService.getCart().subscribe({
      next: (c) => { this.cart.set(c); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
    this.addressService.getAll().subscribe({
      next: (data) => {
        this.addresses.set(data);
        if (data.length > 0) this.selectedAddressId.set(data[0].id);
      },
    });
  }

  selectAddress(id: number | null): void {
    this.selectedAddressId.set(id);
  }

  submit(): void {
    this.errorMsg.set('');

    if (this.selectedAddressId() === null) {
      const a = this.addressForm;
      if (!a.recipientName || !a.phoneNumber || !a.city || !a.district || !a.addressLine) {
        this.errorMsg.set('Lütfen teslimat adresi bilgilerini eksiksiz doldurun.');
        return;
      }
    }

    const cardNumberDigits = this.cardForm.cardNumber.replace(/\s/g, '');
    if (!this.cardForm.cardHolderName || cardNumberDigits.length !== 16 || !/^\d+$/.test(cardNumberDigits)) {
      this.errorMsg.set('Kart numarası 16 haneli olmalıdır.');
      return;
    }
    if (!/^\d{2}\/\d{2}$/.test(this.cardForm.expiryDate)) {
      this.errorMsg.set('Son kullanma tarihi MM/YY formatında olmalıdır.');
      return;
    }
    if (!/^\d{3}$/.test(this.cardForm.cvv)) {
      this.errorMsg.set('CVV 3 haneli olmalıdır.');
      return;
    }

    this.submitting.set(true);
    this.orderService.placeOrder({
      addressId: this.selectedAddressId(),
      ...(this.selectedAddressId() === null ? {
        recipientName: this.addressForm.recipientName,
        phoneNumber: this.addressForm.phoneNumber,
        city: this.addressForm.city,
        district: this.addressForm.district,
        addressLine: this.addressForm.addressLine,
        postalCode: this.addressForm.postalCode || undefined,
        saveAddress: this.addressForm.saveAddress,
        addressTitle: this.addressForm.addressTitle || undefined,
      } : {}),
      cardHolderName: this.cardForm.cardHolderName,
      cardNumber: cardNumberDigits,
      expiryDate: this.cardForm.expiryDate,
      cvv: this.cardForm.cvv,
    }).subscribe({
      next: () => this.router.navigate(['/siparislerim'], { state: { orderPlaced: true } }),
      error: (err) => {
        this.errorMsg.set(err.error?.message ?? 'Sipariş oluşturulamadı.');
        this.submitting.set(false);
      },
    });
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(price);
  }
}
