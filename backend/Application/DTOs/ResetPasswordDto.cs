using System.ComponentModel.DataAnnotations;

namespace Application.DTOs;

public class ResetPasswordDto
{
    [Required(ErrorMessage = "E-posta boş bırakılamaz.")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Sıfırlama bağlantısı geçersiz.")]
    public string Token { get; set; } = string.Empty;

    [Required(ErrorMessage = "Yeni şifre boş bırakılamaz.")]
    [StringLength(72, MinimumLength = 8, ErrorMessage = "Şifre 8 ile 72 karakter arasında olmalıdır.")]
    public string NewPassword { get; set; } = string.Empty;
}
