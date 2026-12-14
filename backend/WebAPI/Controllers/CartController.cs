using Application.DTOs;
using Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebAPI.Extensions;

namespace WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Customer,Seller")]
public class CartController(ICartService cartService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetCart()
    {
        return Ok(await cartService.GetCartAsync(User.GetUserId()));
    }

    [HttpPost]
    public async Task<IActionResult> AddToCart([FromBody] AddToCartDto dto)
    {
        await cartService.AddToCartAsync(User.GetUserId(), dto);
        return Ok(new { message = "Ürün sepete eklendi." });
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateCartItem(int id, [FromBody] UpdateCartItemDto dto)
    {
        await cartService.UpdateCartItemAsync(User.GetUserId(), id, dto);
        return Ok(new { message = "Sepet güncellendi." });
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> RemoveCartItem(int id)
    {
        await cartService.RemoveCartItemAsync(User.GetUserId(), id);
        return Ok(new { message = "Ürün sepetten çıkarıldı." });
    }

    [HttpDelete]
    public async Task<IActionResult> ClearCart()
    {
        await cartService.ClearCartAsync(User.GetUserId());
        return Ok(new { message = "Sepet boşaltıldı." });
    }
}
