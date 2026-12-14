import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { switchMap } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { ProfileService } from '../../../core/services/profile.service';
import { ToastService } from '../../../core/services/toast.service';
import { errorMessage } from '../../../core/utils/error-message';

@Component({
  selector: 'app-change-password',
  imports: [FormsModule],
  template: `
    <form (ngSubmit)="save()" #form="ngForm" class="max-w-md space-y-4">
      <div>
        <label class="label" for="currentPassword">Mevcut şifre</label>
        <input class="field" id="currentPassword" type="password" name="currentPassword" [(ngModel)]="currentPassword" required autocomplete="current-password" />
      </div>
      <div>
        <label class="label" for="newPassword">Yeni şifre</label>
        <input class="field" id="newPassword" type="password" name="newPassword" [(ngModel)]="newPassword" required minlength="8" maxlength="72" autocomplete="new-password" />
        <p class="mt-1.5 text-xs text-slate-400">En az 8 karakter. Diğer cihazlardaki oturumlarınız kapanır.</p>
      </div>
      @if (error()) {
        <p class="error-note" role="alert">{{ error() }}</p>
      }
      <button type="submit" class="btn-primary" [disabled]="saving() || form.invalid">{{ saving() ? 'Kaydediliyor...' : 'Şifreyi Değiştir' }}</button>
    </form>
  `,
})
export class ChangePasswordComponent {
  private profileService = inject(ProfileService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);

  currentPassword = '';
  newPassword = '';
  saving = signal(false);
  error = signal('');

  save(): void {
    this.saving.set(true);
    this.error.set('');
    const email = this.auth.currentUser()!.email;

    this.profileService
      .changePassword(this.currentPassword, this.newPassword)
      // eski oturumlar geçersiz olur; bu cihaz yeni şifreyle yeniden giriş yapar
      .pipe(switchMap(() => this.auth.login({ email, password: this.newPassword })))
      .subscribe({
        next: () => {
          this.currentPassword = this.newPassword = '';
          this.saving.set(false);
          this.toast.show('Şifreniz değiştirildi.');
        },
        error: error => {
          this.error.set(errorMessage(error));
          this.saving.set(false);
        },
      });
  }
}
