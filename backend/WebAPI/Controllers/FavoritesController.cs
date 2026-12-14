using Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebAPI.Extensions;

namespace WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Customer,Seller")]
public class FavoritesController(IFavoriteService favoriteService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetFavorites()
    {
        return Ok(await favoriteService.GetFavoritesAsync(User.GetUserId()));
    }

    // ürün kartlarındaki kalpleri doldurmak için sadece id listesi yeterli
    [HttpGet("ids")]
    public async Task<IActionResult> GetFavoriteIds()
    {
        return Ok(await favoriteService.GetFavoriteProductIdsAsync(User.GetUserId()));
    }

    [HttpPost("{productId:int}")]
    public async Task<IActionResult> Add(int productId)
    {
        await favoriteService.AddAsync(User.GetUserId(), productId);
        return NoContent();
    }

    [HttpDelete("{productId:int}")]
    public async Task<IActionResult> Remove(int productId)
    {
        await favoriteService.RemoveAsync(User.GetUserId(), productId);
        return NoContent();
    }
}
