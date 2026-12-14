using Application.DTOs;
using Entities.Enums;

namespace Application.Interfaces;

public interface IOrderService
{
    Task<int> CheckoutAsync(int customerId, CheckoutDto dto);
    Task<IEnumerable<OrderDto>> GetOrdersByCustomerIdAsync(int customerId);

    // satıcı: sadece kendi ürünlerinin bulunduğu kalemler
    Task<IEnumerable<OrderDto>> GetSellerOrdersAsync(int userId);
    Task UpdateItemStatusAsync(int userId, int orderItemId, OrderStatus status);

    // admin: siparişin tamamı
    Task<PagedResult<OrderDto>> GetAllOrdersAsync(PageRequestDto page);
    Task UpdateOrderStatusAsync(int adminId, int orderId, OrderStatus status);
}
