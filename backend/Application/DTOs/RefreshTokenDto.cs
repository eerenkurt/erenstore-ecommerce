using System.ComponentModel.DataAnnotations;

namespace Application.DTOs;

public class RefreshTokenDto
{
    [Required(ErrorMessage = "Oturum bilgisi eksik.")]
    public string RefreshToken { get; set; } = string.Empty;
}
