using System.ComponentModel.DataAnnotations;

namespace Application.DTOs;

public class UpdateCartItemDto
{
    [Range(1, 100, ErrorMessage = "Adet 1 ile 100 arasında olmalıdır.")]
    public int Quantity { get; set; }
}
