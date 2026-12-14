using Application.DTOs;

namespace Application.Interfaces;

public interface IAuthService
{
    Task RegisterAsync(RegisterDto dto);
    Task<TokenDto> LoginAsync(LoginDto dto, string ipAddress, string? userAgent);
    Task<TokenDto> RefreshAsync(string refreshToken);
    Task LogoutAsync(int userId);

    Task<TokenDto> VerifyEmailAsync(VerifyEmailDto dto);
    Task ResendVerificationAsync(string email);

    Task ForgotPasswordAsync(string email);
    Task ResetPasswordAsync(ResetPasswordDto dto);
}
