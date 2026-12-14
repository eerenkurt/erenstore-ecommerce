using System.ComponentModel.DataAnnotations;
using Application.Common;

namespace Application.DTOs;

public class SellerApplicationDto
{
    [Required(ErrorMessage = "Mağaza adı boş bırakılamaz.")]
    [StringLength(100, MinimumLength = 3, ErrorMessage = "Mağaza adı 3 ile 100 karakter arasında olmalıdır.")]
    public string StoreName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Vergi numarası boş bırakılamaz.")]
    [RegularExpression(@"^\d{10,11}$", ErrorMessage = "Vergi numarası 10 veya 11 haneli olmalıdır.")]
    public string TaxNumber { get; set; } = string.Empty;

    [Required(ErrorMessage = "Vergi dairesi boş bırakılamaz.")]
    [StringLength(100, ErrorMessage = "Vergi dairesi en fazla 100 karakter olabilir.")]
    public string TaxOffice { get; set; } = string.Empty;

    [Required(ErrorMessage = "İletişim e-postası boş bırakılamaz.")]
    [EmailAddress(ErrorMessage = "Geçerli bir iletişim e-postası girin.")]
    public string ContactEmail { get; set; } = string.Empty;

    [Required(ErrorMessage = "İletişim telefonu boş bırakılamaz.")]
    [RegularExpression(ValidationPatterns.TurkishMobile, ErrorMessage = ValidationPatterns.TurkishMobileMessage)]
    public string ContactPhone { get; set; } = string.Empty;

    [StringLength(30, ErrorMessage = "Destek hattı en fazla 30 karakter olabilir.")]
    public string? SupportLine { get; set; }
}
