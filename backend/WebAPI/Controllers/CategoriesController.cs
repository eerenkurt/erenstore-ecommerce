using Application.DTOs;
using Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebAPI.Extensions;

namespace WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class CategoriesController(ICategoryService categoryService) : ControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll()
    {
        return Ok(await categoryService.GetAllAsync());
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateCategoryDto dto)
    {
        return StatusCode(StatusCodes.Status201Created, await categoryService.CreateAsync(User.GetUserId(), dto));
    }

    [HttpPut]
    public async Task<IActionResult> Update([FromBody] UpdateCategoryDto dto)
    {
        await categoryService.UpdateAsync(User.GetUserId(), dto);
        return Ok(new { message = "Kategori güncellendi." });
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        await categoryService.DeleteAsync(User.GetUserId(), id);
        return Ok(new { message = "Kategori silindi." });
    }
}
