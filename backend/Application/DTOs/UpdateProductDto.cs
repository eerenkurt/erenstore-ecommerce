using System.ComponentModel.DataAnnotations;

namespace Application.DTOs;

// ürün ekleme ile aynı alanlar, aynı kurallar; farkı hangi ürün olduğunu da söylemesi
public class UpdateProductDto : CreateProductDto
{
    [Range(1, int.MaxValue, ErrorMessage = "Geçersiz ürün.")]
    public int Id { get; set; }
}
