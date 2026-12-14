using Application.DTOs;

namespace Application.Interfaces;

public interface IFavoriteService
{
    Task<IEnumerable<ProductDto>> GetFavoritesAsync(int userId);
    Task<IEnumerable<int>> GetFavoriteProductIdsAsync(int userId);
    Task AddAsync(int userId, int productId);
    Task RemoveAsync(int userId, int productId);
}
