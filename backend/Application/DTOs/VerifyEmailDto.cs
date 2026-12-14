using System.ComponentModel.DataAnnotations;

namespace Application.DTOs;

public class VerifyEmailDto
{
    [Required(ErrorMessage = "E-posta boş bırakılamaz.")]
    public string Email { get; set; } = string.Empty;

    [RegularExpression(@"^\d{6}$", ErrorMessage = "Doğrulama kodu 6 haneli olmalıdır.")]
    [Required(ErrorMessage = "Doğrulama kodu boş bırakılamaz.")]
    public string Code { get; set; } = string.Empty;
}
