using WebAPI.Extensions;
using Application.DTOs;
using Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Customer,Seller")]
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
        var customerId = User.GetUserId();
        var addresses = await _addressService.GetMyAddressesAsync(customerId);
        return Ok(addresses);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateAddressDto dto)
    {
        var customerId = User.GetUserId();
        var address = await _addressService.CreateAsync(customerId, dto);
        return StatusCode(201, address);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var customerId = User.GetUserId();
        var result = await _addressService.DeleteAsync(customerId, id);

        if (!result)
            return NotFound(new { message = $"Id'si {id} olan adres bulunamadı." });

        return Ok(new { message = "Adres silindi." });
    }
}