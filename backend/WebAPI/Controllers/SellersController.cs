using Application.DTOs;
using Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebAPI.Extensions;

namespace WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SellersController(ISellerService sellerService) : ControllerBase
{
    // herkese açık mağaza sayfası; ürünleri /api/products?sellerId= ile gelir
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetStore(int id)
    {
        return Ok(await sellerService.GetStoreAsync(id));
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> GetMyStore()
    {
        return Ok(await sellerService.GetMyStoreAsync(User.GetUserId()));
    }

    [HttpPost("apply")]
    [Authorize]
    public async Task<IActionResult> Apply([FromBody] SellerApplicationDto dto)
    {
        await sellerService.ApplyAsync(User.GetUserId(), dto);
        return Ok(new { message = "Başvurunuz alındı. Onaylandığında ürün ekleyebilirsiniz." });
    }
}
