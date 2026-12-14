import { Routes } from '@angular/router';
import { guestGuard, roleGuard } from './core/guards/auth.guard';

const shopperOnly = [roleGuard('Customer', 'Seller')];

export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent) },

  // mağaza
  { path: 'urunler', title: 'Ürünler', loadComponent: () => import('./features/products/product-list/product-list.component').then(m => m.ProductListComponent) },
  { path: 'urun/:id', loadComponent: () => import('./features/products/product-detail/product-detail.component').then(m => m.ProductDetailComponent) },
  { path: 'magaza/:id', loadComponent: () => import('./features/store/store.component').then(m => m.StoreComponent) },

  // oturum
  { path: 'giris', title: 'Giriş Yap', canActivate: [guestGuard], loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent) },
  { path: 'kayit', title: 'Kayıt Ol', canActivate: [guestGuard], loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent) },
  { path: 'dogrula', title: 'E-posta Doğrulama', canActivate: [guestGuard], loadComponent: () => import('./features/auth/verify-email/verify-email.component').then(m => m.VerifyEmailComponent) },
  { path: 'sifremi-unuttum', title: 'Şifremi Unuttum', loadComponent: () => import('./features/auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent) },
  { path: 'sifre-yenile', title: 'Yeni Şifre', loadComponent: () => import('./features/auth/reset-password/reset-password.component').then(m => m.ResetPasswordComponent) },

  // alışveriş
  { path: 'favorilerim', title: 'Favorilerim', canActivate: shopperOnly, loadComponent: () => import('./features/favorites/favorites.component').then(m => m.FavoritesComponent) },
  { path: 'sepetim', title: 'Sepetim', canActivate: shopperOnly, loadComponent: () => import('./features/cart/cart.component').then(m => m.CartComponent) },
  { path: 'odeme', title: 'Ödeme', canActivate: shopperOnly, loadComponent: () => import('./features/checkout/checkout.component').then(m => m.CheckoutComponent) },
  { path: 'siparislerim', title: 'Siparişlerim', canActivate: shopperOnly, loadComponent: () => import('./features/orders/my-orders/my-orders.component').then(m => m.MyOrdersComponent) },

  // paneller; sekmeleri kendi dosyalarında
  { path: 'hesabim', title: 'Hesabım', canActivate: [roleGuard('Customer', 'Seller', 'Admin')], loadChildren: () => import('./features/account/account.routes').then(m => m.accountRoutes) },
  { path: 'satici-ol', title: 'Satıcı Ol', canActivate: shopperOnly, loadComponent: () => import('./features/seller/become-seller/become-seller.component').then(m => m.BecomeSellerComponent) },
  { path: 'satici', title: 'Mağazam', canActivate: [roleGuard('Seller')], loadChildren: () => import('./features/seller/seller.routes').then(m => m.sellerRoutes) },
  { path: 'admin', title: 'Yönetim', canActivate: [roleGuard('Admin')], loadChildren: () => import('./features/admin/admin.routes').then(m => m.adminRoutes) },

  // bilgi sayfaları
  { path: 'hakkimizda', title: 'Hakkımızda', loadComponent: () => import('./features/static/about/about.component').then(m => m.AboutComponent) },
  { path: 'kullanim-kosullari', title: 'Kullanım Koşulları', loadComponent: () => import('./features/static/terms/terms.component').then(m => m.TermsComponent) },
  { path: 'gizlilik', title: 'Gizlilik', loadComponent: () => import('./features/static/privacy/privacy.component').then(m => m.PrivacyComponent) },
  { path: '**', title: 'Sayfa Bulunamadı', loadComponent: () => import('./features/not-found/not-found.component').then(m => m.NotFoundComponent) },
];
