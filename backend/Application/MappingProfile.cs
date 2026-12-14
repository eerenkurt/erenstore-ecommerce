using Application.DTOs;
using AutoMapper;
using Entities.Models;

namespace Application;

public class MappingProfile : Profile
{
    public MappingProfile()
    {
        CreateMap<User, UserProfileDto>();
        CreateMap<User, UserListDto>();
        CreateMap<LoginHistory, LoginHistoryDto>()
            .ForMember(dest => dest.UserEmail, opt => opt.MapFrom(src => src.User.Email));
        CreateMap<AuditLog, AuditLogDto>()
            .ForMember(dest => dest.UserEmail, opt => opt.MapFrom(src => src.User == null ? null : src.User.Email));

        CreateMap<Address, AddressDto>();
        CreateMap<CreateAddressDto, Address>();

        CreateMap<Category, CategoryDto>();

        CreateMap<SellerApplicationDto, Seller>();
        CreateMap<Seller, StoreDto>();
        CreateMap<Seller, SellerDto>()
            .ForMember(dest => dest.OwnerName, opt => opt.MapFrom(src => src.User.FirstName + " " + src.User.LastName))
            .ForMember(dest => dest.OwnerEmail, opt => opt.MapFrom(src => src.User.Email));

        CreateMap<Product, ProductDto>()
            .ForMember(dest => dest.CategoryName, opt => opt.MapFrom(src => src.Category.Name))
            .ForMember(dest => dest.StoreName, opt => opt.MapFrom(src => src.Seller.StoreName))
            .ForMember(dest => dest.ImageUrls, opt => opt.MapFrom(src => src.Images.OrderBy(i => i.DisplayOrder).Select(i => i.Url)))
            .ForMember(dest => dest.Tags, opt => opt.MapFrom(src => src.Tags.Select(t => t.Name)));

        CreateMap<Comment, CommentDto>()
            .ForMember(dest => dest.UserName, opt => opt.MapFrom(src => src.User.FirstName + " " + src.User.LastName.Substring(0, 1) + "."))
            .ForMember(dest => dest.ProductName, opt => opt.MapFrom(src => src.Product.Name));

        CreateMap<CartItem, CartItemDto>()
            .ForMember(dest => dest.ProductName, opt => opt.MapFrom(src => src.Product.Name))
            .ForMember(dest => dest.ImageUrl, opt => opt.MapFrom(src => src.Product.Images.OrderBy(i => i.DisplayOrder).Select(i => i.Url).FirstOrDefault()))
            .ForMember(dest => dest.UnitPrice, opt => opt.MapFrom(src => src.Product.Price))
            .ForMember(dest => dest.LineTotal, opt => opt.MapFrom(src => src.Product.Price * src.Quantity))
            .ForMember(dest => dest.Stock, opt => opt.MapFrom(src => src.Product.Stock))
            .ForMember(dest => dest.IsAvailable, opt => opt.MapFrom(src => src.Product.IsOnSale() && src.Product.Stock >= src.Quantity));

        CreateMap<Order, OrderDto>()
            .ForMember(dest => dest.CustomerName, opt => opt.MapFrom(src => src.Customer.FirstName + " " + src.Customer.LastName));
        CreateMap<OrderItem, OrderItemDto>()
            .ForMember(dest => dest.ProductName, opt => opt.MapFrom(src => src.Product.Name))
            .ForMember(dest => dest.ImageUrl, opt => opt.MapFrom(src => src.Product.Images.OrderBy(i => i.DisplayOrder).Select(i => i.Url).FirstOrDefault()))
            .ForMember(dest => dest.StoreName, opt => opt.MapFrom(src => src.Product.Seller.StoreName));
    }
}
