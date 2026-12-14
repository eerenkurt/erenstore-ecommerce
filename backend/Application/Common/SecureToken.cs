using System.Security.Cryptography;
using System.Text;

namespace Application.Common;

public static class SecureToken
{
    // refresh token ve şifre sıfırlama bağlantısı için tahmin edilemez değer
    public static string Create() => Convert.ToHexStringLower(RandomNumberGenerator.GetBytes(32));

    // e-posta doğrulama için 6 haneli kod
    public static string CreateCode() => RandomNumberGenerator.GetInt32(100_000, 1_000_000).ToString();

    // veritabanında sadece hash durur; veritabanı sızsa bile token'lar kullanılamaz
    public static string Hash(string value) => Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(value)));

    public static bool Matches(string value, string? hash) => hash != null && Hash(value) == hash;
}
