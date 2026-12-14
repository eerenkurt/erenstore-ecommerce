namespace Entities.Models;

public class Comment : BaseModel
{
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;

    public int UserId { get; set; }
    public User User { get; set; } = null!;

    // 1-5 arası yıldız
    public int Rating { get; set; }
    public string Text { get; set; } = string.Empty;
}
