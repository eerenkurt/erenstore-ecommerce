using Application.DTOs;

namespace Application.Interfaces;

public interface ISellerService
{
    Task<bool> UpdateSellerStatusAsync(int userId, bool isApproved);
    Task<IEnumerable<SellerApplicationDto>> GetPendingSellersAsync();
}
