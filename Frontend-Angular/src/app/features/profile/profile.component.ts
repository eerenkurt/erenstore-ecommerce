import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AddressService } from '../../core/services/address.service';
import { Address } from '../../core/models/address.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="max-w-2xl mx-auto px-6 py-12">
      <h1 class="text-2xl font-semibold text-gray-900 mb-8">Profilim</h1>

      <section>
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-base font-medium text-gray-900">Kayıtlı Adreslerim</h2>
          @if (!showForm()) {
            <button (click)="showForm.set(true)"
              class="text-xs px-3 py-1.5 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">
              Yeni Adres Ekle
            </button>
          }
        </div>

        @if (showForm()) {
          <form (ngSubmit)="addAddress()" class="mb-6 border border-gray-100 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-medium text-gray-700 mb-1.5">Adres Başlığı</label>
              <input type="text" name="title" [(ngModel)]="form.title" placeholder="Ev, İş..." required
                class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-gray-400 transition-colors" />
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 mb-1.5">Alıcı Adı Soyadı</label>
              <input type="text" name="recipientName" [(ngModel)]="form.recipientName" required
                class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-gray-400 transition-colors" />
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 mb-1.5">Telefon</label>
              <input type="tel" name="phoneNumber" [(ngModel)]="form.phoneNumber" required
                class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-gray-400 transition-colors" />
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 mb-1.5">Posta Kodu (opsiyonel)</label>
              <input type="text" name="postalCode" [(ngModel)]="form.postalCode"
                class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-gray-400 transition-colors" />
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 mb-1.5">İl</label>
              <input type="text" name="city" [(ngModel)]="form.city" required
                class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-gray-400 transition-colors" />
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-700 mb-1.5">İlçe</label>
              <input type="text" name="district" [(ngModel)]="form.district" required
                class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-gray-400 transition-colors" />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-xs font-medium text-gray-700 mb-1.5">Adres</label>
              <textarea name="addressLine" [(ngModel)]="form.addressLine" rows="2" required
                class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-gray-400 transition-colors resize-none"></textarea>
            </div>
            @if (formError()) {
              <div class="sm:col-span-2">
                <p class="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{{ formError() }}</p>
              </div>
            }
            <div class="sm:col-span-2 flex gap-3">
              <button type="submit" [disabled]="saving()"
                class="px-5 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50">
                {{ saving() ? 'Kaydediliyor...' : 'Kaydet' }}
              </button>
              <button type="button" (click)="cancelForm()"
                class="px-5 py-2 border border-gray-200 text-sm text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">
                İptal
              </button>
            </div>
          </form>
        }

        @if (loading()) {
          <div class="space-y-2">
            @for (i of [1,2]; track i) {
              <div class="animate-pulse h-20 bg-gray-50 rounded-xl"></div>
            }
          </div>
        } @else if (addresses().length === 0) {
          <p class="text-sm text-gray-400 py-12 text-center border border-gray-100 rounded-xl">Henüz kayıtlı adresiniz yok.</p>
        } @else {
          <div class="space-y-2">
            @for (addr of addresses(); track addr.id) {
              <div class="flex items-start justify-between gap-4 p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors">
                <div class="min-w-0">
                  <p class="text-sm font-medium text-gray-900">{{ addr.title }}</p>
                  <p class="text-xs text-gray-500 mt-0.5">{{ addr.recipientName }} · {{ addr.phoneNumber }}</p>
                  <p class="text-xs text-gray-400 mt-0.5">{{ addr.addressLine }}, {{ addr.district }}/{{ addr.city }}@if (addr.postalCode) { · {{ addr.postalCode }}}</p>
                </div>
                <button (click)="deleteAddress(addr.id)"
                  class="text-xs text-gray-400 hover:text-red-500 transition-colors flex-shrink-0">Sil</button>
              </div>
            }
          </div>
        }
        @if (message()) {
          <p class="mt-3 text-xs text-gray-600">{{ message() }}</p>
        }
      </section>
    </div>
  `,
})
export class ProfileComponent implements OnInit {
  addresses = signal<Address[]>([]);
  loading = signal(true);
  showForm = signal(false);
  saving = signal(false);
  formError = signal('');
  message = signal('');

  form = { title: '', recipientName: '', phoneNumber: '', city: '', district: '', addressLine: '', postalCode: '' };

  private addressService = inject(AddressService);

  ngOnInit(): void { this.loadAddresses(); }

  loadAddresses(): void {
    this.loading.set(true);
    this.addressService.getAll().subscribe({
      next: (data) => { this.addresses.set(data); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  addAddress(): void {
    const f = this.form;
    if (!f.title || !f.recipientName || !f.phoneNumber || !f.city || !f.district || !f.addressLine) {
      this.formError.set('Lütfen tüm zorunlu alanları doldurun.');
      return;
    }
    this.saving.set(true);
    this.formError.set('');
    this.addressService.create({ ...f, postalCode: f.postalCode || undefined }).subscribe({
      next: () => {
        this.saving.set(false);
        this.cancelForm();
        this.showMessage('Adres eklendi.');
        this.loadAddresses();
      },
      error: (err) => {
        this.saving.set(false);
        this.formError.set(err.error?.message ?? 'Adres eklenemedi.');
      },
    });
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.formError.set('');
    this.form = { title: '', recipientName: '', phoneNumber: '', city: '', district: '', addressLine: '', postalCode: '' };
  }

  deleteAddress(id: number): void {
    this.addressService.delete(id).subscribe({
      next: (res) => {
        this.addresses.update(list => list.filter(a => a.id !== id));
        this.showMessage(res.message ?? 'Adres silindi.');
      },
      error: (err) => this.showMessage(err.error?.message ?? 'Adres silinemedi.'),
    });
  }

  private showMessage(msg: string): void {
    this.message.set(msg);
    setTimeout(() => this.message.set(''), 3000);
  }
}
