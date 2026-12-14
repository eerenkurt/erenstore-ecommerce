using Entities.Enums;

namespace Application.DTOs;

public class UserProfileDto
{
    public int Id { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? PhoneNumber { get; set; }
    public UserTypes UserType { get; set; }
    public DateTime CreatedDate { get; set; }
}
