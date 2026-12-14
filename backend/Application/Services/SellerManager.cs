using Application.Common;
using Application.DTOs;
using Application.Exceptions;
using Application.Interfaces;
using AutoMapper;
using Entities.Enums;
using Entities.Models;

namespace Application.Services;

public class SellerManager(
    IRepository<Seller> sellerRepository,
    IRepository<User> userRepository,
    IAuditLogService auditLog,
    IMapper mapper) : ISellerService
{
    public async Task ApplyAsync(int userId, SellerApplicationDto dto)
    {
        var user = await userRepository.GetByIdAsync(userId, "Seller")
            ?? throw new NotFoundException("Kullanıcı bulunamadı.");

        if (user.UserType == UserTypes.Admin)
            throw new BusinessRuleException("Yönetici hesabıyla mağaza açılamaz.");

        switch (user.Seller?.Status)
        {
            case SellerStatus.Pending:
                throw new BusinessRuleException("Bekleyen bir başvurunuz var. Sonuçlanmasını bekleyin.");
            case SellerStatus.Approved:
                throw new BusinessRuleException("Zaten onaylı bir mağazanız var.");
            case SellerStatus.Suspended:
                throw new BusinessRuleException("Mağazanız askıda. Lütfen bizimle iletişime geçin.");
        }

        // reddedilen başvuru aynı kayıt üzerinden yeniden gönderilir
        user.Seller ??= new Seller();
        mapper.Map(dto, user.Seller);
        user.Seller.Status = SellerStatus.Pending;

        await userRepository.UpdateAsync(user);
        await userRepository.SaveChangesAsync();
        await auditLog.LogAsync(userId, AuditActions.SellerApplied, nameof(Seller), user.Seller.Id, dto.StoreName);
    }

    public async Task<SellerDto?> GetMyStoreAsync(int userId)
    {
        var seller = await sellerRepository.FirstOrDefaultAsync(s => s.UserId == userId, "User");
        return mapper.Map<SellerDto?>(seller);
    }

    public async Task<StoreDto> GetStoreAsync(int sellerId)
    {
        var seller = await sellerRepository.FirstOrDefaultAsync(s =>
                s.Id == sellerId && s.Status == SellerStatus.Approved && s.User.IsActive)
            ?? throw new NotFoundException("Mağaza bulunamadı.");

        return mapper.Map<StoreDto>(seller);
    }

    public async Task<IEnumerable<SellerDto>> GetAllAsync(SellerStatus? status)
    {
        var sellers = await sellerRepository.GetAllAsync(s => status == null || s.Status == status, "User");
        return mapper.Map<IEnumerable<SellerDto>>(sellers.OrderByDescending(s => s.Id));
    }

    public async Task UpdateStatusAsync(int adminId, int sellerId, SellerStatus status)
    {
        var seller = await sellerRepository.GetByIdAsync(sellerId, "User")
            ?? throw new NotFoundException("Mağaza bulunamadı.");

        var isAllowed = (seller.Status, status) switch
        {
            (SellerStatus.Pending, SellerStatus.Approved or SellerStatus.Rejected) => true,
            (SellerStatus.Approved, SellerStatus.Suspended) => true,
            (SellerStatus.Suspended, SellerStatus.Approved) => true,
            _ => false
        };

        if (!isAllowed)
            throw new BusinessRuleException("Mağaza bu duruma geçirilemez.");

        seller.Status = status;

        // rol ancak onayla birlikte değişir; token yenilenince frontend de görür
        if (status == SellerStatus.Approved)
            seller.User.UserType = UserTypes.Seller;

        await sellerRepository.UpdateAsync(seller);
        await sellerRepository.SaveChangesAsync();
        await auditLog.LogAsync(adminId, AuditActions.SellerStatusChanged, nameof(Seller), sellerId, $"{seller.StoreName}: {status}");
    }
}
