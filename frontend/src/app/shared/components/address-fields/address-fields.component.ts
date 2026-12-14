import { Component, input } from '@angular/core';
import { ControlContainer, FormsModule, NgForm } from '@angular/forms';

export interface AddressFields {
  recipientName: string;
  phoneNumber: string;
  city: string;
  district: string;
  addressLine: string;
  postalCode: string;
}

export const emptyAddress = (): AddressFields => ({
  recipientName: '', phoneNumber: '', city: '', district: '', addressLine: '', postalCode: '',
});

// ödeme sayfası ve hesabımdaki adres formunun ortak alanları; içinde bulunduğu forma katılır
@Component({
  selector: 'app-address-fields',
  imports: [FormsModule],
  viewProviders: [{ provide: ControlContainer, useExisting: NgForm }],
  template: `
    <div class="grid sm:grid-cols-2 gap-4">
      <div>
        <label class="label" for="recipientName">Alıcı adı soyadı</label>
        <input class="field" id="recipientName" name="recipientName" [(ngModel)]="address().recipientName" required autocomplete="name" />
      </div>
      <div>
        <label class="label" for="phoneNumber">Telefon</label>
        <input class="field" id="phoneNumber" type="tel" name="phoneNumber" [(ngModel)]="address().phoneNumber" required autocomplete="tel" />
      </div>
      <div>
        <label class="label" for="city">İl</label>
        <input class="field" id="city" name="city" [(ngModel)]="address().city" required autocomplete="address-level1" />
      </div>
      <div>
        <label class="label" for="district">İlçe</label>
        <input class="field" id="district" name="district" [(ngModel)]="address().district" required autocomplete="address-level2" />
      </div>
      <div class="sm:col-span-2">
        <label class="label" for="addressLine">Adres</label>
        <textarea class="field resize-none" id="addressLine" name="addressLine" rows="2" maxlength="500" [(ngModel)]="address().addressLine" required autocomplete="street-address"></textarea>
      </div>
      <div>
        <label class="label" for="postalCode">Posta kodu (isteğe bağlı)</label>
        <input class="field" id="postalCode" name="postalCode" [(ngModel)]="address().postalCode" inputmode="numeric" autocomplete="postal-code" />
      </div>
    </div>
  `,
})
export class AddressFieldsComponent {
  address = input.required<AddressFields>();
}
