# ErenStore

Çok satıcılı e-ticaret uygulaması. Satıcılar mağaza açıp ürün ekler, müşteriler farklı mağazalardan tek sepette alışveriş yapar, yönetici mağazaları ve siparişleri denetler.

ASP.NET Core 10, PostgreSQL ve Angular 22 ile yazılmış kişisel bir öğrenme projesidir. Ödeme adımı gösterim içindir, gerçek tahsilat yapılmaz.

> A multi-vendor e-commerce app built with ASP.NET Core 10, PostgreSQL and Angular 22: seller stores, cart and checkout, per-item order tracking, reviews, favorites and an admin panel. Personal learning project.

## Özellikler

**Müşteri**
- E-posta doğrulamalı kayıt, şifre yenileme, oturumun kendiliğinden yenilenmesi
- Yazarken arama; kategori, fiyat, etiket ve stok filtreleri, sıralama
- Favoriler, sepet, kayıtlı adresler, ödeme adımı ve sipariş takibi
- Teslim alınan ürünlere puan ve yorum

**Satıcı**
- Mağaza başvurusu ve herkese açık mağaza sayfası
- Ürün yönetimi: birden çok görsel, etiket, stok
- Gelen siparişlerde her ürünün durumunu ayrı ayrı ilerletme

**Yönetici**
- Mağaza başvurularını onaylama, reddetme, askıya alma
- Kullanıcı, kategori ve sipariş yönetimi
- İşlem ve giriş kayıtları

**Teknik**
- Kısa ömürlü JWT ve tek kullanımlık yenileme anahtarı (veritabanında özeti saklanır)
- Sipariş tek transaction içinde oluşur; son ürünü aynı anda iki kişi alamaz
- IP başına istek sınırı, bellekte önbellek, tek biçimde hata yanıtları
- Açık ve koyu tema, mobil uyumlu arayüz

## Yapı

```
backend/
  Entities/         Varlıklar, enum'lar ve iş kuralı hataları
  Application/      Servisler, DTO'lar ve arayüzler
  Infrastructure/   EF Core, repository'ler, migration'lar, örnek veri, e-posta
  WebAPI/           Controller'lar, kimlik doğrulama, hata yakalama
frontend/src/app/
  core/             Servisler, modeller, guard ve interceptor
  features/         Sayfalar
  shared/           Ortak bileşenler ve pipe'lar
```

## Çalıştırma

### Yerelde

Gerekenler: .NET 10 SDK, Node.js 24 ya da üstü, PostgreSQL.

1. Veritabanı bağlantısı `backend/WebAPI/appsettings.Development.json` içindedir. PostgreSQL'iniz kullanıcı adı ya da şifre istiyorsa dosyayı değiştirmeden ortam değişkeniyle verebilirsiniz:

   ```bash
   export ConnectionStrings__ErenStorePostgres="Host=localhost;Database=ErenStoreDb;Username=postgres;Password=sifreniz"
   ```

2. API'yi başlatın. Veritabanı, tablolar ve örnek veri ilk açılışta oluşur.

   ```bash
   cd backend/WebAPI
   dotnet run
   ```

3. Başka bir terminalde arayüzü başlatın.

   ```bash
   cd frontend
   npm install
   npm start
   ```

Site http://localhost:4200, Swagger http://localhost:5111/swagger adresinde açılır.

### Docker ile

```bash
cp .env.example .env
docker compose up --build
```

İkinci komuttan önce `.env` içindeki `POSTGRES_PASSWORD` ve `JWT_SECRET` alanlarını doldurun. Site http://localhost:8080 adresinde açılır.

## Örnek hesaplar

Örnek veriyle gelen bütün hesapların şifresi `Demo1234!`.

| Rol | E-posta |
| --- | --- |
| Yönetici | admin@example.com |
| Satıcı | satici@example.com |
| Satıcı | atolye@example.com |
| Müşteri | musteri@example.com |

Örnek veri yalnızca geliştirme ortamında ve veritabanında hiç kullanıcı yokken eklenir.

## E-posta

`SmtpSettings` boşken geliştirme ortamında e-postalar gönderilmez, API'nin konsoluna yazılır. Yeni kayıt olurken istenen doğrulama kodunu oradan alabilirsiniz.

## Canlıya alırken

- `ASPNETCORE_ENVIRONMENT` değerini `Production` yapın; örnek veri ve Swagger kapanır.
- `JwtSettings__SecretKey` için en az 32 karakterlik rastgele bir değer verin.
- `SmtpSettings` ve `AppSettings__ClientUrl` değerlerini doldurun; şifre yenileme bağlantısı bu adresi kullanır.
