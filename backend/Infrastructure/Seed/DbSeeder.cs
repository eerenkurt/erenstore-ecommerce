using Entities.Enums;
using Entities.Models;
using Infrastructure.Context;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Seed;

// proje ilk açıldığında boş sayfa yerine gezilebilir bir mağaza göstermek için örnek veri
public class DbSeeder(AppDbContext context)
{
    public async Task SeedAsync(string password)
    {
        // veritabanında kullanıcı varsa hiçbir şeye dokunma
        if (await context.Users.AnyAsync()) return;

        var passwordHash = BCrypt.Net.BCrypt.HashPassword(password);

        User CreateUser(string firstName, string lastName, string email, UserTypes type) => new()
        {
            FirstName = firstName,
            LastName = lastName,
            Email = email,
            PasswordHash = passwordHash,
            UserType = type,
            IsEmailConfirmed = true
        };

        var admin = CreateUser("Site", "Yöneticisi", "admin@example.com", UserTypes.Admin);
        var customer = CreateUser("Deniz", "Yılmaz", "musteri@example.com", UserTypes.Customer);
        var techOwner = CreateUser("Eren", "Teknoloji", "satici@example.com", UserTypes.Seller);
        var homeOwner = CreateUser("Atölye", "Ev", "atolye@example.com", UserTypes.Seller);
        context.Users.AddRange(admin, customer, techOwner, homeOwner);

        var tech = CreateStore(techOwner, "Eren Teknoloji", "1234567890", "0850 000 00 01");
        var home = CreateStore(homeOwner, "Atölye Ev", "9876543210", "0850 000 00 02");
        context.Sellers.AddRange(tech, home);

        var categories = DemoCatalog.Categories.ToDictionary(name => name, name => new Category { Name = name });
        context.Categories.AddRange(categories.Values);

        var tags = DemoCatalog.Technology.Concat(DemoCatalog.Home)
            .SelectMany(p => p.Tags)
            .Distinct()
            .ToDictionary(name => name, name => new Tag { Name = name });

        Product CreateProduct(DemoProduct item, Seller store) => new()
        {
            Name = item.Name,
            Description = item.Description,
            Price = item.Price,
            Stock = item.Stock,
            Seller = store,
            Category = categories[item.Category],
            Images = [new ProductImage { Url = $"https://images.unsplash.com/photo-{item.PhotoId}?auto=format&fit=crop&w=900&q=75" }],
            Tags = item.Tags.Select(name => tags[name]).ToList()
        };

        // iki mağazanın ürünleri listede karışık görünsün diye sırayla ekleniyor
        var products = DemoCatalog.Technology.Zip(DemoCatalog.Home)
            .SelectMany(pair => new[] { CreateProduct(pair.First, tech), CreateProduct(pair.Second, home) })
            .ToList();
        context.Products.AddRange(products);

        AddDeliveredOrder(customer,
            (products.Single(p => p.Name == "Kablosuz Kulaklık"), 5, "Sesi çok temiz, uzun kullanımda da kulağı rahatsız etmiyor."),
            (products.Single(p => p.Name == "Çelik Termos"), 4, "Sabah koyduğum çay akşama kadar sıcak kaldı. Kapağı biraz sert."));

        await context.SaveChangesAsync();
    }

    private static Seller CreateStore(User owner, string name, string taxNumber, string supportLine) => new()
    {
        User = owner,
        StoreName = name,
        TaxNumber = taxNumber,
        TaxOffice = "Örnek Vergi Dairesi",
        ContactEmail = owner.Email,
        ContactPhone = "05550000000",
        SupportLine = supportLine,
        Status = SellerStatus.Approved
    };

    // yorum yazmak için teslim alınmış sipariş gerektiğinden ikisi birlikte eklenir
    private void AddDeliveredOrder(User customer, params (Product Product, int Rating, string Text)[] purchases)
    {
        context.Orders.Add(new Order
        {
            Customer = customer,
            RecipientName = $"{customer.FirstName} {customer.LastName}",
            PhoneNumber = "05550000000",
            City = "İstanbul",
            District = "Kadıköy",
            AddressLine = "Örnek Mahallesi, Deneme Sokak No: 1",
            PaymentStatus = PaymentStatus.Paid,
            Status = OrderStatus.Delivered,
            TotalAmount = purchases.Sum(p => p.Product.Price),
            OrderItems = purchases.Select(p => new OrderItem
            {
                Product = p.Product,
                Quantity = 1,
                Price = p.Product.Price,
                Status = OrderStatus.Delivered
            }).ToList()
        });

        foreach (var (product, rating, text) in purchases)
        {
            context.Comments.Add(new Comment { Product = product, User = customer, Rating = rating, Text = text });
            product.RatingAverage = rating;
            product.RatingCount = 1;
        }
    }
}
