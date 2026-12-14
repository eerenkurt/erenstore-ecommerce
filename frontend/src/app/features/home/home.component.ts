import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CategoryService } from '../../core/services/category.service';
import { Category } from '../../core/models/category.model';
import { Product } from '../../core/models/product.model';
import { ProductService } from '../../core/services/product.service';
import { ProductGridComponent } from '../../shared/components/product-grid/product-grid.component';

@Component({
  selector: 'app-home',
  imports: [RouterLink, ProductGridComponent],
  template: `
    <!-- Hero -->
    <section class="bg-brand-50/50 border-b border-slate-100 overflow-hidden">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div class="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 class="text-4xl sm:text-6xl font-bold text-slate-900 leading-[1.12] tracking-tight animate-fade-rise">
              Aradığınız
              <span class="relative inline-block">
                <span class="relative z-10">her şey</span>
                <span class="absolute inset-x-0 bottom-[0.06em] h-[0.32em] bg-brand-200/70 rounded-sm animate-highlight" aria-hidden="true"></span>
              </span><br />
              <span class="text-brand-700">ErenStore</span>'da.
            </h1>
            <p class="mt-6 text-base text-slate-600 leading-relaxed max-w-xl animate-fade-rise" style="animation-delay: .15s">
              Onaylı satıcılardan binlerce ürünü keşfedin; sade, hızlı ve güvenli bir alışveriş deneyimi sizi bekliyor.
            </p>
            <div class="mt-9 animate-fade-rise" style="animation-delay: .3s">
              <a routerLink="/urunler" class="btn-primary px-7 py-3">Alışverişe Başla</a>
            </div>
            <div class="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-500 animate-fade-rise" style="animation-delay: .45s">
              @for (item of trustItems; track item) {
                <span class="flex items-center gap-1.5">
                  <svg class="w-4 h-4 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {{ item }}
                </span>
              }
            </div>
          </div>

          <div class="hidden lg:block relative animate-fade-rise" style="animation-delay: .2s">
            <div class="relative h-[26rem] rounded-3xl overflow-hidden">
              @if (prevHeroIndex() !== null) {
                <img [src]="heroImages[prevHeroIndex()!]" alt="" aria-hidden="true"
                  class="absolute inset-0 w-full h-full object-cover animate-hero-out" />
              }
              <img [src]="heroImages[heroIndex()]" alt="Alışveriş"
                class="absolute inset-0 w-full h-full object-cover"
                [class.animate-hero-in]="prevHeroIndex() !== null" />
            </div>
            <div class="absolute -bottom-5 -left-5 bg-white rounded-2xl border border-slate-200 px-5 py-4 flex items-center gap-3 min-w-[15rem] transition-opacity duration-300"
              [class.opacity-0]="!benefitVisible()">
              <span class="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center flex-shrink-0">
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                  @switch (benefits[benefitIndex()].icon) {
                    @case ('truck') {
                      <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
                    }
                    @case ('card') {
                      <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
                    }
                    @case ('refresh') {
                      <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                    }
                    @case ('shield') {
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                    }
                    @case ('badge') {
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
                    }
                  }
                </svg>
              </span>
              <div>
                <p class="text-sm font-semibold text-slate-900">{{ benefits[benefitIndex()].title }}</p>
                <p class="text-xs text-slate-500">{{ benefits[benefitIndex()].sub }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Kategoriler -->
    @if (categories().length > 0) {
      <section class="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div class="flex items-baseline justify-between mb-6">
          <h2 class="text-xl font-semibold text-slate-900">Kategoriler</h2>
          <a routerLink="/urunler" class="link text-xs">Tümünü Gör</a>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-4">
          @for (cat of categories(); track cat.id) {
            <a [routerLink]="['/urunler']" [queryParams]="{ categoryId: cat.id }"
              class="group border border-slate-200 rounded-2xl overflow-hidden hover:border-slate-300 transition-colors">
              <img [src]="imageFor(cat.name)" alt="" loading="lazy" class="w-full h-36 sm:h-44 object-cover" />
              <p class="px-4 py-3 text-sm font-medium text-slate-900 group-hover:text-brand-700 transition-colors">{{ cat.name }}</p>
            </a>
          }
        </div>
      </section>
    }

    @for (section of sections; track section.title) {
      <section class="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <div class="flex items-baseline justify-between mb-6">
          <h2 class="text-xl font-semibold text-slate-900">{{ section.title }}</h2>
          <a routerLink="/urunler" [queryParams]="section.queryParams" class="link text-xs">Tümünü Gör</a>
        </div>
        <app-product-grid [products]="section.products()" />
      </section>
    }
  `,
})
export class HomeComponent implements OnInit, OnDestroy {
  categories = signal<Category[]>([]);

  readonly sections = [
    { title: 'Yeni Gelenler', queryParams: {}, products: signal<Product[] | null>(null) },
    { title: 'En Beğenilenler', queryParams: { sortBy: 'rating' as const }, products: signal<Product[] | null>(null) },
  ];

  readonly trustItems = ['Onaylı satıcılar', 'Güvenli ödeme', 'Kolay iade'];

  readonly heroImages = [
    '1483985988355-763728e1935b', // alışveriş çantalı kadın
    '1573855619003-97b4799dcd8b', // "Good Things Inside" poşetleri
    '1555529669-e69e7aa0ba9a',    // askıdaki kıyafetlere bakan adam
    '1542291026-7eec264c27ff',    // kırmızı spor ayakkabı
    '1523275335684-37898b6baf30', // akıllı saat
    '1556742049-0cfed4f6a45d',    // kasada ödeme
    '1526170375885-4d8ecf77b99f', // polaroid fotoğraf makinesi
    '1567401893414-76b7b1e5a7a5', // butik rafları
    '1524532787116-e70228437bbe', // sarı spor ayakkabılar
    '1472851294608-062f824d29cc', // OPEN / SHOP tabelası
  ].map(id => 'https://images.unsplash.com/photo-' + id + '?auto=format&fit=crop&w=900&q=75');

  readonly benefits = [
    { icon: 'truck',   title: 'Kargo Bedava',           sub: '1.500 TL üzeri siparişlerde' },
    { icon: 'card',    title: 'Vade Farksız 3 Taksit',  sub: 'Tüm kredi kartlarına' },
    { icon: 'refresh', title: 'Kolay İade',             sub: '14 gün içinde ücretsiz' },
    { icon: 'shield',  title: 'Güvenli Ödeme',          sub: 'Şifreli işlem altyapısı' },
    { icon: 'badge',   title: 'Onaylı Satıcılar',       sub: 'Her satıcı incelemeden geçer' },
  ];

  heroIndex = signal(0);
  prevHeroIndex = signal<number | null>(null);
  benefitIndex = signal(0);
  benefitVisible = signal(true);
  private heroTimer?: ReturnType<typeof setInterval>;
  private heroCleanup?: ReturnType<typeof setTimeout>;

  private categoryService = inject(CategoryService);
  private productService = inject(ProductService);

  ngOnInit(): void {
    this.categoryService.getAll().subscribe({
      next: (data) => this.categories.set(data),
      error: () => undefined,
    });

    for (const section of this.sections) {
      this.productService.getAll({ ...section.queryParams, pageSize: 4 }).subscribe({
        next: result => section.products.set(result.items),
        error: () => section.products.set([]),
      });
    }

    // Kayma anında pop-in olmasın diye görselleri önceden yükle
    this.heroImages.forEach(src => { new Image().src = src; });

    this.heroTimer = setInterval(() => {
      this.prevHeroIndex.set(this.heroIndex());
      this.heroIndex.update(i => (i + 1) % this.heroImages.length);
      this.benefitVisible.set(false);
      // Görsel yerine oturunca eski katmanı kaldır, avantaj kartını yeni içerikle geri getir
      this.heroCleanup = setTimeout(() => {
        this.prevHeroIndex.set(null);
        this.benefitIndex.update(i => (i + 1) % this.benefits.length);
        this.benefitVisible.set(true);
      }, 750);
    }, 5000);
  }

  ngOnDestroy(): void {
    clearInterval(this.heroTimer);
    clearTimeout(this.heroCleanup);
  }

  imageFor(name: string): string {
    const n = name.toLocaleLowerCase('tr-TR');
    let id = '1441984904996-e0b6ba687e04'; // varsayılan: butik mağaza
    if (n.includes('elektron') || n.includes('telefon') || n.includes('bilgisayar')) id = '1505740420928-5e560c06d30e';
    else if (n.includes('giyim') || n.includes('moda') || n.includes('ayakkabı')) id = '1441986300917-64674bd600d8';
    else if (n.includes('ev') || n.includes('yaşam') || n.includes('mobilya')) id = '1586023492125-27b2c045efd7';
    else if (n.includes('kitap') || n.includes('kırtasiye')) id = '1512820790803-83ca734da794';
    else if (n.includes('spor') || n.includes('outdoor')) id = '1517836357463-d25dfeac3438';
    else if (n.includes('kozmetik') || n.includes('bakım') || n.includes('güzellik')) id = '1596462502278-27bfdc403348';
    return 'https://images.unsplash.com/photo-' + id + '?auto=format&fit=crop&w=600&q=70';
  }
}
