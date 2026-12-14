using System.ComponentModel.DataAnnotations;
using Entities.Enums;

namespace Application.DTOs;

public class UpdateSellerStatusDto
{
    [EnumDataType(typeof(SellerStatus), ErrorMessage = "Geçersiz mağaza durumu.")]
    public SellerStatus Status { get; set; }
}
