using System.ComponentModel.DataAnnotations;

namespace Application.DTOs;

public class PageRequestDto
{
    // boşsa hepsi listelenir
    public string? SearchTerm { get; set; }

    [Range(1, 10_000, ErrorMessage = "Geçersiz sayfa numarası.")]
    public int PageNumber { get; set; } = 1;

    [Range(1, 100, ErrorMessage = "Sayfa boyutu 1 ile 100 arasında olmalıdır.")]
    public int PageSize { get; set; } = 20;
}
