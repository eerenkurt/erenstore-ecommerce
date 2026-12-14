using Entities.Enums;

namespace Entities.Models;

public class OrderItem : BaseModel
{
    public int OrderId { get; set; }
    public Order Order { get; set; } = null!;

    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;

    public int Quantity { get; set; }

    // satın alma anındaki fiyat; ürünün fiyatı sonra değişse de sipariş etkilenmez
    public decimal Price { get; set; }

    public OrderStatus Status { get; set; } = OrderStatus.New;
}
