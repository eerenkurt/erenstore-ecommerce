using Entities.Enums;

namespace Entities.Models;

public class User : BaseModel
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string? PhoneNumber { get; set; }

    public UserTypes UserType { get; set; }
    public bool IsActive { get; set; } = true;

    // sadece satıcılık başvurusu yapmış kullanıcılarda dolu
    public Seller? Seller { get; set; }

    // aşağıdaki kod ve token'ların kendisi değil, hash'i saklanır
    public bool IsEmailConfirmed { get; set; }
    public string? EmailVerificationCodeHash { get; set; }
    public DateTime? EmailVerificationExpiry { get; set; }

    public string? PasswordResetTokenHash { get; set; }
    public DateTime? PasswordResetExpiry { get; set; }

    public string? RefreshTokenHash { get; set; }
    public DateTime? RefreshTokenExpiry { get; set; }
}
