namespace Application.Common;

public static class ValidationPatterns
{
    public const string TurkishMobile = @"^0?5\d{9}$";
    public const string TurkishMobileMessage = "Geçerli bir cep telefonu girin (05XX XXX XX XX).";
}
