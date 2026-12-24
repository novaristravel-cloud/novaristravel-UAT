import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FAQ_ITEMS } from './faq-data';

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="faq" aria-labelledby="faq-title">
      <h2 id="faq-title">Frequently Asked Questions</h2>
      <p class="lead">
        Direct answers about booking, inclusions, payment and cancellation with Novaris Travel, Kilpauk, Chennai.
        Still unsure? Call or WhatsApp <a href="tel:+919600089904">+91 96000 89904</a> (Mon–Sat, 10am–7pm IST).
      </p>
      @for (item of items; track item.question) {
        <details>
          <summary>{{ item.question }}</summary>
          <p>{{ item.answer }}</p>
        </details>
      }
      @if (!embedded) {
        <p class="cta"><a routerLink="/contact" fragment="enquiry-form">Send an enquiry</a> or browse <a routerLink="/packages">holiday packages</a>.</p>
      }
    </section>
  `,
  styles: [`
    .faq { max-width: 56rem; margin-inline: auto; padding: 3rem 1rem 4rem; }
    .faq h2 { font-family: "Playfair Display", Georgia, serif; color: #3e0b12; }
    .lead { color: #5b4a42; line-height: 1.6; }
    details { border: 1px solid #eadfce; border-radius: 0.9rem; padding: 0.9rem 1.1rem; margin: 0.6rem 0; background: #fffdf9; }
    summary { font-weight: 700; cursor: pointer; color: #3e0b12; }
    details p { line-height: 1.65; color: #4a3a34; }
    a { color: #8a5a00; font-weight: 600; }
  `],
})
export class FaqComponent {
  @Input() embedded = false;
  readonly items = FAQ_ITEMS;
}
