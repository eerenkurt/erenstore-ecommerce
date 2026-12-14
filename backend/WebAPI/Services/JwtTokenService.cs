using System.Security.Claims;
using System.Text;
using Application.Interfaces;
using Entities.Models;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace WebAPI.Services;

public class JwtTokenService(IConfiguration configuration) : ITokenService
{
    private readonly IConfigurationSection _settings = configuration.GetSection("JwtSettings");

    public int RefreshTokenDays => _settings.GetValue("RefreshTokenDays", 7);

    public (string Token, DateTime ExpiresAt) CreateAccessToken(User user)
    {
        var expiresAt = DateTime.UtcNow.AddMinutes(_settings.GetValue("ExpirationMinutes", 60));
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_settings["SecretKey"]!));

        var descriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(
            [
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.GivenName, user.FirstName),
                new Claim(ClaimTypes.Surname, user.LastName),
                new Claim(ClaimTypes.Role, user.UserType.ToString())
            ]),
            Expires = expiresAt,
            Issuer = _settings["Issuer"],
            Audience = _settings["Audience"],
            SigningCredentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256)
        };

        return (new JsonWebTokenHandler().CreateToken(descriptor), expiresAt);
    }
}
