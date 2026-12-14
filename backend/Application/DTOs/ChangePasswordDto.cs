using System.ComponentModel.DataAnnotations;

namespace Application.DTOs;

public class ChangePasswordDto
{
    [Required(ErrorMessage = "Mevcut şifre boş bırakılamaz.")]
    public string CurrentPassword { get; set; } = string.Empty;

    [Required(ErrorMessage = "Yeni şifre boş bırakılamaz.")]
    [StringLength(72, MinimumLength = 8, ErrorMessage = "Şifre 8 ile 72 karakter arasında olmalıdır.")]
    public string NewPassword { get; set; } = string.Empty;
}
