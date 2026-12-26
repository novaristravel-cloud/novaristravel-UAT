import { Component } from '@angular/core';

@Component({
  selector: 'app-travel-highlights',
  standalone: true,
  templateUrl: './travel-highlights.component.html',
  styleUrl: './travel-highlights.component.scss',
})
export class TravelHighlightsComponent {
  readonly items = [
    {
      icon: 'route',
      title: 'Personalised Itineraries',
      text: 'Trips designed around you',
    },
    {
      icon: 'phone',
      title: 'Responsive Support',
      text: "We're here to assist you",
    },
    {
      icon: 'shield',
      title: 'Trusted Travel Partner',
      text: 'Transparent and reliable service',
    },
    {
      icon: 'value',
      title: 'Great Value',
      text: 'Memorable journeys, always',
    },
  ] as const;
}
