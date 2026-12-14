namespace Application.Common;

// seyrek değişip her sayfada istenen listeler bellekte tutulur, değişince silinir
public static class CacheKeys
{
    public const string Categories = "categories";
    public const string Tags = "tags";

    public static readonly TimeSpan Lifetime = TimeSpan.FromMinutes(10);
}
