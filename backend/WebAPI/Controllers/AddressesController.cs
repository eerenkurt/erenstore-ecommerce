using Application.DTOs;
using Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Customer")]
public class AddressesController : ControllerBase
{
    private readonly IAddressService _addressService;

    public AddressesController(IAddressService addressService)
    {
        _addressService = addressService;
    }

    [HttpGet]
    public async Task<IActionResult> GetMyAddresses()
    {
        var customerId = GetUserIdFromToken();
        var addresses = await _addressService.GetMyAddressesAsync(customerId);
        return Ok(addresses);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateAddressDto dto)
    {
        var customerId = GetUserIdFromToken();
        var address = await _addressService.CreateAsync(customerId, dto);
        return StatusCode(201, address);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var customerId = GetUserIdFromToken();
        var result = await _addressService.DeleteAsync(customerId, id);

        if (!result)
            return NotFound(new { message = $"Id'si {id} olan adres bulunamadı." });

        return Ok(new { message = "Adres silindi." });
    }

    private int GetUserIdFromToken()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
        if (userIdClaim == null)
            throw new UnauthorizedAccessException("Token geçersiz veya User ID bulunamadı.");

        return int.Parse(userIdClaim.Value);
    }
}