using System.ComponentModel.DataAnnotations;

namespace Application.DTOs;

// doğrulama kodunu tekrar gönderme ve şifremi unuttum istekleri yalnız e-posta ister
public class EmailRequestDto
{
    [Required(ErrorMessage = "E-posta boş bırakılamaz.")]
    [EmailAddress(ErrorMessage = "Geçerli bir e-posta adresi girin.")]
    public string Email { get; set; } = string.Empty;
}
