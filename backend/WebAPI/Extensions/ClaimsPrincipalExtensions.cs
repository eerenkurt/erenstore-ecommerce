using System.Security.Claims;

namespace WebAPI.Extensions;

public static class ClaimsPrincipalExtensions
{
    // giriş yapan kullanıcının id'sini token içindeki claim'den okur
    public static int GetUserId(this ClaimsPrincipal user)
    {
        var value = user.FindFirstValue(ClaimTypes.NameIdentifier);

        return int.TryParse(value, out var id)
            ? id
            : throw new UnauthorizedAccessException("Oturum bilgisi okunamadı. Lütfen tekrar giriş yapın.");
    }
}
