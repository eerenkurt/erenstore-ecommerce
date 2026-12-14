using System.ComponentModel.DataAnnotations;
using Application.Common;

namespace Application.DTOs;

// kullanıcı tipi burada bilerek yok: herkes müşteri olarak kaydolur, satıcılık başvuruyla alınır
public class RegisterDto
{
    [Required(ErrorMessage = "Ad boş bırakılamaz.")]
    [StringLength(50, ErrorMessage = "Ad en fazla 50 karakter olabilir.")]
    public string FirstName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Soyad boş bırakılamaz.")]
    [StringLength(50, ErrorMessage = "Soyad en fazla 50 karakter olabilir.")]
    public string LastName { get; set; } = string.Empty;

    [Required(ErrorMessage = "E-posta boş bırakılamaz.")]
    [EmailAddress(ErrorMessage = "Geçerli bir e-posta adresi girin.")]
    [StringLength(256, ErrorMessage = "E-posta en fazla 256 karakter olabilir.")]
    public string Email { get; set; } = string.Empty;

    [RegularExpression(ValidationPatterns.TurkishMobile, ErrorMessage = ValidationPatterns.TurkishMobileMessage)]
    public string? PhoneNumber { get; set; }

    [Required(ErrorMessage = "Şifre boş bırakılamaz.")]
    [StringLength(72, MinimumLength = 8, ErrorMessage = "Şifre 8 ile 72 karakter arasında olmalıdır.")]
    public string Password { get; set; } = string.Empty;
}
