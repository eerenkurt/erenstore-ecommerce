// Application/Services/OrderManager.cs
using Application.DTOs;
using Application.Interfaces;
using Entities.Enums;
using Entities.Models;
using AutoMapper;

namespace Application.Services;

public class OrderManager : IOrderService
{
    private readonly IRepository<Order> _orderRepository;
    private readonly IRepository<CartItem> _cartItemRepository;
    private readonly IRepository<Address> _addressRepository;
    private readonly IProductRepository _productRepository;
    private readonly IMapper _mapper;

    public OrderManager(IRepository<Order> orderRepository, IRepository<CartItem> cartItemRepository, IRepository<Address> addressRepository, IProductRepository productRepository, IMapper mapper)
    {
        _orderRepository = orderRepository;
        _cartItemRepository = cartItemRepository;
        _productRepository = productRepository;
        _mapper = mapper;
        _addressRepository = addressRepository;
    }

    public async Task<bool> CheckoutAsync(int customerId, CheckoutDto dto)
    {
        var cartItems = await _cartItemRepository.GetAllAsync(
            ci => ci.CustomerId == customerId,
            "Product"
        );

        if (cartItems == null || !cartItems.Any())
            throw new InvalidOperationException("Sipariş vermek için sepetinizde en az bir ürün olmalıdır.");

        // --- Adresi çözümle ---
        string recipientName, phoneNumber, city, district, addressLine;
        string? postalCode;

        if (dto.AddressId.HasValue)
        {
            var savedAddress = await _addressRepository.GetByIdAsync(dto.AddressId.Value);
            if (savedAddress == null)
                throw new KeyNotFoundException($"Id'si {dto.AddressId} olan adres bulunamadı.");

            if (savedAddress.CustomerId != customerId)
                throw new UnauthorizedAccessException("Bu adresi kullanma yetkiniz bulunmamaktadır.");

            recipientName = savedAddress.RecipientName;
            phoneNumber = savedAddress.PhoneNumber;
            city = savedAddress.City;
            district = savedAddress.District;
            addressLine = savedAddress.AddressLine;
            postalCode = savedAddress.PostalCode;
        }
        else
        {
            if (string.IsNullOrWhiteSpace(dto.RecipientName) || string.IsNullOrWhiteSpace(dto.PhoneNumber) ||
                string.IsNullOrWhiteSpace(dto.City) || string.IsNullOrWhiteSpace(dto.District) ||
                string.IsNullOrWhiteSpace(dto.AddressLine))
                throw new InvalidOperationException("Teslimat adresi bilgileri eksik.");

            recipientName = dto.RecipientName!;
            phoneNumber = dto.PhoneNumber!;
            city = dto.City!;
            district = dto.District!;
            addressLine = dto.AddressLine!;
            postalCode = dto.PostalCode;

            if (dto.SaveAddress)
            {
                var newAddress = new Address
                {
                    CustomerId = customerId,
                    Title = string.IsNullOrWhiteSpace(dto.AddressTitle) ? "Adresim" : dto.AddressTitle!,
                    RecipientName = recipientName,
                    PhoneNumber = phoneNumber,
                    City = city,
                    District = district,
                    AddressLine = addressLine,
                    PostalCode = postalCode
                };

                await _addressRepository.AddAsync(newAddress);
                await _addressRepository.SaveChangesAsync();
            }
        }

        // --- Ödemeyi simüle et ---
        if (!IsPaymentValid(dto))
            throw new InvalidOperationException("Ödeme başarısız: kart bilgileri geçersiz.");

        // --- Siparişi oluştur ---
        var order = new Order
        {
            CustomerId = customerId,
            Status = OrderStatus.New,
            PaymentStatus = PaymentStatus.Paid,
            RecipientName = recipientName,
            PhoneNumber = phoneNumber,
            City = city,
            District = district,
            AddressLine = addressLine,
            PostalCode = postalCode,
            CreatedDate = DateTime.UtcNow
        };

        decimal totalAmount = 0;

        foreach (var cartItem in cartItems)
        {
            var product = cartItem.Product;

            if (product.Stock < cartItem.Quantity)
                throw new InvalidOperationException($"'{product.Name}' ürünü için yetersiz stok! Kalan stok: {product.Stock}");

            product.Stock -= cartItem.Quantity;
            await _productRepository.UpdateAsync(product);

            var orderItem = new OrderItem
            {
                ProductId = product.Id,
                Quantity = cartItem.Quantity,
                Price = product.Price,
                CreatedDate = DateTime.UtcNow
            };

            order.OrderItems.Add(orderItem);
            totalAmount += product.Price * cartItem.Quantity;
        }

        order.TotalAmount = totalAmount;

        await _orderRepository.AddAsync(order);
        await _orderRepository.SaveChangesAsync();

        foreach (var cartItem in cartItems)
        {
            await _cartItemRepository.DeleteAsync(cartItem);
        }
        await _cartItemRepository.SaveChangesAsync();

        return true;
    }

    // gerçek bir ödeme sağlayıcısına bağlanmıyoruz, sadece biçimsel bir kontrol yapıyoruz
    private static bool IsPaymentValid(CheckoutDto dto)
    {
        var cardNumberDigits = dto.CardNumber?.Replace(" ", "") ?? string.Empty;

        return !string.IsNullOrWhiteSpace(dto.CardHolderName)
            && cardNumberDigits.Length == 16 && cardNumberDigits.All(char.IsDigit)
            && !string.IsNullOrWhiteSpace(dto.ExpiryDate)
            && !string.IsNullOrWhiteSpace(dto.Cvv) && dto.Cvv.Length == 3 && dto.Cvv.All(char.IsDigit);
    }

    // müşterinin kendi siparişlerini listelediği metot
    public async Task<IEnumerable<OrderDto>> GetOrdersByCustomerIdAsync(int customerId)
    {
        var orders = await _orderRepository.GetAllAsync(
            o => o.CustomerId == customerId,
            "OrderItems.Product"
        );

        return _mapper.Map<IEnumerable<OrderDto>>(orders);
    }

    // adminin sistemdeki tüm siparişleri listelediği metot
    public async Task<IEnumerable<OrderDto>> GetAllOrdersAsync()
    {
        var orders = await _orderRepository.GetAllAsync(
            null,
            "OrderItems.Product"
        );

        return _mapper.Map<IEnumerable<OrderDto>>(orders);
    }

    public async Task UpdateOrderStatusAsync(int orderId, UpdateOrderStatusDto updateDto)
    {
        var order = await _orderRepository.GetByIdAsync(orderId);

        if (order == null)
        {
            throw new KeyNotFoundException($"ID'si {orderId} olan sipariş bulunamadı.");
        }

        order.Status = updateDto.Status;

        await _orderRepository.UpdateAsync(order);
        await _orderRepository.SaveChangesAsync();
    }
}