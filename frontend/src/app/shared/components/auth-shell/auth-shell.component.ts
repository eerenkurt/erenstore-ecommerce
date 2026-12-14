import { Component, input } from '@angular/core';

// giriş, kayıt ve şifre sayfalarının ortak çerçevesi
@Component({
  selector: 'app-auth-shell',
  template: `
    <div class="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div class="w-full max-w-sm">
        <div class="text-center mb-8">
          <h1 class="page-title">{{ heading() }}</h1>
          <p class="mt-1.5 text-sm text-slate-500 leading-relaxed">{{ subheading() }}</p>
        </div>
        <ng-content />
      </div>
    </div>
  `,
})
export class AuthShellComponent {
  heading = input.required<string>();
  subheading = input('');
}
