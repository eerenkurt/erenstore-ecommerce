using System.Linq.Expressions;
using Application.DTOs;
using Application.Interfaces;
using Entities.Enums;
using Entities.Models;
using Infrastructure.Context;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class ProductRepository(AppDbContext context) : GenericRepository<Product>(context), IProductRepository
{
    // Product.IsOnSale() ile aynı kuralın SQL'e çevrilebilen hâli
    private static readonly Expression<Func<Product, bool>> OnSale = p =>
        !p.IsDeleted && p.IsActive && p.Seller.Status == SellerStatus.Approved && p.Seller.User.IsActive;

    public async Task<(IEnumerable<Product> Items, int TotalCount)> GetFilteredAsync(ProductFilterDto filter)
    {
        var query = Context.Products.Where(OnSale);

        if (!string.IsNullOrWhiteSpace(filter.SearchTerm))
        {
            // % ve _ arama metninde joker sayılmasın
            var term = filter.SearchTerm.Trim().Replace(@"\", @"\\").Replace("%", @"\%").Replace("_", @"\_");
            var pattern = $"%{term}%";
            query = query.Where(p =>
                EF.Functions.ILike(p.Name, pattern) ||
                EF.Functions.ILike(p.Description, pattern) ||
                EF.Functions.ILike(p.Seller.StoreName, pattern) ||
                p.Tags.Any(t => EF.Functions.ILike(t.Name, pattern)));
        }

        if (filter.CategoryId.HasValue)
            query = query.Where(p => p.CategoryId == filter.CategoryId);

        if (filter.SellerId.HasValue)
            query = query.Where(p => p.SellerId == filter.SellerId);

        if (!string.IsNullOrWhiteSpace(filter.Tag))
            query = query.Where(p => p.Tags.Any(t => t.Name == filter.Tag));

        if (filter.MinPrice.HasValue)
            query = query.Where(p => p.Price >= filter.MinPrice);

        if (filter.MaxPrice.HasValue)
            query = query.Where(p => p.Price <= filter.MaxPrice);

        if (filter.InStock)
            query = query.Where(p => p.Stock > 0);

        var totalCount = await query.CountAsync();

        // eşit fiyat ya da isimde sıra sayfadan sayfaya değişmesin diye her zaman Id ile bitiriyoruz
        var sorted = filter.SortBy switch
        {
            "priceAsc" => query.OrderBy(p => p.Price).ThenByDescending(p => p.Id),
            "priceDesc" => query.OrderByDescending(p => p.Price).ThenByDescending(p => p.Id),
            "rating" => query.OrderByDescending(p => p.RatingAverage).ThenByDescending(p => p.RatingCount).ThenByDescending(p => p.Id),
            "nameAsc" => query.OrderBy(p => p.Name).ThenByDescending(p => p.Id),
            _ => query.OrderByDescending(p => p.Id)
        };

        var items = await WithDetails(sorted.Skip((filter.PageNumber - 1) * filter.PageSize).Take(filter.PageSize))
            .AsNoTracking()
            .ToListAsync();

        return (items, totalCount);
    }

    public async Task<Product?> GetOnSaleByIdAsync(int id)
    {
        return await WithDetails(Context.Products.Where(OnSale))
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == id);
    }

    public async Task<IEnumerable<Product>> GetBySellerIdAsync(int sellerId)
    {
        return await WithDetails(Context.Products.Where(p => p.SellerId == sellerId && !p.IsDeleted))
            .AsNoTracking()
            .OrderByDescending(p => p.Id)
            .ToListAsync();
    }

    public async Task<Product?> GetForEditAsync(int id)
    {
        return await WithDetails(Context.Products.Where(p => !p.IsDeleted))
            .FirstOrDefaultAsync(p => p.Id == id);
    }

    // görsel ve etiketler ayrı sorguyla gelir; tek sorguda satırlar görsel x etiket kadar çoğalırdı
    private static IQueryable<Product> WithDetails(IQueryable<Product> query)
    {
        return query
            .Include(p => p.Category)
            .Include(p => p.Seller)
            .Include(p => p.Images.OrderBy(i => i.DisplayOrder))
            .Include(p => p.Tags)
            .AsSplitQuery();
    }
}
