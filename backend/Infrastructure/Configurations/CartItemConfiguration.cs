using Entities.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Configurations;

public class CartItemConfiguration : IEntityTypeConfiguration<CartItem>
{
    public void Configure(EntityTypeBuilder<CartItem> builder)
    {
        builder.HasOne(ci => ci.Customer)
            .WithMany()
            .HasForeignKey(ci => ci.CustomerId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(ci => ci.Product)
            .WithMany()
            .HasForeignKey(ci => ci.ProductId)
            .OnDelete(DeleteBehavior.Cascade);

        // aynı müşteri + aynı ürün için ikinci satır açılamaz, adet artırılır;
        // soft-delete ile çakışmasın diye kısıt sadece silinmemiş satırlarda
        builder.HasIndex(ci => new { ci.CustomerId, ci.ProductId })
            .IsUnique()
            .HasFilter("\"IsDeleted\" = false");
    }
}
