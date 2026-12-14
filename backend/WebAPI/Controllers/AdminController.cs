using Application.DTOs;
using Application.Interfaces;
using Entities.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class AdminController(ISellerService sellerService) : ControllerBase
{
    [HttpGet("sellers")]
    public async Task<IActionResult> GetSellers([FromQuery] SellerStatus? status)
    {
        return Ok(await sellerService.GetAllAsync(status));
    }

    [HttpPut("sellers/{id:int}/status")]
    public async Task<IActionResult> UpdateSellerStatus(int id, [FromBody] UpdateSellerStatusDto dto)
    {
        await sellerService.UpdateStatusAsync(id, dto.Status);
        return Ok(new { message = "Mağaza durumu güncellendi." });
    }
}
