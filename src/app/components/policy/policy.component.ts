import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

const PAGES: Record<string, { title: string; body: string[] }> = {
  privacy: {
    title: 'Privacy Policy',
    body: [
      'Novaris Travel (Kilpauk, Chennai, Tamil Nadu 600010) collects only the details you share when you enquire — such as your name, phone number, email, destination and travel dates — to prepare quotes and arrange your trip.',
      'Enquiries sent from this website open in WhatsApp to +91 96000 89904; the details you send are used to respond to your enquiry and, if you book, to arrange hotels, transfers and other services with suppliers.',
      'We do not sell your personal details. To ask what details we hold about you, or to request correction or deletion, email support@novaristravel.com or call +91 96000 89904 (Mon–Sat, 10am–7pm IST).',
    ],
  },
  terms: {
    title: 'Terms of Service',
    body: [
      'Prices on this website are starting-from prices per person on twin sharing and are subject to availability. Your booking is confirmed only when Novaris Travel confirms it in writing with a final quote stating inclusions, exclusions, taxes and payment schedule.',
      'Flights, personal expenses, entry fees and GST/taxes are excluded unless your final quote explicitly includes them. Itineraries may change due to weather, supplier or operational reasons; equivalent alternatives will be offered where possible.',
      'Questions about a quote or booking: +91 96000 89904 / +91 96000 89905 or support@novaristravel.com (Mon–Sat, 10am–7pm IST).',
    ],
  },
  cancellation: {
    title: 'Cancellation & Refund Policy',
    body: [
      'Cancellation charges depend on the hotels, transport, houseboats and other suppliers booked for your trip, and on how close to the departure date you cancel. Some supplier bookings may be partly or fully non-refundable.',
      'The cancellation terms that apply to your trip are shared with your final quote — please read and confirm them in writing before paying any advance.',
      'To cancel or reschedule, contact Novaris Travel as early as possible on +91 96000 89904 or support@novaristravel.com (Mon–Sat, 10am–7pm IST). Eligible refunds are processed to the original payment method after supplier refunds are received.',
    ],
  },
};

@Component({
  selector: 'app-policy',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="policy">
      <h1>{{ page.title }}</h1>
      @for (para of page.body; track para) { <p>{{ para }}</p> }
      <p><a routerLink="/contact">Contact Novaris Travel</a> · <a routerLink="/faq">FAQs</a></p>
    </section>
  `,
  styles: [`
    .policy { max-width: 48rem; margin-inline: auto; padding: 3rem 1rem 4rem; line-height: 1.7; color: #4a3a34; }
    h1 { font-family: "Playfair Display", Georgia, serif; color: #3e0b12; }
    a { color: #8a5a00; font-weight: 600; }
  `],
})
export class PolicyComponent {
  private readonly route = inject(ActivatedRoute);
  readonly page = PAGES[this.route.snapshot.data['kind'] as string] ?? PAGES['terms'];
}
