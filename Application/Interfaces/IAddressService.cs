using Application.DTOs;

namespace Application.Interfaces;

public interface IAddressService
{
    Task<IEnumerable<AddressDto>> GetMyAddressesAsync(int customerId);
    Task<AddressDto> CreateAsync(int customerId, CreateAddressDto dto);
    Task<bool> DeleteAsync(int customerId, int addressId);
}