namespace Application.DTOs;

// herkese açık mağaza sayfası; kişisel bilgi içermez
public class StoreDto
{
    public int Id { get; set; }
    public string StoreName { get; set; } = string.Empty;
    public string? SupportLine { get; set; }
    public DateTime CreatedDate { get; set; }
}
