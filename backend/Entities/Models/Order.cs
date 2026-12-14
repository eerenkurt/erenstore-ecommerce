using Entities.Enums;

namespace Entities.Models;

public class Order : BaseModel
{
    public int CustomerId { get; set; }
    public User Customer { get; set; } = null!;
    public decimal TotalAmount { get; set; }

    // adres siparişe kopyalanır; müşteri adresini sonra silse de sipariş değişmez
    public string RecipientName { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string District { get; set; } = string.Empty;
    public string AddressLine { get; set; } = string.Empty;
    public string? PostalCode { get; set; }

    public PaymentStatus PaymentStatus { get; set; } = PaymentStatus.Pending;
    public OrderStatus Status { get; set; } = OrderStatus.New;
    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();

    // siparişte birden çok satıcı olabilir: genel durum, en geride kalan kalemin durumudur
    public void RefreshStatus()
    {
        var activeItems = OrderItems.Where(i => i.Status != OrderStatus.Cancelled).ToList();
        Status = activeItems.Count == 0 ? OrderStatus.Cancelled : activeItems.Min(i => i.Status);
    }
}
