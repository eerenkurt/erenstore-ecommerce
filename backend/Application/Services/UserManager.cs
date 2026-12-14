using Application.Common;
using Application.DTOs;
using Application.Exceptions;
using Application.Interfaces;
using AutoMapper;
using Entities.Models;

namespace Application.Services;

public class UserManager(
    IRepository<User> userRepository,
    IAuditLogService auditLog,
    IMapper mapper) : IUserService
{
    public async Task<UserProfileDto> GetProfileAsync(int userId)
    {
        return mapper.Map<UserProfileDto>(await GetUserAsync(userId));
    }

    public async Task<UserProfileDto> UpdateProfileAsync(int userId, UpdateProfileDto dto)
    {
        var user = await GetUserAsync(userId);

        user.FirstName = dto.FirstName.Trim();
        user.LastName = dto.LastName.Trim();
        user.PhoneNumber = dto.PhoneNumber;

        await userRepository.UpdateAsync(user);
        await userRepository.SaveChangesAsync();

        return mapper.Map<UserProfileDto>(user);
    }

    public async Task ChangePasswordAsync(int userId, ChangePasswordDto dto)
    {
        var user = await GetUserAsync(userId);

        if (!BCrypt.Net.BCrypt.Verify(dto.CurrentPassword, user.PasswordHash))
            throw new BusinessRuleException("Mevcut şifreniz hatalı.");

        if (dto.CurrentPassword == dto.NewPassword)
            throw new BusinessRuleException("Yeni şifre eskisiyle aynı olamaz.");

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);

        // diğer cihazlardaki oturumlar yenilenemez, yeniden giriş gerekir
        user.RefreshTokenHash = null;
        user.RefreshTokenExpiry = null;

        await userRepository.UpdateAsync(user);
        await userRepository.SaveChangesAsync();
        await auditLog.LogAsync(userId, AuditActions.PasswordChanged, nameof(User), userId);
    }

    private async Task<User> GetUserAsync(int userId)
    {
        return await userRepository.GetByIdAsync(userId)
            ?? throw new NotFoundException("Kullanıcı bulunamadı.");
    }
}
