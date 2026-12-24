import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="nf">
      <h1>Page not found</h1>
      <p>This page may have moved. Browse our holiday packages or talk to Novaris Travel on +91 96000 89904.</p>
      <p><a routerLink="/packages">View packages</a> · <a routerLink="/">Go home</a> · <a routerLink="/contact">Contact us</a></p>
    </section>
  `,
  styles: [`
    .nf { max-width: 42rem; margin-inline: auto; padding: 4rem 1rem; text-align: center; line-height: 1.7; }
    h1 { font-family: "Playfair Display", Georgia, serif; color: #3e0b12; }
    a { color: #8a5a00; font-weight: 600; }
  `],
})
export class NotFoundComponent {}
