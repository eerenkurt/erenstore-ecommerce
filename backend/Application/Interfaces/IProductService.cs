using Application.DTOs;

namespace Application.Interfaces;

public interface IProductService
{
    Task<PagedResult<ProductDto>> GetProductsAsync(ProductFilterDto filter);
    Task<ProductDto> GetProductByIdAsync(int id);
    Task<IEnumerable<string>> GetTagsAsync();

    Task<IEnumerable<ProductDto>> GetMyProductsAsync(int userId);
    Task<ProductDto> CreateProductAsync(int userId, CreateProductDto dto);
    Task<ProductDto> UpdateProductAsync(int userId, UpdateProductDto dto);
    Task DeleteProductAsync(int userId, int id);
}
