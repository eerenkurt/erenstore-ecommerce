using System.ComponentModel.DataAnnotations;

namespace Application.DTOs;

public class LoginDto
{
    [Required(ErrorMessage = "E-posta boş bırakılamaz.")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Şifre boş bırakılamaz.")]
    public string Password { get; set; } = string.Empty;
}
