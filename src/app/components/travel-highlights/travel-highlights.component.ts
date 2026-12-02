import { Component } from '@angular/core';
import {
  LucideCircleDollarSign,
  LucidePhone,
  LucideShieldCheck,
  LucideTag,
} from '@lucide/angular';

@Component({
  selector: 'app-travel-highlights',
  standalone: true,
  imports: [LucideTag, LucidePhone, LucideShieldCheck, LucideCircleDollarSign],
  templateUrl: './travel-highlights.component.html',
  styleUrl: './travel-highlights.component.scss',
})
export class TravelHighlightsComponent {
  readonly items = [
    {
      icon: 'tag',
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
