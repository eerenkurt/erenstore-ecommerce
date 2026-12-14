using Entities.Models;

namespace Application.Interfaces;

public interface ITokenService
{
    int RefreshTokenDays { get; }
    (string Token, DateTime ExpiresAt) CreateAccessToken(User user);
}
