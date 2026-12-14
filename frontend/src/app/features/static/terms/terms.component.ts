import { Component } from '@angular/core';
import { TextPageComponent, TextSection } from '../../../shared/components/text-page/text-page.component';

@Component({
  selector: 'app-terms',
  imports: [TextPageComponent],
  template: `
    <app-text-page heading="Kullanım Koşulları" [sections]="sections"
      intro="Bu site bir deneme projesidir. Sitedeki ürünler, fiyatlar ve mağazalar örnektir; verilen siparişler gönderilmez." />
  `,
})
export class TermsComponent {
  readonly sections: TextSection[] = [
    {
      title: 'Hesap',
      text: 'Kayıt olurken kendinize ait bir e-posta adresi kullanmalı ve şifrenizi kimseyle paylaşmamalısınız. Kurallara uymayan hesaplar askıya alınabilir.',
    },
    {
      title: 'Ödeme',
      text: 'Ödeme adımı yalnızca gösterim içindir. Hesabınızdan para çekilmez. Lütfen gerçek kart bilgilerinizi girmeyin.',
    },
    {
      title: 'Satıcılar',
      text: 'Mağaza açmak için başvurunuzun onaylanması gerekir. Satıcı, eklediği ürün bilgilerinin doğruluğundan sorumludur. Askıya alınan mağazaların ürünleri listelenmez.',
    },
    {
      title: 'Yorumlar',
      text: 'Hakaret içeren ya da ürünle ilgisi olmayan yorumlar yönetici tarafından kaldırılabilir.',
    },
  ];
}
