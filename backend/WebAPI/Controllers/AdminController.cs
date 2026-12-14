using Application.DTOs;
using Application.Interfaces;
using Entities.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebAPI.Extensions;

namespace WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class AdminController(IAdminService adminService, ISellerService sellerService) : ControllerBase
{
    [HttpGet("users")]
    public async Task<IActionResult> GetUsers([FromQuery] PageRequestDto page)
    {
        return Ok(await adminService.GetUsersAsync(page));
    }

    [HttpPut("users/{id:int}/status")]
    public async Task<IActionResult> UpdateUserStatus(int id, [FromBody] UpdateUserStatusDto dto)
    {
        await adminService.SetUserActiveAsync(User.GetUserId(), id, dto.IsActive);
        return Ok(new { message = dto.IsActive ? "Hesap açıldı." : "Hesap askıya alındı." });
    }

    [HttpGet("sellers")]
    public async Task<IActionResult> GetSellers([FromQuery] SellerStatus? status)
    {
        return Ok(await sellerService.GetAllAsync(status));
    }

    [HttpPut("sellers/{id:int}/status")]
    public async Task<IActionResult> UpdateSellerStatus(int id, [FromBody] UpdateSellerStatusDto dto)
    {
        await sellerService.UpdateStatusAsync(User.GetUserId(), id, dto.Status);
        return Ok(new { message = "Mağaza durumu güncellendi." });
    }

    [HttpGet("audit-logs")]
    public async Task<IActionResult> GetAuditLogs([FromQuery] PageRequestDto page)
    {
        return Ok(await adminService.GetAuditLogsAsync(page));
    }

    [HttpGet("login-histories")]
    public async Task<IActionResult> GetLoginHistories([FromQuery] PageRequestDto page)
    {
        return Ok(await adminService.GetLoginHistoriesAsync(page));
    }
}
