using Application.DTOs;
using Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebAPI.Extensions;

namespace WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController(IProductService productService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] ProductFilterDto filter)
    {
        return Ok(await productService.GetProductsAsync(filter));
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        return Ok(await productService.GetProductByIdAsync(id));
    }

    [HttpGet("tags")]
    public async Task<IActionResult> GetTags()
    {
        return Ok(await productService.GetTagsAsync());
    }

    [HttpGet("my-products")]
    [Authorize(Roles = "Seller")]
    public async Task<IActionResult> GetMyProducts()
    {
        return Ok(await productService.GetMyProductsAsync(User.GetUserId()));
    }

    [HttpPost]
    [Authorize(Roles = "Seller")]
    public async Task<IActionResult> Create([FromBody] CreateProductDto dto)
    {
        var product = await productService.CreateProductAsync(User.GetUserId(), dto);
        return CreatedAtAction(nameof(GetById), new { id = product.Id }, product);
    }

    [HttpPut]
    [Authorize(Roles = "Seller")]
    public async Task<IActionResult> Update([FromBody] UpdateProductDto dto)
    {
        return Ok(await productService.UpdateProductAsync(User.GetUserId(), dto));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Seller")]
    public async Task<IActionResult> Delete(int id)
    {
        await productService.DeleteProductAsync(User.GetUserId(), id);
        return Ok(new { message = "Ürün silindi." });
    }
}
