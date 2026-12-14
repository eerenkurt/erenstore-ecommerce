using Application.DTOs;
using Entities.Enums;

namespace Application.Interfaces;

public interface ISellerService
{
    Task ApplyAsync(int userId, SellerApplicationDto dto);
    Task<SellerDto?> GetMyStoreAsync(int userId);
    Task<StoreDto> GetStoreAsync(int sellerId);

    Task<IEnumerable<SellerDto>> GetAllAsync(SellerStatus? status);
    Task UpdateStatusAsync(int adminId, int sellerId, SellerStatus status);
}
