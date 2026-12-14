using System.Linq.Expressions;
using Entities.Models;

namespace Application.Interfaces;

public interface IRepository<T> where T : BaseModel
{
    Task<T?> GetByIdAsync(int id, params string[] includes);
    Task<T?> FirstOrDefaultAsync(Expression<Func<T, bool>> predicate, params string[] includes);
    Task<IEnumerable<T>> GetAllAsync(Expression<Func<T, bool>>? predicate = null, params string[] includes);

    // en yeni kayıt önce gelir
    Task<(IEnumerable<T> Items, int TotalCount)> GetPagedAsync(
        Expression<Func<T, bool>>? predicate, int pageNumber, int pageSize, params string[] includes);

    Task<bool> AnyAsync(Expression<Func<T, bool>> predicate);
    Task AddAsync(T entity);
    Task UpdateAsync(T entity);
    Task DeleteAsync(T entity);
    Task<int> SaveChangesAsync();
}
