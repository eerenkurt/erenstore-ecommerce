namespace Application.Common;

public static class AuditActions
{
    public const string UserRegistered = "Kayıt oldu";
    public const string PasswordChanged = "Şifre değiştirdi";
    public const string PasswordReset = "Şifre yeniledi";
    public const string UserSuspended = "Hesabı askıya aldı";
    public const string UserActivated = "Hesabı açtı";

    public const string SellerApplied = "Mağaza başvurusu yaptı";
    public const string SellerStatusChanged = "Mağaza durumunu değiştirdi";

    public const string ProductCreated = "Ürün ekledi";
    public const string ProductUpdated = "Ürün güncelledi";
    public const string ProductDeleted = "Ürün sildi";

    public const string CategoryCreated = "Kategori ekledi";
    public const string CategoryUpdated = "Kategori güncelledi";
    public const string CategoryDeleted = "Kategori sildi";

    public const string OrderCreated = "Sipariş verdi";
    public const string OrderStatusChanged = "Sipariş durumunu değiştirdi";
    public const string CommentDeleted = "Yorum sildi";
}
