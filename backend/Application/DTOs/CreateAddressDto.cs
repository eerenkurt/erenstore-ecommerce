using System.ComponentModel.DataAnnotations;

namespace Application.DTOs;

public class CreateAddressDto
{
    [Required(ErrorMessage = "Adres başlığı boş bırakılamaz.")]
    [StringLength(50, ErrorMessage = "Adres başlığı en fazla 50 karakter olabilir.")]
    public string Title { get; set; } = string.Empty;

    [Required(ErrorMessage = "Alıcı adı boş bırakılamaz.")]
    public string RecipientName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Telefon boş bırakılamaz.")]
    public string PhoneNumber { get; set; } = string.Empty;

    [Required(ErrorMessage = "İl boş bırakılamaz.")]
    public string City { get; set; } = string.Empty;

    [Required(ErrorMessage = "İlçe boş bırakılamaz.")]
    public string District { get; set; } = string.Empty;

    [Required(ErrorMessage = "Adres boş bırakılamaz.")]
    [StringLength(500, ErrorMessage = "Adres en fazla 500 karakter olabilir.")]
    public string AddressLine { get; set; } = string.Empty;

    public string? PostalCode { get; set; }
}
