using Application.DTOs;
using Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebAPI.Extensions;

namespace WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OrdersController(IOrderService orderService) : ControllerBase
{
    [HttpPost]
    [Authorize(Roles = "Customer,Seller")]
    public async Task<IActionResult> CreateOrder([FromBody] CheckoutDto dto)
    {
        await orderService.CheckoutAsync(User.GetUserId(), dto);
        return Ok(new { message = "Siparişiniz başarıyla alındı!" });
    }

    [HttpGet("my-orders")]
    [Authorize(Roles = "Customer,Seller")]
    public async Task<IActionResult> GetMyOrders()
    {
        return Ok(await orderService.GetOrdersByCustomerIdAsync(User.GetUserId()));
    }

    [HttpGet("all-orders")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAllOrders()
    {
        return Ok(await orderService.GetAllOrdersAsync());
    }

    [HttpPut("{id:int}/status")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateOrderStatus(int id, [FromBody] UpdateOrderStatusDto dto)
    {
        await orderService.UpdateOrderStatusAsync(id, dto);
        return NoContent();
    }
}
