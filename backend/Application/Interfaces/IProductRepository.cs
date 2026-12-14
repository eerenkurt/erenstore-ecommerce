using Application.DTOs;
using Entities.Models;

namespace Application.Interfaces;

public interface IProductRepository : IRepository<Product>
{
    // sadece satıştaki ürünler: silinmemiş, aktif, mağazası onaylı
    Task<(IEnumerable<Product> Items, int TotalCount)> GetFilteredAsync(ProductFilterDto filter);
    Task<Product?> GetOnSaleByIdAsync(int id);

    // satıcının kendi listesi ve düzenleme ekranı için
    Task<IEnumerable<Product>> GetBySellerIdAsync(int sellerId);
    Task<Product?> GetForEditAsync(int id);
}
