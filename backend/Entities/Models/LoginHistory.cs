namespace Entities.Models;

public class LoginHistory : BaseModel
{
    public int UserId { get; set; }
    public User User { get; set; } = null!;

    public string IpAddress { get; set; } = string.Empty;
    public string? UserAgent { get; set; }
    public bool IsSuccessful { get; set; }
    public string? FailureReason { get; set; }
}
