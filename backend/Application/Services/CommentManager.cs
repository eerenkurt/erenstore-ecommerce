using Application.Common;
using Application.DTOs;
using Application.Exceptions;
using Application.Interfaces;
using AutoMapper;
using Entities.Enums;
using Entities.Models;

namespace Application.Services;

public class CommentManager(
    IRepository<Comment> commentRepository,
    IRepository<Product> productRepository,
    IRepository<OrderItem> orderItemRepository,
    IAuditLogService auditLog,
    IMapper mapper) : ICommentService
{
    public async Task<IEnumerable<CommentDto>> GetByProductAsync(int productId)
    {
        var comments = await commentRepository.GetAllAsync(c => c.ProductId == productId, "User", "Product");
        return mapper.Map<IEnumerable<CommentDto>>(comments.OrderByDescending(c => c.Id));
    }

    public async Task<IEnumerable<CommentDto>> GetMyCommentsAsync(int userId)
    {
        var comments = await commentRepository.GetAllAsync(c => c.UserId == userId, "User", "Product");
        return mapper.Map<IEnumerable<CommentDto>>(comments.OrderByDescending(c => c.Id));
    }

    // ürünü teslim almış ve henüz yorum yazmamış kullanıcı yorum yapabilir
    public async Task<bool> CanCommentAsync(int userId, int productId)
    {
        return await HasReceivedAsync(userId, productId)
            && !await commentRepository.AnyAsync(c => c.UserId == userId && c.ProductId == productId);
    }

    public async Task<CommentDto> CreateAsync(int userId, int productId, SaveCommentDto dto)
    {
        if (!await productRepository.AnyAsync(p => p.Id == productId))
            throw new NotFoundException("Ürün bulunamadı.");

        if (!await HasReceivedAsync(userId, productId))
            throw new BusinessRuleException("Yalnızca satın alıp teslim aldığınız ürünlere yorum yapabilirsiniz.");

        if (await commentRepository.AnyAsync(c => c.UserId == userId && c.ProductId == productId))
            throw new BusinessRuleException("Bu ürüne zaten yorum yaptınız.");

        var comment = new Comment
        {
            ProductId = productId,
            UserId = userId,
            Rating = dto.Rating,
            Text = dto.Text.Trim()
        };

        await commentRepository.AddAsync(comment);
        await commentRepository.SaveChangesAsync();
        await RefreshRatingAsync(productId);

        return await ToDtoAsync(comment.Id);
    }

    public async Task<CommentDto> UpdateAsync(int userId, int commentId, SaveCommentDto dto)
    {
        var comment = await commentRepository.GetByIdAsync(commentId)
            ?? throw new NotFoundException("Yorum bulunamadı.");

        if (comment.UserId != userId)
            throw new ForbiddenException("Sadece kendi yorumunuzu düzenleyebilirsiniz.");

        comment.Rating = dto.Rating;
        comment.Text = dto.Text.Trim();

        await commentRepository.UpdateAsync(comment);
        await commentRepository.SaveChangesAsync();
        await RefreshRatingAsync(comment.ProductId);

        return await ToDtoAsync(comment.Id);
    }

    public async Task DeleteAsync(int userId, bool isAdmin, int commentId)
    {
        var comment = await commentRepository.GetByIdAsync(commentId)
            ?? throw new NotFoundException("Yorum bulunamadı.");

        if (comment.UserId != userId && !isAdmin)
            throw new ForbiddenException("Sadece kendi yorumunuzu silebilirsiniz.");

        await commentRepository.DeleteAsync(comment);
        await commentRepository.SaveChangesAsync();
        await RefreshRatingAsync(comment.ProductId);
        await auditLog.LogAsync(userId, AuditActions.CommentDeleted, nameof(Comment), commentId);
    }

    private Task<bool> HasReceivedAsync(int userId, int productId)
    {
        return orderItemRepository.AnyAsync(i =>
            i.ProductId == productId && i.Order.CustomerId == userId && i.Status == OrderStatus.Delivered);
    }

    private async Task RefreshRatingAsync(int productId)
    {
        var product = await productRepository.GetByIdAsync(productId);
        if (product == null) return;

        var ratings = (await commentRepository.GetAllAsync(c => c.ProductId == productId))
            .Select(c => c.Rating)
            .ToList();

        product.RatingCount = ratings.Count;
        product.RatingAverage = ratings.Count == 0 ? 0 : Math.Round(ratings.Average(), 1);

        await productRepository.UpdateAsync(product);
        await productRepository.SaveChangesAsync();
    }

    private async Task<CommentDto> ToDtoAsync(int commentId)
    {
        return mapper.Map<CommentDto>(await commentRepository.GetByIdAsync(commentId, "User", "Product"));
    }
}
