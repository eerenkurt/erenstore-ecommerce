using Application.DTOs;

namespace Application.Interfaces;

public interface ICommentService
{
    Task<IEnumerable<CommentDto>> GetByProductAsync(int productId);
    Task<IEnumerable<CommentDto>> GetMyCommentsAsync(int userId);
    Task<bool> CanCommentAsync(int userId, int productId);
    Task<CommentDto> CreateAsync(int userId, int productId, SaveCommentDto dto);
    Task<CommentDto> UpdateAsync(int userId, int commentId, SaveCommentDto dto);
    Task DeleteAsync(int userId, bool isAdmin, int commentId);
}
