import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FAQ_ITEMS } from './faq-data';

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="faq" aria-labelledby="faq-title">
      @if (embedded) { <h2 id="faq-title">Frequently Asked Questions</h2> } @else { <h1 id="faq-title">Frequently Asked Questions</h1> }
      <p class="lead">
        Direct answers about booking, inclusions, payment and cancellation with Novaris Travel, Kilpauk, Chennai.
        Still unsure? Call or WhatsApp <a href="tel:+919600089904">+91 96000 89904</a> (Mon–Sat, 10am–7pm IST).
      </p>
      @for (item of items; track item.question) {
        <details>
          <summary>
            <span class="q">{{ item.question }}</span>
            <span class="toggle" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">
                <path class="bar-h" d="M6 12h12" />
                <path class="bar-v" d="M12 6v12" />
              </svg>
            </span>
          </summary>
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
    .faq h1, .faq h2 { font-family: "Playfair Display", Georgia, serif; color: #3e0b12; }
    .lead { color: #5b4a42; line-height: 1.6; }
    details { border: 1px solid #eadfce; border-radius: 0.9rem; padding: 0.9rem 1.1rem; margin: 0.6rem 0; background: #fffdf9; }
    summary { min-height: 44px; display: flex; align-items: center; justify-content: space-between; gap: 1rem; font-weight: 700; cursor: pointer; color: #3e0b12; list-style: none; }
    summary::-webkit-details-marker { display: none; }
    summary::marker { content: ""; }
    .toggle { display: grid; flex: 0 0 auto; width: 2.1rem; height: 2.1rem; place-items: center; border: 1px solid rgba(232, 197, 106, 0.65); border-radius: 999px; background: linear-gradient(145deg, #4a0e12 0%, #2b1215 100%); color: #f6dd9d; box-shadow: inset 0 1px 0 rgba(246, 221, 157, 0.25), 0 6px 12px rgba(43, 18, 21, 0.2); transition: transform 0.25s ease, color 0.25s ease, border-color 0.25s ease; }
    .toggle svg { width: 1.05rem; height: 1.05rem; overflow: visible; }
    .toggle .bar-v { transform-origin: 12px 12px; transition: transform 0.25s ease, opacity 0.25s ease; }
    summary:hover .toggle, summary:focus-visible .toggle { border-color: #f6dd9d; color: #e8c56a; transform: scale(1.06); }
    details[open] .toggle { color: #e8c56a; }
    details[open] .toggle .bar-v { transform: scaleY(0); opacity: 0; }
    details p { line-height: 1.65; color: #4a3a34; }
    a { color: #8a5a00; font-weight: 600; }
    @media (prefers-reduced-motion: reduce) { .toggle, .toggle .bar-v { transition: none; } }
  `],
})
export class FaqComponent {
  @Input() embedded = false;
  readonly items = FAQ_ITEMS;
}
