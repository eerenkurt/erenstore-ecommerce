using Application.DTOs;
using Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebAPI.Extensions;

namespace WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CommentsController(ICommentService commentService) : ControllerBase
{
    [HttpGet("product/{productId:int}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetByProduct(int productId)
    {
        return Ok(await commentService.GetByProductAsync(productId));
    }

    [HttpGet("my-comments")]
    public async Task<IActionResult> GetMyComments()
    {
        return Ok(await commentService.GetMyCommentsAsync(User.GetUserId()));
    }

    [HttpGet("product/{productId:int}/eligibility")]
    public async Task<IActionResult> GetEligibility(int productId)
    {
        return Ok(new { canComment = await commentService.CanCommentAsync(User.GetUserId(), productId) });
    }

    [HttpPost("product/{productId:int}")]
    public async Task<IActionResult> Create(int productId, [FromBody] SaveCommentDto dto)
    {
        return Ok(await commentService.CreateAsync(User.GetUserId(), productId, dto));
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] SaveCommentDto dto)
    {
        return Ok(await commentService.UpdateAsync(User.GetUserId(), id, dto));
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        await commentService.DeleteAsync(User.GetUserId(), User.IsInRole("Admin"), id);
        return Ok(new { message = "Yorum silindi." });
    }
}
