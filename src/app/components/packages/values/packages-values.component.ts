import { Component } from '@angular/core';

@Component({
  selector: 'app-packages-values',
  standalone: true,
  templateUrl: './packages-values.component.html',
  styleUrl: './packages-values.component.scss',
})
export class PackagesValuesComponent {
  readonly items = [
    { title: 'Flexible Travel Dates', text: '20 Dec 2026 – 10 Jan 2027', icon: 'calendar' },
    { title: 'Trusted Planning', text: 'Curated by travel experts', icon: 'shield' },
    { title: 'Travel Assistance', text: 'From booking to your return', icon: 'support' },
    { title: 'Transparent Pricing', text: 'No hidden costs', icon: 'tag' },
  ] as const;
}
