using Infrastructure.Context;
using Infrastructure.Seed;
using Microsoft.EntityFrameworkCore;

namespace WebAPI.Extensions;

public static class DatabaseStartup
{
    // eksik migration'ları uygular; SeedData:Enabled ise boş veritabanına örnek veri ekler
    public static async Task PrepareDatabaseAsync(this WebApplication app)
    {
        using var scope = app.Services.CreateScope();

        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        await context.Database.MigrateAsync();

        var seedData = app.Configuration.GetSection("SeedData");
        if (!seedData.GetValue<bool>("Enabled")) return;

        var password = seedData["Password"]
            ?? throw new InvalidOperationException("SeedData:Password tanımlı değil.");

        await scope.ServiceProvider.GetRequiredService<DbSeeder>().SeedAsync(password);
    }
}
