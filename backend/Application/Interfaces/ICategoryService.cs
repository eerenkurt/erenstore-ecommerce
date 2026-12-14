using Application.DTOs;

namespace Application.Interfaces;

public interface ICategoryService
{
    Task<IEnumerable<CategoryDto>> GetAllAsync();
    Task<CategoryDto> CreateAsync(int adminId, CreateCategoryDto dto);
    Task UpdateAsync(int adminId, UpdateCategoryDto dto);
    Task DeleteAsync(int adminId, int id);
}
