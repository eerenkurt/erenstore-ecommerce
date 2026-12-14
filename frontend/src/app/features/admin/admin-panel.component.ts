import { Component } from '@angular/core';
import { PanelShellComponent } from '../../shared/components/panel-shell/panel-shell.component';

@Component({
  selector: 'app-admin-panel',
  imports: [PanelShellComponent],
  template: `<app-panel-shell heading="Yönetim" [tabs]="tabs" />`,
})
export class AdminPanelComponent {
  readonly tabs = [
    { label: 'Mağazalar', path: '/admin/magazalar' },
    { label: 'Siparişler', path: '/admin/siparisler' },
    { label: 'Kategoriler', path: '/admin/kategoriler' },
    { label: 'Kullanıcılar', path: '/admin/kullanicilar' },
    { label: 'İşlem Kayıtları', path: '/admin/islemler' },
    { label: 'Giriş Kayıtları', path: '/admin/girisler' },
  ];
}
