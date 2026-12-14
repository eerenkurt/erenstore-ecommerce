namespace Application.DTOs;

public class LoginHistoryDto
{
    public int Id { get; set; }
    public string UserEmail { get; set; } = string.Empty;
    public string IpAddress { get; set; } = string.Empty;
    public string? UserAgent { get; set; }
    public bool IsSuccessful { get; set; }
    public string? FailureReason { get; set; }
    public DateTime CreatedDate { get; set; }
}
