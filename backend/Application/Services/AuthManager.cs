using Application.Common;
using Application.DTOs;
using Application.Exceptions;
using Application.Interfaces;
using Entities.Enums;
using Entities.Models;
using Microsoft.Extensions.Configuration;

namespace Application.Services;

public class AuthManager(
    IRepository<User> userRepository,
    IRepository<LoginHistory> loginHistoryRepository,
    ITokenService tokenService,
    IEmailService emailService,
    IAuditLogService auditLog,
    IConfiguration configuration) : IAuthService
{
    private static readonly TimeSpan VerificationLifetime = TimeSpan.FromMinutes(15);
    private static readonly TimeSpan PasswordResetLifetime = TimeSpan.FromHours(1);

    public async Task RegisterAsync(RegisterDto dto)
    {
        var email = NormalizeEmail(dto.Email);

        if (await userRepository.AnyAsync(u => u.Email == email))
            throw new BusinessRuleException("Bu e-posta adresi zaten kayıtlı.");

        var user = new User
        {
            FirstName = dto.FirstName.Trim(),
            LastName = dto.LastName.Trim(),
            Email = email,
            PhoneNumber = dto.PhoneNumber,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            UserType = UserTypes.Customer
        };

        await userRepository.AddAsync(user);
        await SendVerificationCodeAsync(user);
        await auditLog.LogAsync(user.Id, AuditActions.UserRegistered, nameof(User), user.Id);
    }

    public async Task<TokenDto> LoginAsync(LoginDto dto, string ipAddress, string? userAgent)
    {
        var user = await FindByEmailAsync(dto.Email);

        if (user == null)
            throw new UnauthorizedAccessException("E-posta veya şifre hatalı.");

        // hesabın durumu ancak şifre doğruysa söylenir, yoksa başkası hesabı yoklayabilir
        if (!BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
        {
            await RecordLoginAsync(user, ipAddress, userAgent, "Hatalı şifre");
            throw new UnauthorizedAccessException("E-posta veya şifre hatalı.");
        }

        if (!user.IsActive)
        {
            await RecordLoginAsync(user, ipAddress, userAgent, "Hesap askıda");
            throw new ForbiddenException("Hesabınız askıya alınmış. Lütfen bizimle iletişime geçin.");
        }

        if (!user.IsEmailConfirmed)
        {
            await RecordLoginAsync(user, ipAddress, userAgent, "E-posta doğrulanmamış");
            throw new EmailNotConfirmedException("Giriş yapmadan önce e-posta adresinizi doğrulayın.");
        }

        await RecordLoginAsync(user, ipAddress, userAgent);
        return await StartSessionAsync(user);
    }

    public async Task<TokenDto> RefreshAsync(string refreshToken)
    {
        var hash = SecureToken.Hash(refreshToken);
        var user = await userRepository.FirstOrDefaultAsync(u => u.RefreshTokenHash == hash);

        if (user == null || !user.IsActive || user.RefreshTokenExpiry < DateTime.UtcNow)
            throw new UnauthorizedAccessException("Oturumunuzun süresi doldu. Lütfen tekrar giriş yapın.");

        return await StartSessionAsync(user);
    }

    public async Task LogoutAsync(int userId)
    {
        var user = await userRepository.GetByIdAsync(userId);
        if (user == null) return;

        user.RefreshTokenHash = null;
        user.RefreshTokenExpiry = null;

        await userRepository.UpdateAsync(user);
        await userRepository.SaveChangesAsync();
    }

    public async Task<TokenDto> VerifyEmailAsync(VerifyEmailDto dto)
    {
        var user = await FindByEmailAsync(dto.Email);

        if (user == null
            || user.EmailVerificationExpiry < DateTime.UtcNow
            || !SecureToken.Matches(dto.Code, user.EmailVerificationCodeHash))
            throw new BusinessRuleException("Doğrulama kodu hatalı veya süresi dolmuş.");

        if (!user.IsActive)
            throw new ForbiddenException("Hesabınız askıya alınmış. Lütfen bizimle iletişime geçin.");

        user.IsEmailConfirmed = true;
        user.EmailVerificationCodeHash = null;
        user.EmailVerificationExpiry = null;

        return await StartSessionAsync(user);
    }

    public async Task ResendVerificationAsync(string email)
    {
        var user = await FindByEmailAsync(email);

        // adresin kayıtlı olup olmadığını belli etmemek için sessizce çıkıyoruz
        if (user == null || user.IsEmailConfirmed) return;

        await SendVerificationCodeAsync(user);
    }

    public async Task ForgotPasswordAsync(string email)
    {
        var user = await FindByEmailAsync(email);
        if (user == null) return;

        var token = SecureToken.Create();
        user.PasswordResetTokenHash = SecureToken.Hash(token);
        user.PasswordResetExpiry = DateTime.UtcNow.Add(PasswordResetLifetime);

        await userRepository.UpdateAsync(user);
        await userRepository.SaveChangesAsync();

        var link = $"{configuration["AppSettings:ClientUrl"]}/sifre-yenile?email={Uri.EscapeDataString(user.Email)}&token={token}";
        await emailService.SendAsync(user.Email, "ErenStore şifre yenileme", EmailTemplates.PasswordReset(user.FirstName, link));
    }

    public async Task ResetPasswordAsync(ResetPasswordDto dto)
    {
        var user = await FindByEmailAsync(dto.Email);

        if (user == null
            || user.PasswordResetExpiry < DateTime.UtcNow
            || !SecureToken.Matches(dto.Token, user.PasswordResetTokenHash))
            throw new BusinessRuleException("Şifre yenileme bağlantısı geçersiz veya süresi dolmuş.");

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
        user.PasswordResetTokenHash = null;
        user.PasswordResetExpiry = null;

        // bağlantı bu adrese gittiği için e-posta da doğrulanmış sayılır
        user.IsEmailConfirmed = true;

        // şifre değişince açık oturumlar yenilenemez
        user.RefreshTokenHash = null;
        user.RefreshTokenExpiry = null;

        await userRepository.UpdateAsync(user);
        await userRepository.SaveChangesAsync();
        await auditLog.LogAsync(user.Id, AuditActions.PasswordReset, nameof(User), user.Id);
    }

    private async Task<User?> FindByEmailAsync(string email)
    {
        var normalized = NormalizeEmail(email);
        return await userRepository.FirstOrDefaultAsync(u => u.Email == normalized);
    }

    private static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();

    // her yenilemede refresh token da değişir, eskisi geçersiz kalır
    private async Task<TokenDto> StartSessionAsync(User user)
    {
        var (accessToken, expiresAt) = tokenService.CreateAccessToken(user);
        var refreshToken = SecureToken.Create();

        user.RefreshTokenHash = SecureToken.Hash(refreshToken);
        user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(tokenService.RefreshTokenDays);

        await userRepository.UpdateAsync(user);
        await userRepository.SaveChangesAsync();

        return new TokenDto(accessToken, expiresAt, refreshToken);
    }

    private async Task SendVerificationCodeAsync(User user)
    {
        var code = SecureToken.CreateCode();
        user.EmailVerificationCodeHash = SecureToken.Hash(code);
        user.EmailVerificationExpiry = DateTime.UtcNow.Add(VerificationLifetime);

        await userRepository.UpdateAsync(user);
        await userRepository.SaveChangesAsync();

        await emailService.SendAsync(user.Email, "ErenStore doğrulama kodu", EmailTemplates.Verification(user.FirstName, code));
    }

    private async Task RecordLoginAsync(User user, string ipAddress, string? userAgent, string? failureReason = null)
    {
        await loginHistoryRepository.AddAsync(new LoginHistory
        {
            UserId = user.Id,
            IpAddress = ipAddress,
            UserAgent = userAgent,
            IsSuccessful = failureReason == null,
            FailureReason = failureReason
        });
        await loginHistoryRepository.SaveChangesAsync();
    }
}
