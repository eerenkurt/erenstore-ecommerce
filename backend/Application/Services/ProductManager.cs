using System.Globalization;
using Application.Common;
using Application.DTOs;
using Application.Exceptions;
using Application.Interfaces;
using AutoMapper;
using Entities.Enums;
using Entities.Models;
using Microsoft.Extensions.Caching.Memory;

namespace Application.Services;

public class ProductManager(
    IProductRepository productRepository,
    IRepository<Seller> sellerRepository,
    IRepository<Category> categoryRepository,
    IRepository<Tag> tagRepository,
    IRepository<CartItem> cartItemRepository,
    IAuditLogService auditLog,
    IMemoryCache cache,
    IMapper mapper) : IProductService
{
    private static readonly CultureInfo Turkish = CultureInfo.GetCultureInfo("tr-TR");

    public async Task<PagedResult<ProductDto>> GetProductsAsync(ProductFilterDto filter)
    {
        var (items, totalCount) = await productRepository.GetFilteredAsync(filter);

        return new PagedResult<ProductDto>
        {
            Items = mapper.Map<List<ProductDto>>(items),
            TotalCount = totalCount,
            PageNumber = filter.PageNumber,
            PageSize = filter.PageSize
        };
    }

    public async Task<ProductDto> GetProductByIdAsync(int id)
    {
        var product = await productRepository.GetOnSaleByIdAsync(id)
            ?? throw new NotFoundException("Ürün bulunamadı veya satıştan kaldırıldı.");

        return mapper.Map<ProductDto>(product);
    }

    public async Task<IEnumerable<string>> GetTagsAsync()
    {
        return await cache.GetOrCreateAsync(CacheKeys.Tags, async entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = CacheKeys.Lifetime;
            var tags = await tagRepository.GetAllAsync(t => t.Products.Any(p => !p.IsDeleted));
            return tags.Select(t => t.Name).Order(StringComparer.Create(Turkish, ignoreCase: true)).ToList();
        }) ?? [];
    }

    public async Task<IEnumerable<ProductDto>> GetMyProductsAsync(int userId)
    {
        var store = await GetStoreAsync(userId);
        return mapper.Map<IEnumerable<ProductDto>>(await productRepository.GetBySellerIdAsync(store.Id));
    }

    public async Task<ProductDto> CreateProductAsync(int userId, CreateProductDto dto)
    {
        var store = await GetApprovedStoreAsync(userId);

        var product = new Product { Seller = store };
        await ApplyAsync(product, dto);

        await productRepository.AddAsync(product);
        await productRepository.SaveChangesAsync();
        cache.Remove(CacheKeys.Tags);
        await auditLog.LogAsync(userId, AuditActions.ProductCreated, nameof(Product), product.Id, product.Name);

        return mapper.Map<ProductDto>(product);
    }

    public async Task<ProductDto> UpdateProductAsync(int userId, UpdateProductDto dto)
    {
        var store = await GetApprovedStoreAsync(userId);
        var product = await GetOwnProductAsync(store, dto.Id);

        await ApplyAsync(product, dto);

        await productRepository.UpdateAsync(product);
        await productRepository.SaveChangesAsync();
        cache.Remove(CacheKeys.Tags);
        await auditLog.LogAsync(userId, AuditActions.ProductUpdated, nameof(Product), product.Id, product.Name);

        return mapper.Map<ProductDto>(product);
    }

    public async Task DeleteProductAsync(int userId, int id)
    {
        var store = await GetStoreAsync(userId);
        var product = await GetOwnProductAsync(store, id);

        await productRepository.DeleteAsync(product);

        // silinen ürün kimsenin sepetinde kalmasın
        foreach (var cartItem in await cartItemRepository.GetAllAsync(ci => ci.ProductId == id))
            await cartItemRepository.DeleteAsync(cartItem);

        await productRepository.SaveChangesAsync();
        cache.Remove(CacheKeys.Tags);
        await auditLog.LogAsync(userId, AuditActions.ProductDeleted, nameof(Product), id, product.Name);
    }

    // formdan gelen alanları ürüne yazar; ekleme ve güncelleme aynı yolu kullanır
    private async Task ApplyAsync(Product product, CreateProductDto dto)
    {
        product.Category = await categoryRepository.GetByIdAsync(dto.CategoryId)
            ?? throw new NotFoundException("Seçilen kategori bulunamadı.");

        product.Name = dto.Name.Trim();
        product.Description = dto.Description?.Trim() ?? string.Empty;
        product.Price = dto.Price;
        product.Stock = dto.Stock;

        product.Images.Clear();
        foreach (var (url, index) in dto.ImageUrls.Select((url, index) => (url, index)))
            product.Images.Add(new ProductImage { Url = url, DisplayOrder = index });

        product.Tags.Clear();
        foreach (var tag in await GetOrCreateTagsAsync(dto.Tags))
            product.Tags.Add(tag);
    }

    private async Task<List<Tag>> GetOrCreateTagsAsync(IEnumerable<string> names)
    {
        var normalized = names
            .Select(name => name.Trim().ToLower(Turkish))
            .Where(name => name.Length > 0)
            .Distinct()
            .ToList();

        var existing = (await tagRepository.GetAllAsync(t => normalized.Contains(t.Name))).ToList();

        var created = normalized
            .Except(existing.Select(t => t.Name))
            .Select(name => new Tag { Name = name });

        return [.. existing, .. created];
    }

    private async Task<Seller> GetStoreAsync(int userId)
    {
        return await sellerRepository.FirstOrDefaultAsync(s => s.UserId == userId)
            ?? throw new ForbiddenException("Bu işlem için bir mağazanız olmalı.");
    }

    private async Task<Seller> GetApprovedStoreAsync(int userId)
    {
        var store = await GetStoreAsync(userId);

        return store.Status == SellerStatus.Approved
            ? store
            : throw new ForbiddenException("Mağazanız onaylı değil, ürün ekleyip düzenleyemezsiniz.");
    }

    private async Task<Product> GetOwnProductAsync(Seller store, int productId)
    {
        var product = await productRepository.GetForEditAsync(productId)
            ?? throw new NotFoundException("Ürün bulunamadı.");

        // başka mağazanın ürününe id tahmin ederek erişmeyi engeller (IDOR)
        return product.SellerId == store.Id
            ? product
            : throw new ForbiddenException("Bu ürün sizin mağazanıza ait değil.");
    }
}
