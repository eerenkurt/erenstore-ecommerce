using System.Linq.Expressions;
using Application.Exceptions;
using Application.Interfaces;
using Entities.Models;
using Infrastructure.Context;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Infrastructure.Repositories;

public class GenericRepository<T>(AppDbContext context) : IRepository<T> where T : BaseModel
{
    protected AppDbContext Context { get; } = context;

    public async Task<T?> GetByIdAsync(int id, params string[] includes)
    {
        return await Query(includes).FirstOrDefaultAsync(x => x.Id == id);
    }

    public async Task<T?> FirstOrDefaultAsync(Expression<Func<T, bool>> predicate, params string[] includes)
    {
        return await Query(includes).FirstOrDefaultAsync(predicate);
    }

    public async Task<IEnumerable<T>> GetAllAsync(Expression<Func<T, bool>>? predicate = null, params string[] includes)
    {
        var query = Query(includes);

        if (predicate != null)
            query = query.Where(predicate);

        return await query.ToListAsync();
    }

    public async Task<(IEnumerable<T> Items, int TotalCount)> GetPagedAsync(
        Expression<Func<T, bool>>? predicate, int pageNumber, int pageSize, params string[] includes)
    {
        var query = Query(includes);

        if (predicate != null)
            query = query.Where(predicate);

        var totalCount = await query.CountAsync();

        var items = await query
            .AsNoTracking()
            .OrderByDescending(x => x.Id)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (items, totalCount);
    }

    public async Task<bool> AnyAsync(Expression<Func<T, bool>> predicate)
    {
        return await Query().AnyAsync(predicate);
    }

    public async Task AddAsync(T entity)
    {
        entity.CreatedDate = DateTime.UtcNow;
        await Context.Set<T>().AddAsync(entity);
    }

    public Task UpdateAsync(T entity)
    {
        entity.UpdatedDate = DateTime.UtcNow;

        // takip edilen nesnede EF değişen alanları zaten biliyor;
        // Update() çağırmak ilişkili tüm tabloları da gereksiz yere güncellerdi
        if (Context.Entry(entity).State == EntityState.Detached)
            Context.Set<T>().Update(entity);

        return Task.CompletedTask;
    }

    // soft-delete: satır silinmez, IsDeleted işaretlenir
    public Task DeleteAsync(T entity)
    {
        entity.IsDeleted = true;
        return UpdateAsync(entity);
    }

    public async Task<int> SaveChangesAsync()
    {
        try
        {
            return await Context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            throw new ConflictException("Kayıt az önce değişti. Lütfen sayfayı yenileyip tekrar deneyin.");
        }
        catch (DbUpdateException ex) when (ex.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            // aynı anda gelen iki istek (çift tıklama gibi) aynı kaydı eklemeye çalışmış
            throw new ConflictException("Bu kayıt zaten var.");
        }
    }

    private IQueryable<T> Query(params string[] includes)
    {
        var query = Context.Set<T>().Where(x => !x.IsDeleted);

        foreach (var include in includes)
            query = query.Include(include);

        return query;
    }
}
