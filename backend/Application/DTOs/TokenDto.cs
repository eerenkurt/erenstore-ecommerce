namespace Application.DTOs;

public record TokenDto(string AccessToken, DateTime ExpiresAt, string RefreshToken);
