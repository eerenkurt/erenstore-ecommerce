using System.Threading.RateLimiting;

namespace WebAPI.Extensions;

public static class RateLimiting
{
    // giriş, kayıt ve kod isteme gibi denenerek zorlanabilecek uçlar için sıkı sınır
    public const string AuthPolicy = "auth";

    private const int RequestsPerMinute = 300;
    private const int AuthRequestsPerMinute = 10;

    public static IServiceCollection AddIpRateLimiting(this IServiceCollection services)
    {
        services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            options.OnRejected = async (context, cancellationToken) =>
                await context.HttpContext.Response.WriteAsJsonAsync(new
                {
                    code = "RateLimitExceeded",
                    message = "Çok fazla istek gönderdiniz. Lütfen bir dakika sonra tekrar deneyin."
                }, cancellationToken);

            options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(
                context => PerMinute(context, RequestsPerMinute));

            options.AddPolicy(AuthPolicy, context => PerMinute(context, AuthRequestsPerMinute));
        });

        return services;
    }

    private static RateLimitPartition<string> PerMinute(HttpContext context, int limit)
    {
        var ipAddress = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";

        return RateLimitPartition.GetFixedWindowLimiter(ipAddress, _ => new FixedWindowRateLimiterOptions
        {
            PermitLimit = limit,
            Window = TimeSpan.FromMinutes(1)
        });
    }
}
