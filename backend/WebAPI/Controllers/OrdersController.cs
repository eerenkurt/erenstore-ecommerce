using Application.DTOs;
using Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebAPI.Extensions;

namespace WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdersController(IOrderService orderService) : ControllerBase
{
    [HttpPost]
    [Authorize(Roles = "Customer,Seller")]
    public async Task<IActionResult> CreateOrder([FromBody] CheckoutDto dto)
    {
        var orderId = await orderService.CheckoutAsync(User.GetUserId(), dto);
        return Ok(new { orderId, message = "Siparişiniz başarıyla alındı!" });
    }

    [HttpGet("my-orders")]
    [Authorize(Roles = "Customer,Seller")]
    public async Task<IActionResult> GetMyOrders()
    {
        return Ok(await orderService.GetOrdersByCustomerIdAsync(User.GetUserId()));
    }

    [HttpGet("seller-orders")]
    [Authorize(Roles = "Seller")]
    public async Task<IActionResult> GetSellerOrders()
    {
        return Ok(await orderService.GetSellerOrdersAsync(User.GetUserId()));
    }

    [HttpPut("items/{id:int}/status")]
    [Authorize(Roles = "Seller")]
    public async Task<IActionResult> UpdateItemStatus(int id, [FromBody] UpdateOrderStatusDto dto)
    {
        await orderService.UpdateItemStatusAsync(User.GetUserId(), id, dto.Status);
        return NoContent();
    }

    [HttpGet("all-orders")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAllOrders([FromQuery] PageRequestDto page)
    {
        return Ok(await orderService.GetAllOrdersAsync(page));
    }

    [HttpPut("{id:int}/status")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateOrderStatus(int id, [FromBody] UpdateOrderStatusDto dto)
    {
        await orderService.UpdateOrderStatusAsync(User.GetUserId(), id, dto.Status);
        return NoContent();
    }
}
