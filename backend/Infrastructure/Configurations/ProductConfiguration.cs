using Entities.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Configurations;

public class ProductConfiguration : IEntityTypeConfiguration<Product>
{
    public void Configure(EntityTypeBuilder<Product> builder)
    {
        builder.Property(p => p.Price).HasPrecision(18, 2);

        // PostgreSQL'in xmin kolonu: iki kişi son ürünü aynı anda alırsa
        // ikinci kayıt reddedilir, stok eksiye düşmez
        builder.Property<uint>("Version").IsRowVersion();

        // bir ürünün bir mağazası olur, mağaza silinirse ürünleri de silinir
        builder.HasOne(p => p.Seller)
            .WithMany(s => s.Products)
            .HasForeignKey(p => p.SellerId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(p => p.Category)
            .WithMany()
            .HasForeignKey(p => p.CategoryId)
            .OnDelete(DeleteBehavior.Cascade);

        // çoka çok ilişki: aradaki ProductTag tablosunu EF kendisi yönetir
        builder.HasMany(p => p.Tags)
            .WithMany(t => t.Products)
            .UsingEntity(join => join.ToTable("ProductTags"));
    }
}
