namespace Entities.Models;

public class ProductImage : BaseModel
{
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;

    public string Url { get; set; } = string.Empty;

    // 0 olan görsel ürün kartında gösterilir
    public int DisplayOrder { get; set; }
}
