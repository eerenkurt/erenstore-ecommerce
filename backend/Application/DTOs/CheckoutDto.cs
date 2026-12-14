using System.ComponentModel.DataAnnotations;
using System.Globalization;
using System.Text.RegularExpressions;

namespace Application.DTOs;

// kart bilgisi sadece biçim olarak kontrol edilir, hiçbir yere kaydedilmez
public partial class CheckoutDto : IValidatableObject
{
    // kayıtlı adres kullanılacaksa dolu gelir, boşsa aşağıdaki adres alanları kullanılır
    public int? AddressId { get; set; }

    public string? RecipientName { get; set; }
    public string? PhoneNumber { get; set; }
    public string? City { get; set; }
    public string? District { get; set; }
    public string? AddressLine { get; set; }
    public string? PostalCode { get; set; }
    public bool SaveAddress { get; set; }
    public string? AddressTitle { get; set; }

    [Required(ErrorMessage = "Kart üzerindeki isim boş bırakılamaz.")]
    public string CardHolderName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Kart numarası boş bırakılamaz.")]
    public string CardNumber { get; set; } = string.Empty;

    // "AA/YY"
    [Required(ErrorMessage = "Son kullanma tarihi boş bırakılamaz.")]
    public string ExpiryDate { get; set; } = string.Empty;

    [Required(ErrorMessage = "CVV boş bırakılamaz.")]
    public string Cvv { get; set; } = string.Empty;

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (AddressId == null &&
            new[] { RecipientName, PhoneNumber, City, District, AddressLine }.Any(string.IsNullOrWhiteSpace))
            yield return new ValidationResult("Teslimat adresi bilgileri eksik.");

        if (!CardNumberPattern().IsMatch(CardNumber.Replace(" ", "")))
            yield return new ValidationResult("Kart numarası 16 haneli olmalıdır.");

        if (!CvvPattern().IsMatch(Cvv))
            yield return new ValidationResult("CVV 3 haneli olmalıdır.");

        if (!DateTime.TryParseExact(ExpiryDate, "MM/yy", CultureInfo.InvariantCulture, DateTimeStyles.None, out var expiry))
            yield return new ValidationResult("Son kullanma tarihi AA/YY biçiminde olmalıdır.");
        else if (expiry.AddMonths(1) <= DateTime.UtcNow)
            yield return new ValidationResult("Kartın son kullanma tarihi geçmiş.");
    }

    [GeneratedRegex(@"^[0-9]{16}$")]
    private static partial Regex CardNumberPattern();

    [GeneratedRegex(@"^[0-9]{3}$")]
    private static partial Regex CvvPattern();
}
