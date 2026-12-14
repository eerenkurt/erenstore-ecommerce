using Application.DTOs;

namespace Application.Interfaces;

public interface ICartService
{
    Task<CartDto> GetCartAsync(int customerId);
    Task AddToCartAsync(int customerId, AddToCartDto dto);
    Task UpdateCartItemAsync(int customerId, int cartItemId, UpdateCartItemDto dto);
    Task RemoveCartItemAsync(int customerId, int cartItemId);
    Task ClearCartAsync(int customerId);
}
