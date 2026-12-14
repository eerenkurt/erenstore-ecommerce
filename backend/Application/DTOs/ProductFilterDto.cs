using System.ComponentModel.DataAnnotations;

namespace Application.DTOs;

public class ProductFilterDto
{
    // ürün adı, açıklama, mağaza adı ve etiketlerde aranır
    public string? SearchTerm { get; set; }
    public int? CategoryId { get; set; }
    public int? SellerId { get; set; }
    public string? Tag { get; set; }
    public decimal? MinPrice { get; set; }
    public decimal? MaxPrice { get; set; }
    public bool InStock { get; set; }

    // "priceAsc", "priceDesc", "nameAsc", "rating" ya da boş (varsayılan: en yeni)
    public string? SortBy { get; set; }

    [Range(1, 10_000, ErrorMessage = "Geçersiz sayfa numarası.")]
    public int PageNumber { get; set; } = 1;

    [Range(1, 100, ErrorMessage = "Sayfa boyutu 1 ile 100 arasında olmalıdır.")]
    public int PageSize { get; set; } = 12;
}
