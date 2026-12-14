using Application.Common;
using Application.DTOs;
using Application.Exceptions;
using Application.Interfaces;
using AutoMapper;
using Entities.Models;
using Microsoft.Extensions.Caching.Memory;

namespace Application.Services;

public class CategoryManager(
    IRepository<Category> categoryRepository,
    IRepository<Product> productRepository,
    IAuditLogService auditLog,
    IMemoryCache cache,
    IMapper mapper) : ICategoryService
{
    public async Task<IEnumerable<CategoryDto>> GetAllAsync()
    {
        return await cache.GetOrCreateAsync(CacheKeys.Categories, async entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = CacheKeys.Lifetime;
            var categories = await categoryRepository.GetAllAsync();
            return mapper.Map<List<CategoryDto>>(categories.OrderBy(c => c.Id));
        }) ?? [];
    }

    public async Task<CategoryDto> CreateAsync(int adminId, CreateCategoryDto dto)
    {
        var category = new Category { Name = await ValidateNameAsync(dto.Name) };

        await categoryRepository.AddAsync(category);
        await categoryRepository.SaveChangesAsync();
        cache.Remove(CacheKeys.Categories);
        await auditLog.LogAsync(adminId, AuditActions.CategoryCreated, nameof(Category), category.Id, category.Name);

        return mapper.Map<CategoryDto>(category);
    }

    public async Task UpdateAsync(int adminId, UpdateCategoryDto dto)
    {
        var category = await GetCategoryAsync(dto.Id);
        category.Name = await ValidateNameAsync(dto.Name, dto.Id);

        await categoryRepository.UpdateAsync(category);
        await categoryRepository.SaveChangesAsync();
        cache.Remove(CacheKeys.Categories);
        await auditLog.LogAsync(adminId, AuditActions.CategoryUpdated, nameof(Category), category.Id, category.Name);
    }

    public async Task DeleteAsync(int adminId, int id)
    {
        var category = await GetCategoryAsync(id);

        if (await productRepository.AnyAsync(p => p.CategoryId == id))
            throw new BusinessRuleException("Bu kategoride ürün var. Önce ürünleri başka kategoriye taşıyın.");

        await categoryRepository.DeleteAsync(category);
        await categoryRepository.SaveChangesAsync();
        cache.Remove(CacheKeys.Categories);
        await auditLog.LogAsync(adminId, AuditActions.CategoryDeleted, nameof(Category), id, category.Name);
    }

    private async Task<Category> GetCategoryAsync(int id)
    {
        return await categoryRepository.GetByIdAsync(id)
            ?? throw new NotFoundException("Kategori bulunamadı.");
    }

    private async Task<string> ValidateNameAsync(string name, int? ignoredId = null)
    {
        var trimmed = name.Trim();

        if (await categoryRepository.AnyAsync(c => c.Name.ToLower() == trimmed.ToLower() && c.Id != ignoredId))
            throw new BusinessRuleException("Bu adda bir kategori zaten var.");

        return trimmed;
    }
}
