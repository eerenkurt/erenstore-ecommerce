import { Component, input } from '@angular/core';

export interface TextSection {
  title: string;
  text: string;
}

// hakkımızda, koşullar ve gizlilik gibi yalnızca metinden oluşan sayfalar
@Component({
  selector: 'app-text-page',
  template: `
    <article class="page max-w-2xl">
      <h1 class="text-3xl font-semibold text-slate-900 tracking-tight">{{ heading() }}</h1>
      <p class="mt-4 text-base text-slate-500 leading-relaxed">{{ intro() }}</p>
      @for (section of sections(); track section.title) {
        <section class="mt-10">
          <h2 class="text-base font-semibold text-slate-900">{{ section.title }}</h2>
          <p class="mt-2 text-sm text-slate-600 leading-relaxed">{{ section.text }}</p>
        </section>
      }
    </article>
  `,
})
export class TextPageComponent {
  heading = input.required<string>();
  intro = input.required<string>();
  sections = input.required<TextSection[]>();
}
