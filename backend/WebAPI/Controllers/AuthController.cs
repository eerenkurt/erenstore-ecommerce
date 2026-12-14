using Application.DTOs;
using Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using WebAPI.Extensions;

namespace WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(IAuthService authService) : ControllerBase
{
    [HttpPost("register")]
    [EnableRateLimiting(RateLimiting.AuthPolicy)]
    public async Task<IActionResult> Register([FromBody] RegisterDto dto)
    {
        await authService.RegisterAsync(dto);
        return Ok(new { message = "Kaydınız alındı. E-postanıza gelen doğrulama kodunu girin." });
    }

    [HttpPost("login")]
    [EnableRateLimiting(RateLimiting.AuthPolicy)]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "-";
        return Ok(await authService.LoginAsync(dto, ipAddress, Request.Headers.UserAgent));
    }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh([FromBody] RefreshTokenDto dto)
    {
        return Ok(await authService.RefreshAsync(dto.RefreshToken));
    }

    [Authorize]
    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        await authService.LogoutAsync(User.GetUserId());
        return NoContent();
    }

    [HttpPost("verify-email")]
    [EnableRateLimiting(RateLimiting.AuthPolicy)]
    public async Task<IActionResult> VerifyEmail([FromBody] VerifyEmailDto dto)
    {
        return Ok(await authService.VerifyEmailAsync(dto));
    }

    [HttpPost("resend-verification")]
    [EnableRateLimiting(RateLimiting.AuthPolicy)]
    public async Task<IActionResult> ResendVerification([FromBody] EmailRequestDto dto)
    {
        await authService.ResendVerificationAsync(dto.Email);
        return Ok(new { message = "Adres kayıtlıysa yeni doğrulama kodu gönderildi." });
    }

    [HttpPost("forgot-password")]
    [EnableRateLimiting(RateLimiting.AuthPolicy)]
    public async Task<IActionResult> ForgotPassword([FromBody] EmailRequestDto dto)
    {
        await authService.ForgotPasswordAsync(dto.Email);
        return Ok(new { message = "Adres kayıtlıysa şifre yenileme bağlantısı gönderildi." });
    }

    [HttpPost("reset-password")]
    [EnableRateLimiting(RateLimiting.AuthPolicy)]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordDto dto)
    {
        await authService.ResetPasswordAsync(dto);
        return Ok(new { message = "Şifreniz yenilendi. Yeni şifrenizle giriş yapabilirsiniz." });
    }
}
