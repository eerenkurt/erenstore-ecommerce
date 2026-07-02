using Entities.Models;

namespace Application.Interfaces;

public interface IProductRepository : IRepository<Product>
{
    Task<IEnumerable<Product>> GetBySellerIdAsync(int sellerId);
    Task<(IEnumerable<Product> Items, int TotalCount)> GetFilteredAsync(
        string? searchTerm, int? categoryId, decimal? minPrice, decimal? maxPrice,
        string? sortBy, int pageNumber, int pageSize);
}
