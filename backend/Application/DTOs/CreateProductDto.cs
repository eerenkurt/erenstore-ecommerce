using System.ComponentModel.DataAnnotations;

namespace Application.DTOs;

public class CreateProductDto : IValidatableObject
{
    private const int MaxImages = 6;
    private const int MaxTags = 10;
    private const int MaxTagLength = 30;

    [Required(ErrorMessage = "Ürün adı boş bırakılamaz.")]
    [StringLength(150, ErrorMessage = "Ürün adı en fazla 150 karakter olabilir.")]
    public string Name { get; set; } = string.Empty;

    [StringLength(2000, ErrorMessage = "Açıklama en fazla 2000 karakter olabilir.")]
    public string? Description { get; set; }

    [Range(0.01, 10_000_000, ErrorMessage = "Fiyat 0'dan büyük olmalıdır.")]
    public decimal Price { get; set; }

    [Range(0, 1_000_000, ErrorMessage = "Stok negatif olamaz.")]
    public int Stock { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "Bir kategori seçin.")]
    public int CategoryId { get; set; }

    public List<string> ImageUrls { get; set; } = [];
    public List<string> Tags { get; set; } = [];

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (ImageUrls.Count > MaxImages)
            yield return new ValidationResult($"En fazla {MaxImages} görsel eklenebilir.");

        if (ImageUrls.Any(url => !IsWebAddress(url)))
            yield return new ValidationResult("Görsel adresleri http:// veya https:// ile başlamalıdır.");

        if (Tags.Count > MaxTags || Tags.Any(tag => tag.Trim().Length > MaxTagLength))
            yield return new ValidationResult($"En fazla {MaxTags} etiket eklenebilir, her biri en çok {MaxTagLength} karakter olabilir.");
    }

    private static bool IsWebAddress(string url) =>
        Uri.TryCreate(url, UriKind.Absolute, out var uri)
        && (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps);
}
