using System.Linq.Expressions;
using Application.Common;
using Application.DTOs;
using Application.Exceptions;
using Application.Interfaces;
using AutoMapper;
using Entities.Enums;
using Entities.Models;

namespace Application.Services;

public class AdminManager(
    IRepository<User> userRepository,
    IRepository<AuditLog> auditLogRepository,
    IRepository<LoginHistory> loginHistoryRepository,
    IAuditLogService auditLog,
    IMapper mapper) : IAdminService
{
    public Task<PagedResult<UserListDto>> GetUsersAsync(PageRequestDto page)
    {
        var term = ToSearchTerm(page);

        return GetPageAsync<User, UserListDto>(userRepository, page, term == null ? null : u =>
            u.Email.Contains(term) || (u.FirstName + " " + u.LastName).ToLower().Contains(term));
    }

    public async Task SetUserActiveAsync(int adminId, int userId, bool isActive)
    {
        var user = await userRepository.GetByIdAsync(userId)
            ?? throw new NotFoundException("Kullanıcı bulunamadı.");

        if (user.UserType == UserTypes.Admin)
            throw new BusinessRuleException("Yönetici hesapları askıya alınamaz.");

        user.IsActive = isActive;

        if (!isActive)
        {
            // açık oturumu yenileyemesin; elindeki token da kısa süre sonra biter
            user.RefreshTokenHash = null;
            user.RefreshTokenExpiry = null;
        }

        await userRepository.UpdateAsync(user);
        await userRepository.SaveChangesAsync();

        await auditLog.LogAsync(adminId,
            isActive ? AuditActions.UserActivated : AuditActions.UserSuspended, nameof(User), userId, user.Email);
    }

    public Task<PagedResult<AuditLogDto>> GetAuditLogsAsync(PageRequestDto page)
    {
        var term = ToSearchTerm(page);

        return GetPageAsync<AuditLog, AuditLogDto>(auditLogRepository, page, term == null ? null : a =>
            (a.User != null && a.User.Email.Contains(term)) || a.Action.ToLower().Contains(term), "User");
    }

    public Task<PagedResult<LoginHistoryDto>> GetLoginHistoriesAsync(PageRequestDto page)
    {
        var term = ToSearchTerm(page);

        return GetPageAsync<LoginHistory, LoginHistoryDto>(loginHistoryRepository, page, term == null ? null : h =>
            h.User.Email.Contains(term) || h.IpAddress.Contains(term), "User");
    }

    private static string? ToSearchTerm(PageRequestDto page) =>
        string.IsNullOrWhiteSpace(page.SearchTerm) ? null : page.SearchTerm.Trim().ToLowerInvariant();

    private async Task<PagedResult<TDto>> GetPageAsync<TEntity, TDto>(
        IRepository<TEntity> repository,
        PageRequestDto page,
        Expression<Func<TEntity, bool>>? predicate,
        params string[] includes) where TEntity : BaseModel
    {
        var (items, totalCount) = await repository.GetPagedAsync(predicate, page.PageNumber, page.PageSize, includes);

        return new PagedResult<TDto>
        {
            Items = mapper.Map<List<TDto>>(items),
            TotalCount = totalCount,
            PageNumber = page.PageNumber,
            PageSize = page.PageSize
        };
    }
}
