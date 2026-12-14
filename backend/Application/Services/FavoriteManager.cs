using Application.DTOs;
using Application.Exceptions;
using Application.Interfaces;
using AutoMapper;
using Entities.Models;

namespace Application.Services;

public class FavoriteManager(
    IRepository<Favorite> favoriteRepository,
    IProductRepository productRepository,
    IMapper mapper) : IFavoriteService
{
    public async Task<IEnumerable<ProductDto>> GetFavoritesAsync(int userId)
    {
        var favorites = await favoriteRepository.GetAllAsync(
            f => f.UserId == userId,
            "Product.Category", "Product.Seller.User", "Product.Images", "Product.Tags");

        // satıştan kalkan ürün favorilerde durur ama listelenmez; geri gelirse yeniden görünür
        return favorites
            .Where(f => f.Product.IsOnSale())
            .OrderByDescending(f => f.Id)
            .Select(f => mapper.Map<ProductDto>(f.Product))
            .ToList();
    }

    public async Task<IEnumerable<int>> GetFavoriteProductIdsAsync(int userId)
    {
        var favorites = await favoriteRepository.GetAllAsync(f => f.UserId == userId);
        return favorites.Select(f => f.ProductId);
    }

    public async Task AddAsync(int userId, int productId)
    {
        if (await favoriteRepository.AnyAsync(f => f.UserId == userId && f.ProductId == productId))
            return;

        if (await productRepository.GetOnSaleByIdAsync(productId) == null)
            throw new NotFoundException("Ürün bulunamadı veya satıştan kaldırıldı.");

        await favoriteRepository.AddAsync(new Favorite { UserId = userId, ProductId = productId });
        await favoriteRepository.SaveChangesAsync();
    }

    public async Task RemoveAsync(int userId, int productId)
    {
        var favorite = await favoriteRepository.FirstOrDefaultAsync(
            f => f.UserId == userId && f.ProductId == productId);

        if (favorite == null) return;

        await favoriteRepository.DeleteAsync(favorite);
        await favoriteRepository.SaveChangesAsync();
    }
}
