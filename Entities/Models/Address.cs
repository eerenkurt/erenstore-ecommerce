namespace Entities.Models;

public class Address : BaseModel
{
    public int CustomerId { get; set; }
    public User Customer { get; set; } = null!;

    public string Title { get; set; } = string.Empty; // "Ev", "İş" gibi
    public string RecipientName { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string District { get; set; } = string.Empty;
    public string AddressLine { get; set; } = string.Empty;
    public string? PostalCode { get; set; }
}