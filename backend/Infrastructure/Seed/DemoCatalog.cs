namespace Infrastructure.Seed;

public record DemoProduct(
    string Name, string Category, decimal Price, int Stock, string PhotoId, string[] Tags, string Description);

public static class DemoCatalog
{
    public static readonly string[] Categories =
        ["Elektronik", "Giyim", "Ev & Yaşam", "Kitap & Kırtasiye", "Spor & Outdoor", "Kişisel Bakım"];

    // "Eren Teknoloji" mağazasının ürünleri
    public static readonly DemoProduct[] Technology =
    [
        new("Kablosuz Kulaklık", "Elektronik", 1899.90m, 24, "1505740420928-5e560c06d30e", ["bluetooth", "ses"],
            "Kulağı saran yumuşak pedler, katlanabilir gövde ve 30 saate kadar pil ömrü."),
        new("Akıllı Saat", "Elektronik", 4299m, 15, "1546868871-7041f2a55e12", ["bluetooth", "giyilebilir"],
            "Nabız ve uyku takibi, suya dayanıklı kasa ve değiştirilebilir silikon kordon."),
        new("İnce Klavye", "Elektronik", 1249m, 32, "1587829741301-dc798b83add3", ["bluetooth", "ofis"],
            "Alçak profilli tuşlar ve alüminyum gövde. Aynı anda üç cihaza bağlanır."),
        new("Kablosuz Mouse", "Elektronik", 449.90m, 60, "1527864550417-7fd91fc51a46", ["ofis"],
            "Sessiz tıklama ve avuca oturan kavisli gövde. Tek pille bir yıla kadar kullanım."),
        new("Şipşak Fotoğraf Makinesi", "Elektronik", 3799m, 8, "1526170375885-4d8ecf77b99f", ["fotoğraf", "hediye"],
            "Çektiğiniz kareyi saniyeler içinde basar. Otomatik flaş ve zamanlayıcı içerir."),
        new("Minimal Kol Saati", "Giyim", 2150m, 18, "1523275335684-37898b6baf30", ["giyilebilir", "hediye"],
            "Sade kadran, hafif kasa ve günlük kullanıma uygun beyaz kordon."),
        new("Güneş Gözlüğü", "Giyim", 899m, 40, "1572635196237-14b3f281503f", ["yaz"],
            "UV400 korumalı camlar ve dayanıklı mat siyah çerçeve."),
        new("Laptop Sırt Çantası", "Giyim", 1350m, 27, "1553062407-98eeb64c6a62", ["ofis", "seyahat"],
            "15 inç dizüstü bölmesi, su itici kumaş ve sırtı rahatlatan dolgu."),
        new("Koşu Ayakkabısı", "Spor & Outdoor", 2799m, 0, "1542291026-7eec264c27ff", ["koşu"],
            "Nefes alan örgü yüzey ve esnek taban. Uzun koşularda ayağı yormaz."),
        new("Yoga Matı", "Spor & Outdoor", 549m, 45, "1601925260368-ae2f83cf8b7f", ["yoga"],
            "6 mm kalınlık, kaymaz yüzey. Taşıma askısı kutudan çıkar.")
    ];

    // "Atölye Ev" mağazasının ürünleri
    public static readonly DemoProduct[] Home =
    [
        new("Basic Beyaz Tişört", "Giyim", 349.90m, 120, "1521572163474-6864f9cf17ab", ["pamuk", "yaz"],
            "Yüzde yüz pamuk, bisiklet yaka ve düz kesim. Yıkandıkça formunu korur."),
        new("Bomber Ceket", "Giyim", 1699m, 14, "1591047139829-d91aecb6caea", ["mevsimlik"],
            "Kiremit renginde, ince astarlı mevsimlik ceket. Fermuarlı iki yan cep."),
        new("Metal Lambader", "Ev & Yaşam", 1450m, 11, "1507473885765-e6ed057f782c", ["aydınlatma"],
            "Açısı ayarlanabilen başlık ve mat gri gövde. Okuma köşeleri için ideal."),
        new("Kadife Kanepe", "Ev & Yaşam", 18900m, 3, "1555041469-a586c61ea9bc", ["mobilya"],
            "Zümrüt yeşili kadife kumaş, ahşap ayaklar ve üç kişilik oturum."),
        new("Saksıda Sukulent", "Ev & Yaşam", 189.90m, 70, "1485955900006-10f4d324d411", ["bitki", "hediye"],
            "Az su isteyen bakımı kolay bitki. Nane yeşili seramik saksısıyla gönderilir."),
        new("Çizgisiz Defter Seti", "Kitap & Kırtasiye", 219m, 85, "1531346878377-a5be20888e57", ["ofis", "hediye"],
            "Spiralli iki defter. 120 gram kâğıt mürekkebi arkaya geçirmez."),
        new("Fotoğraf Kitabı", "Kitap & Kırtasiye", 475m, 22, "1543002588-bfa74002ed7e", ["fotoğraf", "hediye"],
            "Kuşe kâğıda baskı, dikişli cilt ve 96 sayfalık seçki."),
        new("Çelik Termos", "Spor & Outdoor", 629m, 50, "1602143407151-7111542de6e8", ["seyahat"],
            "Çift cidarlı çelik gövde. Soğuğu 24 saat, sıcağı 12 saat korur."),
        new("Cam Şişede Bakım Yağı", "Kişisel Bakım", 389m, 36, "1608571423902-eed4a5ad8108", ["cilt"],
            "Damlalıklı cam şişede, hızlı emilen günlük bakım yağı. 30 ml."),
        new("Vücut Losyonu", "Kişisel Bakım", 299m, 48, "1620916566398-39f1143ab7be", ["cilt"],
            "Parfümsüz, hafif dokulu nemlendirici. Hassas ciltler için uygundur.")
    ];
}
