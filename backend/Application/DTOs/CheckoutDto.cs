namespace Application.DTOs;

public class CheckoutDto
{
    // var olan kayıtlı adresi kullanmak için:
    public int? AddressId { get; set; }

    // ya da yeni adres bilgisi girmek için (AddressId boşsa bunlar kullanılır):
    public string? RecipientName { get; set; }
    public string? PhoneNumber { get; set; }
    public string? City { get; set; }
    public string? District { get; set; }
    public string? AddressLine { get; set; }
    public string? PostalCode { get; set; }
    public bool SaveAddress { get; set; } = false;
    public string? AddressTitle { get; set; }

    // simüle edilmiş kart bilgisi
    public string CardHolderName { get; set; } = string.Empty;
    public string CardNumber { get; set; } = string.Empty;
    public string ExpiryDate { get; set; } = string.Empty; // "MM/YY"
    public string Cvv { get; set; } = string.Empty;
}