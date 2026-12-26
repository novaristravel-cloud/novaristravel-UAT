import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-why-novaris',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './why-novaris.component.html',
  styleUrl: './why-novaris.component.scss',
})
export class WhyNovarisComponent {
  readonly reasons = [
    {
      number: '01',
      icon: 'compass',
      title: 'A planner, not a portal',
      text: 'A destination specialist shapes the route around how you travel, then stays on the conversation until the plan feels right.',
    },
    {
      number: '02',
      icon: 'stay',
      title: 'Stays chosen by hand',
      text: 'Hotels, houseboats, and villas are vetted for the journey, then matched to the days you will actually spend there.',
    },
    {
      number: '03',
      icon: 'quote',
      title: 'A quotation you can read',
      text: 'Stays, transfers, and meals are written down before you pay. Seasonal extras are named in the quote, not added later.',
    },
    {
      number: '04',
      icon: 'care',
      title: 'Care after you arrive',
      text: 'From the first evening to the airport drop, a Novaris contact remains with the trip if plans need to change.',
    },
  ] as const;
}
