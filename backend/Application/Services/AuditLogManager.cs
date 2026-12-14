using Application.Interfaces;
using Entities.Models;

namespace Application.Services;

public class AuditLogManager(IRepository<AuditLog> auditLogRepository) : IAuditLogService
{
    public async Task LogAsync(int? userId, string action, string entityName, int entityId, string? details = null)
    {
        await auditLogRepository.AddAsync(new AuditLog
        {
            UserId = userId,
            Action = action,
            EntityName = entityName,
            EntityId = entityId,
            Details = details
        });
        await auditLogRepository.SaveChangesAsync();
    }
}
