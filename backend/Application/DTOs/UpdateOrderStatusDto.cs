using System.ComponentModel.DataAnnotations;
using Entities.Enums;

namespace Application.DTOs;

public class UpdateOrderStatusDto
{
    [EnumDataType(typeof(OrderStatus), ErrorMessage = "Geçersiz sipariş durumu.")]
    public OrderStatus Status { get; set; }
}
