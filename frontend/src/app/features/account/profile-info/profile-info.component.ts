import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { USER_TYPE_LABELS, UserProfile } from '../../../core/models/user.model';
import { AuthService } from '../../../core/services/auth.service';
import { ProfileService } from '../../../core/services/profile.service';
import { ToastService } from '../../../core/services/toast.service';
import { TrDatePipe } from '../../../shared/pipes/tr-date.pipe';

@Component({
  selector: 'app-profile-info',
  imports: [FormsModule, TrDatePipe],
  template: `
    @if (profile(); as p) {
      <form (ngSubmit)="save()" #form="ngForm" class="max-w-md space-y-4">
        <p class="text-sm text-slate-500">{{ p.email }} · {{ typeLabels[p.userType] }} · {{ p.createdDate | trDate }} tarihinde katıldı</p>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="label" for="firstName">Ad</label>
            <input class="field" id="firstName" name="firstName" [(ngModel)]="model.firstName" required maxlength="50" />
          </div>
          <div>
            <label class="label" for="lastName">Soyad</label>
            <input class="field" id="lastName" name="lastName" [(ngModel)]="model.lastName" required maxlength="50" />
          </div>
        </div>
        <div>
          <label class="label" for="phone">Telefon</label>
          <input class="field" id="phone" type="tel" name="phone" [(ngModel)]="model.phoneNumber" placeholder="05xx xxx xx xx" />
        </div>
        <button type="submit" class="btn-primary" [disabled]="saving() || form.invalid">{{ saving() ? 'Kaydediliyor...' : 'Kaydet' }}</button>
      </form>
    } @else {
      <div class="skeleton h-48 max-w-md"></div>
    }
  `,
})
export class ProfileInfoComponent {
  private profileService = inject(ProfileService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);

  readonly typeLabels = USER_TYPE_LABELS;
  profile = signal<UserProfile | null>(null);
  saving = signal(false);
  model = { firstName: '', lastName: '', phoneNumber: '' };

  constructor() {
    this.profileService.get().subscribe({
      next: profile => {
        this.model = { firstName: profile.firstName, lastName: profile.lastName, phoneNumber: profile.phoneNumber ?? '' };
        this.profile.set(profile);
      },
      error: error => this.toast.error(error),
    });
  }

  save(): void {
    this.saving.set(true);
    const phoneNumber = this.model.phoneNumber.replace(/\s/g, '') || null;
    this.profileService.update({ ...this.model, phoneNumber }).subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.show('Bilgileriniz güncellendi.');
        // ad ve soyad token'ın içinde de yazar, yeni token alınır
        this.auth.refresh().subscribe({ error: () => undefined });
      },
      error: error => {
        this.saving.set(false);
        this.toast.error(error);
      },
    });
  }
}
