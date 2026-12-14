using Application.DTOs;
using Application.Exceptions;
using Application.Interfaces;
using AutoMapper;
using Entities.Models;

namespace Application.Services;

public class AddressManager : IAddressService
{
    private readonly IRepository<Address> _addressRepository;
    private readonly IMapper _mapper;

    public AddressManager(IRepository<Address> addressRepository, IMapper mapper)
    {
        _addressRepository = addressRepository;
        _mapper = mapper;
    }

    public async Task<IEnumerable<AddressDto>> GetMyAddressesAsync(int customerId)
    {
        var addresses = await _addressRepository.GetAllAsync(a => a.CustomerId == customerId);
        return _mapper.Map<IEnumerable<AddressDto>>(addresses);
    }

    public async Task<AddressDto> CreateAsync(int customerId, CreateAddressDto dto)
    {
        var address = _mapper.Map<Address>(dto);
        address.CustomerId = customerId;

        await _addressRepository.AddAsync(address);
        await _addressRepository.SaveChangesAsync();

        return _mapper.Map<AddressDto>(address);
    }

    public async Task<bool> DeleteAsync(int customerId, int addressId)
    {
        var address = await _addressRepository.GetByIdAsync(addressId);
        if (address == null) return false;

        if (address.CustomerId != customerId)
            throw new ForbiddenException("Bu adresi silme yetkiniz bulunmamaktadır.");

        await _addressRepository.DeleteAsync(address);
        await _addressRepository.SaveChangesAsync();
        return true;
    }
}
