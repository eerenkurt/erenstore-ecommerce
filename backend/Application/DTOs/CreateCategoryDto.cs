using System.ComponentModel.DataAnnotations;

namespace Application.DTOs;

public class CreateCategoryDto
{
    [Required(ErrorMessage = "Kategori adı boş bırakılamaz.")]
    [StringLength(50, ErrorMessage = "Kategori adı en fazla 50 karakter olabilir.")]
    public string Name { get; set; } = string.Empty;
}
