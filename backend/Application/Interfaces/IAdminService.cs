using Application.DTOs;

namespace Application.Interfaces;

public interface IAdminService
{
    Task<PagedResult<UserListDto>> GetUsersAsync(PageRequestDto page);
    Task SetUserActiveAsync(int adminId, int userId, bool isActive);
    Task<PagedResult<AuditLogDto>> GetAuditLogsAsync(PageRequestDto page);
    Task<PagedResult<LoginHistoryDto>> GetLoginHistoriesAsync(PageRequestDto page);
}
