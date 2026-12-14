using System.ComponentModel.DataAnnotations;

namespace Application.DTOs;

// yorum ekleme ve düzenleme aynı alanları kullanır
public class SaveCommentDto
{
    [Range(1, 5, ErrorMessage = "Puan 1 ile 5 arasında olmalıdır.")]
    public int Rating { get; set; }

    [Required(ErrorMessage = "Yorum boş bırakılamaz.")]
    [StringLength(1000, ErrorMessage = "Yorum en fazla 1000 karakter olabilir.")]
    public string Text { get; set; } = string.Empty;
}
