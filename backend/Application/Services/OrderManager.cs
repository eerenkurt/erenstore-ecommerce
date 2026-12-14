using Application.Common;
using Application.DTOs;
using Application.Exceptions;
using Application.Interfaces;
using AutoMapper;
using Entities.Enums;
using Entities.Models;

namespace Application.Services;

public class OrderManager(
    IRepository<Order> orderRepository,
    IRepository<CartItem> cartItemRepository,
    IRepository<Address> addressRepository,
    IRepository<Seller> sellerRepository,
    IAuditLogService auditLog,
    IMapper mapper) : IOrderService
{
    private static readonly string[] OrderDetails =
        ["Customer", "OrderItems.Product.Images", "OrderItems.Product.Seller"];

    // sipariş, stok, adres ve sepet değişiklikleri tek SaveChanges içinde:
    // ya hepsi birden kaydedilir ya da hiçbiri
    public async Task<int> CheckoutAsync(int customerId, CheckoutDto dto)
    {
        var cartItems = (await cartItemRepository.GetAllAsync(
            ci => ci.CustomerId == customerId, "Product.Seller.User")).ToList();

        if (cartItems.Count == 0)
            throw new BusinessRuleException("Sepetiniz boş.");

        var order = new Order
        {
            CustomerId = customerId,
            // gerçek ödeme altyapısı yok, kart biçimi geçerliyse ödenmiş sayılır
            PaymentStatus = PaymentStatus.Paid
        };

        await SetAddressAsync(order, customerId, dto);

        foreach (var cartItem in cartItems)
        {
            var product = cartItem.Product;

            if (!product.IsOnSale())
                throw new BusinessRuleException($"'{product.Name}' satıştan kaldırıldı. Lütfen sepetinizden çıkarın.");

            if (product.Stock < cartItem.Quantity)
                throw new BusinessRuleException($"'{product.Name}' için yeterli stok yok. Kalan stok: {product.Stock}");

            product.Stock -= cartItem.Quantity;

            order.OrderItems.Add(new OrderItem
            {
                ProductId = product.Id,
                Quantity = cartItem.Quantity,
                Price = product.Price
            });

            await cartItemRepository.DeleteAsync(cartItem);
        }

        order.TotalAmount = order.OrderItems.Sum(i => i.Price * i.Quantity);

        await orderRepository.AddAsync(order);
        await orderRepository.SaveChangesAsync();
        await auditLog.LogAsync(customerId, AuditActions.OrderCreated, nameof(Order), order.Id, $"{order.TotalAmount} TL");

        return order.Id;
    }

    public async Task<IEnumerable<OrderDto>> GetOrdersByCustomerIdAsync(int customerId)
    {
        var orders = await orderRepository.GetAllAsync(o => o.CustomerId == customerId, OrderDetails);
        return mapper.Map<IEnumerable<OrderDto>>(orders.OrderByDescending(o => o.Id));
    }

    public async Task<IEnumerable<OrderDto>> GetSellerOrdersAsync(int userId)
    {
        var store = await GetStoreAsync(userId);

        var orders = await orderRepository.GetAllAsync(
            o => o.OrderItems.Any(i => i.Product.SellerId == store.Id), OrderDetails);

        return orders
            .OrderByDescending(o => o.Id)
            .Select(order => ToSellerView(order, store.Id))
            .ToList();
    }

    public async Task UpdateItemStatusAsync(int userId, int orderItemId, OrderStatus status)
    {
        var store = await GetStoreAsync(userId);

        var order = await orderRepository.FirstOrDefaultAsync(
                o => o.OrderItems.Any(i => i.Id == orderItemId), "OrderItems.Product")
            ?? throw new NotFoundException("Sipariş kalemi bulunamadı.");

        var item = order.OrderItems.First(i => i.Id == orderItemId);

        if (item.Product.SellerId != store.Id)
            throw new ForbiddenException("Bu sipariş kalemi sizin mağazanıza ait değil.");

        ChangeStatus(item, status);
        await SaveStatusAsync(userId, order, $"Kalem #{item.Id}: {status}");
    }

    public async Task<PagedResult<OrderDto>> GetAllOrdersAsync(PageRequestDto page)
    {
        var (orders, totalCount) = await orderRepository.GetPagedAsync(
            null, page.PageNumber, page.PageSize, OrderDetails);

        return new PagedResult<OrderDto>
        {
            Items = mapper.Map<List<OrderDto>>(orders),
            TotalCount = totalCount,
            PageNumber = page.PageNumber,
            PageSize = page.PageSize
        };
    }

    public async Task UpdateOrderStatusAsync(int adminId, int orderId, OrderStatus status)
    {
        var order = await orderRepository.GetByIdAsync(orderId, "OrderItems.Product")
            ?? throw new NotFoundException("Sipariş bulunamadı.");

        // zaten ilerlemiş, teslim edilmiş ya da iptal edilmiş kalemlere dokunulmaz
        var items = order.OrderItems.Where(i => CanChangeStatus(i.Status, status)).ToList();

        if (items.Count == 0)
            throw new BusinessRuleException("Sipariş bu duruma geçirilemez.");

        foreach (var item in items)
            ChangeStatus(item, status);

        await SaveStatusAsync(adminId, order, $"Tümü: {status}");
    }

    private static void ChangeStatus(OrderItem item, OrderStatus status)
    {
        if (!CanChangeStatus(item.Status, status))
            throw new BusinessRuleException("Sipariş kalemi bu duruma geçirilemez.");

        // iptal edilen ürün yeniden satılabilsin
        if (status == OrderStatus.Cancelled)
            item.Product.Stock += item.Quantity;

        item.Status = status;
    }

    // durum sadece ileri gider; teslim edilen ya da iptal edilen kalem artık değişmez
    private static bool CanChangeStatus(OrderStatus current, OrderStatus next) =>
        current is not (OrderStatus.Delivered or OrderStatus.Cancelled) && next > current;

    private async Task SaveStatusAsync(int userId, Order order, string details)
    {
        order.RefreshStatus();
        await orderRepository.UpdateAsync(order);
        await orderRepository.SaveChangesAsync();
        await auditLog.LogAsync(userId, AuditActions.OrderStatusChanged, nameof(Order), order.Id, details);
    }

    private async Task<Seller> GetStoreAsync(int userId)
    {
        return await sellerRepository.FirstOrDefaultAsync(s => s.UserId == userId)
            ?? throw new ForbiddenException("Bu işlem için bir mağazanız olmalı.");
    }

    // aynı siparişteki başka mağazaların ürünleri ve tutarları satıcıya gösterilmez
    private OrderDto ToSellerView(Order order, int sellerId)
    {
        var dto = mapper.Map<OrderDto>(order);
        var ownItemIds = order.OrderItems.Where(i => i.Product.SellerId == sellerId).Select(i => i.Id).ToHashSet();

        dto.OrderItems = dto.OrderItems.Where(i => ownItemIds.Contains(i.Id)).ToList();
        dto.TotalAmount = dto.OrderItems.Sum(i => i.Price * i.Quantity);
        return dto;
    }

    private async Task SetAddressAsync(Order order, int customerId, CheckoutDto dto)
    {
        var address = dto.AddressId.HasValue
            ? await addressRepository.FirstOrDefaultAsync(a => a.Id == dto.AddressId && a.CustomerId == customerId)
                ?? throw new NotFoundException("Seçilen adres bulunamadı.")
            : new Address
            {
                CustomerId = customerId,
                Title = string.IsNullOrWhiteSpace(dto.AddressTitle) ? "Adresim" : dto.AddressTitle,
                RecipientName = dto.RecipientName!,
                PhoneNumber = dto.PhoneNumber!,
                City = dto.City!,
                District = dto.District!,
                AddressLine = dto.AddressLine!,
                PostalCode = dto.PostalCode
            };

        if (dto.AddressId == null && dto.SaveAddress)
            await addressRepository.AddAsync(address);

        order.RecipientName = address.RecipientName;
        order.PhoneNumber = address.PhoneNumber;
        order.City = address.City;
        order.District = address.District;
        order.AddressLine = address.AddressLine;
        order.PostalCode = address.PostalCode;
    }
}
