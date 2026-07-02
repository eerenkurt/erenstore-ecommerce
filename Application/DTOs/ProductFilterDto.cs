namespace Application.DTOs;

public class ProductFilterDto
{
    public string? SearchTerm { get; set; }
    public int? CategoryId { get; set; }
    public decimal? MinPrice { get; set; }
    public decimal? MaxPrice { get; set; }
    public string? SortBy { get; set; } // "priceAsc", "priceDesc" ya da boş (varsayılan: en yeni)
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 10;
}