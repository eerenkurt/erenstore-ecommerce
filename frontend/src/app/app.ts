import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AnnouncementBarComponent } from './shared/components/announcement-bar/announcement-bar.component';
import { ConfirmDialogComponent } from './shared/components/confirm-dialog/confirm-dialog.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { ToastContainerComponent } from './shared/components/toast-container/toast-container.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent, FooterComponent, AnnouncementBarComponent, ToastContainerComponent, ConfirmDialogComponent],
  template: `
    <div class="min-h-screen flex flex-col">
      <app-announcement-bar />
      <app-navbar />
      <main class="flex-1">
        <router-outlet />
      </main>
      <app-footer />
    </div>
    <app-toast-container />
    <app-confirm-dialog />
  `,
})
export class App {}
