using Application.DTOs;
using Application.Interfaces;
using AutoMapper;
using Entities.Enums;
using Entities.Models;

namespace Application.Services;

public class SellerManager(IRepository<User> userRepository, IMapper mapper) : ISellerService
{
    public async Task<bool> UpdateSellerStatusAsync(int userId, bool isApproved)
    {
        var seller = await userRepository.GetByIdAsync(userId);
        if (seller == null || seller.UserType != UserTypes.Seller) return false;

        seller.SellerStatus = isApproved ? SellerStatus.Approved : SellerStatus.Rejected;

        await userRepository.UpdateAsync(seller);
        await userRepository.SaveChangesAsync();
        return true;
    }

    public async Task<IEnumerable<SellerApplicationDto>> GetPendingSellersAsync()
    {
        var sellers = await userRepository.GetAllAsync(u =>
            u.UserType == UserTypes.Seller && u.SellerStatus == SellerStatus.Pending);

        return mapper.Map<IEnumerable<SellerApplicationDto>>(sellers);
    }
}
