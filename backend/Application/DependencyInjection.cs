using Application.Interfaces;
using Application.Services;
using Microsoft.Extensions.DependencyInjection;
using System.Reflection;

namespace Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplicationServices(this IServiceCollection services)
    {
        services.AddMemoryCache();
        services.AddAutoMapper(cfg => cfg.AddMaps(Assembly.GetExecutingAssembly()));
        services.AddScoped<IProductService, ProductManager>();
        services.AddScoped<IAuthService, AuthManager>();
        services.AddScoped<IOrderService, OrderManager>();
        services.AddScoped<ICartService, CartManager>();
        services.AddScoped<ICategoryService, CategoryManager>();
        services.AddScoped<IAddressService, AddressManager>();
        services.AddScoped<IUserService, UserManager>();
        services.AddScoped<ISellerService, SellerManager>();
        services.AddScoped<IFavoriteService, FavoriteManager>();
        services.AddScoped<ICommentService, CommentManager>();
        services.AddScoped<IAuditLogService, AuditLogManager>();
        services.AddScoped<IAdminService, AdminManager>();
        return services;
    }
}