import { Component } from '@angular/core';
import { TextPageComponent, TextSection } from '../../../shared/components/text-page/text-page.component';

@Component({
  selector: 'app-about',
  imports: [TextPageComponent],
  template: `
    <app-text-page heading="Hakkımızda" [sections]="sections"
      intro="ErenStore, farklı satıcıların ürünlerini tek bir yerde buluşturan çok satıcılı bir alışveriş sitesidir. Yazılım geliştirmeyi öğrenmek için yapılmış kişisel bir projedir; gerçek satış yapılmaz." />
  `,
})
export class AboutComponent {
  readonly sections: TextSection[] = [
    {
      title: 'Alıcılar için',
      text: 'Ürünleri arayıp karşılaştırabilir, favorilerinize ekleyebilir, farklı mağazalardan tek sepette alışveriş yapabilirsiniz. Teslim aldığınız ürünlere puan ve yorum bırakabilirsiniz.',
    },
    {
      title: 'Satıcılar için',
      text: 'Hesabınızla mağaza başvurusu yaparsınız. Başvurunuz onaylanınca ürünlerinizi ekler, size gelen siparişleri kendi panelinizden yönetirsiniz.',
    },
    {
      title: 'Puanlar nasıl oluşuyor?',
      text: 'Bir ürüne yalnızca onu gerçekten teslim almış kişiler yorum yapabilir. Herkesin her ürün için tek yorum hakkı vardır.',
    },
  ];
}
