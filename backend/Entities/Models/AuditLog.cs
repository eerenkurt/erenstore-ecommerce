namespace Entities.Models;

// önemli işlemlerin kaydı: kim, ne zaman, hangi kayda, ne yaptı
public class AuditLog : BaseModel
{
    public int? UserId { get; set; }
    public User? User { get; set; }

    public string Action { get; set; } = string.Empty;
    public string EntityName { get; set; } = string.Empty;
    public int EntityId { get; set; }
    public string? Details { get; set; }
}
