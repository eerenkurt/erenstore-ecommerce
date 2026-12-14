import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Address } from '../../../core/models/address.model';
import { AddressService } from '../../../core/services/address.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { ToastService } from '../../../core/services/toast.service';
import { AddressFieldsComponent, emptyAddress } from '../../../shared/components/address-fields/address-fields.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-addresses',
  imports: [FormsModule, AddressFieldsComponent, EmptyStateComponent],
  template: `
    @if (showForm()) {
      <form (ngSubmit)="save()" #form="ngForm" class="card p-5 mb-6 space-y-4">
        <div>
          <label class="label" for="title">Adres başlığı</label>
          <input class="field" id="title" name="title" [(ngModel)]="title" required maxlength="50" placeholder="Ev, İş..." />
        </div>
        <app-address-fields class="block" [address]="address" />
        <div class="flex gap-3">
          <button type="submit" class="btn-primary" [disabled]="saving() || form.invalid">{{ saving() ? 'Kaydediliyor...' : 'Kaydet' }}</button>
          <button type="button" class="btn-secondary" (click)="showForm.set(false)">Vazgeç</button>
        </div>
      </form>
    } @else {
      <button type="button" class="btn-secondary mb-6" (click)="openForm()">Yeni Adres Ekle</button>
    }

    <div class="space-y-3">
      @for (item of addresses(); track item.id) {
        <div class="card p-5 flex items-start justify-between gap-4">
          <div class="text-xs text-slate-500 leading-relaxed">
            <p class="text-sm font-medium text-slate-900">{{ item.title }}</p>
            <p class="mt-1">{{ item.recipientName }} · {{ item.phoneNumber }}</p>
            <p>{{ item.addressLine }}, {{ item.district }}/{{ item.city }} {{ item.postalCode }}</p>
          </div>
          <button type="button" class="link-danger" (click)="delete(item)">Sil</button>
        </div>
      } @empty {
        @if (addresses()) {
          <app-empty-state icon="address" title="Kayıtlı adresiniz yok" subtitle="Adres ekleyin, ödeme adımında tek tıkla seçin." />
        } @else {
          <div class="skeleton h-24"></div>
        }
      }
    </div>
  `,
})
export class AddressesComponent {
  private addressService = inject(AddressService);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);

  addresses = signal<Address[] | null>(null);
  showForm = signal(false);
  saving = signal(false);
  title = '';
  address = emptyAddress();

  constructor() {
    this.addressService.getAll().subscribe({
      next: addresses => this.addresses.set(addresses),
      error: error => this.toast.error(error),
    });
  }

  openForm(): void {
    this.title = '';
    this.address = emptyAddress();
    this.showForm.set(true);
  }

  save(): void {
    this.saving.set(true);
    this.addressService.create({ title: this.title, ...this.address, postalCode: this.address.postalCode || undefined }).subscribe({
      next: address => {
        this.addresses.update(list => [...(list ?? []), address]);
        this.showForm.set(false);
        this.saving.set(false);
        this.toast.show('Adres eklendi.');
      },
      error: error => {
        this.saving.set(false);
        this.toast.error(error);
      },
    });
  }

  async delete(address: Address): Promise<void> {
    if (!(await this.confirm.ask('Adres silinsin mi?', `"${address.title}" adresi silinecek.`))) return;
    this.addressService.delete(address.id).subscribe({
      next: () => this.addresses.update(list => list?.filter(a => a.id !== address.id) ?? null),
      error: error => this.toast.error(error),
    });
  }
}
