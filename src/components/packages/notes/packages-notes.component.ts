import { Component } from '@angular/core';

@Component({
  selector: 'app-packages-notes',
  standalone: true,
  templateUrl: './packages-notes.component.html',
  styleUrl: './packages-notes.component.scss',
})
export class PackagesNotesComponent {
  readonly left = [
    'All prices are indicative per person on twin-sharing basis for 2 adults.',
    'Final rates depend on exact travel dates, hotel availability and season.',
    'Flights and train fares are excluded unless specifically mentioned.',
    'Christmas / New Year gala dinner charges may apply.',
  ];

  readonly right = [
    'Hotel upgrades and additional nights are chargeable.',
    'Sightseeing and transfers are subject to weather and local conditions.',
    'No hotel or transport services are blocked until advance payment.',
    'Final itinerary, hotel names and inclusions will be provided in the confirmed quotation.',
  ];
}
