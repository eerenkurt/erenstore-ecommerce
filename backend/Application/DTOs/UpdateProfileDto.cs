using System.ComponentModel.DataAnnotations;
using Application.Common;

namespace Application.DTOs;

public class UpdateProfileDto
{
    [Required(ErrorMessage = "Ad boş bırakılamaz.")]
    [StringLength(50, ErrorMessage = "Ad en fazla 50 karakter olabilir.")]
    public string FirstName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Soyad boş bırakılamaz.")]
    [StringLength(50, ErrorMessage = "Soyad en fazla 50 karakter olabilir.")]
    public string LastName { get; set; } = string.Empty;

    [RegularExpression(ValidationPatterns.TurkishMobile, ErrorMessage = ValidationPatterns.TurkishMobileMessage)]
    public string? PhoneNumber { get; set; }
}
