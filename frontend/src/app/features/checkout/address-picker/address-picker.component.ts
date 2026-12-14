import { Component, input, model } from '@angular/core';
import { Address } from '../../../core/models/address.model';

@Component({
  selector: 'app-address-picker',
  template: `
    <div class="space-y-2">
      @for (address of addresses(); track address.id) {
        <label class="flex items-start gap-3 p-3 border rounded-lg cursor-pointer" [class]="selectedId() === address.id ? 'border-brand-600' : 'border-slate-200'">
          <input type="radio" name="addressChoice" class="mt-0.5 accent-brand-700" [checked]="selectedId() === address.id" (change)="selectedId.set(address.id)" />
          <span class="min-w-0 text-xs text-slate-500">
            <span class="block text-sm font-medium text-slate-900">{{ address.title }}</span>
            <span class="block mt-0.5">{{ address.recipientName }} · {{ address.phoneNumber }}</span>
            <span class="block mt-0.5">{{ address.addressLine }}, {{ address.district }}/{{ address.city }}</span>
          </span>
        </label>
      }
      <label class="flex items-center gap-3 p-3 border rounded-lg cursor-pointer text-sm text-slate-700" [class]="selectedId() === null ? 'border-brand-600' : 'border-slate-200'">
        <input type="radio" name="addressChoice" class="accent-brand-700" [checked]="selectedId() === null" (change)="selectedId.set(null)" />
        Yeni adres gir
      </label>
    </div>
  `,
})
export class AddressPickerComponent {
  addresses = input.required<Address[]>();
  // null: yeni adres girilecek
  selectedId = model.required<number | null>();
}
