using Application.DTOs;
using Application.Exceptions;
using Application.Interfaces;
using AutoMapper;
using Entities.Models;

namespace Application.Services;

public class CartManager(
    IRepository<CartItem> cartItemRepository,
    IRepository<Product> productRepository,
    IMapper mapper) : ICartService
{
    public async Task<CartDto> GetCartAsync(int customerId)
    {
        var items = await cartItemRepository.GetAllAsync(
            ci => ci.CustomerId == customerId, "Product.Seller.User", "Product.Images");

        var itemDtos = mapper.Map<List<CartItemDto>>(items.OrderBy(ci => ci.Id));

        return new CartDto
        {
            Items = itemDtos,
            TotalAmount = itemDtos.Sum(i => i.LineTotal)
        };
    }

    public async Task AddToCartAsync(int customerId, AddToCartDto dto)
    {
        var product = await productRepository.GetByIdAsync(dto.ProductId, "Seller.User");

        if (product == null || !product.IsOnSale())
            throw new NotFoundException("Ürün bulunamadı veya satıştan kaldırıldı.");

        if (product.Seller.UserId == customerId)
            throw new BusinessRuleException("Kendi mağazanızın ürününü satın alamazsınız.");

        var cartItem = await cartItemRepository.FirstOrDefaultAsync(
            ci => ci.CustomerId == customerId && ci.ProductId == dto.ProductId);

        var quantity = (cartItem?.Quantity ?? 0) + dto.Quantity;
        EnsureStock(product, quantity);

        // ürün sepette varsa yeni satır açılmaz, adedi artar
        if (cartItem != null)
        {
            cartItem.Quantity = quantity;
            await cartItemRepository.UpdateAsync(cartItem);
        }
        else
        {
            await cartItemRepository.AddAsync(new CartItem
            {
                CustomerId = customerId,
                ProductId = dto.ProductId,
                Quantity = quantity
            });
        }

        await cartItemRepository.SaveChangesAsync();
    }

    public async Task UpdateCartItemAsync(int customerId, int cartItemId, UpdateCartItemDto dto)
    {
        var cartItem = await GetOwnItemAsync(customerId, cartItemId);
        EnsureStock(cartItem.Product, dto.Quantity);

        cartItem.Quantity = dto.Quantity;

        await cartItemRepository.UpdateAsync(cartItem);
        await cartItemRepository.SaveChangesAsync();
    }

    public async Task RemoveCartItemAsync(int customerId, int cartItemId)
    {
        await cartItemRepository.DeleteAsync(await GetOwnItemAsync(customerId, cartItemId));
        await cartItemRepository.SaveChangesAsync();
    }

    public async Task ClearCartAsync(int customerId)
    {
        foreach (var item in await cartItemRepository.GetAllAsync(ci => ci.CustomerId == customerId))
            await cartItemRepository.DeleteAsync(item);

        await cartItemRepository.SaveChangesAsync();
    }

    private async Task<CartItem> GetOwnItemAsync(int customerId, int cartItemId)
    {
        return await cartItemRepository.FirstOrDefaultAsync(
                ci => ci.Id == cartItemId && ci.CustomerId == customerId, "Product")
            ?? throw new NotFoundException("Sepet satırı bulunamadı.");
    }

    private static void EnsureStock(Product product, int quantity)
    {
        if (product.Stock < quantity)
            throw new BusinessRuleException($"'{product.Name}' için yeterli stok yok. Kalan stok: {product.Stock}");
    }
}
