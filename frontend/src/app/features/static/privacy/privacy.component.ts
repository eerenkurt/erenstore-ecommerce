import { Component } from '@angular/core';
import { TextPageComponent, TextSection } from '../../../shared/components/text-page/text-page.component';

@Component({
  selector: 'app-privacy',
  imports: [TextPageComponent],
  template: `
    <app-text-page heading="Gizlilik" [sections]="sections"
      intro="Sitenin çalışması için gereken bilgiler dışında veri toplanmaz ve bilgileriniz başkalarıyla paylaşılmaz." />
  `,
})
export class PrivacyComponent {
  readonly sections: TextSection[] = [
    {
      title: 'Hangi bilgiler saklanıyor?',
      text: 'Adınız, e-posta adresiniz, isterseniz telefonunuz, teslimat adresleriniz, siparişleriniz ve yorumlarınız. Şifreniz okunamayacak biçimde, özeti alınarak saklanır.',
    },
    {
      title: 'Giriş kayıtları',
      text: 'Hesap güvenliği için giriş denemelerinin zamanı, IP adresi ve tarayıcı bilgisi tutulur. Bu kayıtları yalnızca yönetici görebilir.',
    },
    {
      title: 'Kart bilgileri',
      text: 'Ödeme adımında girilen kart bilgileri yalnızca biçim olarak kontrol edilir, hiçbir yere kaydedilmez.',
    },
    {
      title: 'Tarayıcınızda saklananlar',
      text: 'Oturumunuz ve tema tercihiniz tarayıcınızın yerel deposunda tutulur. Reklam ya da izleme çerezi kullanılmaz.',
    },
  ];
}
