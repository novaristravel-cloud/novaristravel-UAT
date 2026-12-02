import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

type ServiceIcon = 'pin' | 'globe' | 'bed' | 'car' | 'meal' | 'camera' | 'boat' | 'island' | 'plane' | 'quote';

interface HolidayService {
  title: string;
  text: string;
  image: string;
  icon: ServiceIcon;
}

@Component({
  selector: 'app-holiday-services',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './holiday-services.component.html',
  styleUrl: './holiday-services.component.scss',
})
export class HolidayServicesComponent {
  readonly tab = signal<'Domestic' | 'International'>('Domestic');

  readonly domestic: HolidayService[] = [
    {
      title: 'Domestic Destinations',
      text: 'Explore Kerala, Kashmir, Goa, Andaman, Himachal Pradesh, Rajasthan, Ooty & Coorg. Choose a destination and get a personalised itinerary.',
      image: '/assets/packages/kerala.jpg',
      icon: 'pin',
    },
    {
      title: 'Hotel Accommodation',
      text: 'Comfortable stays selected based on your destination, budget and preferred hotel category. Final hotel names and room details will be shared in your quotation.',
      image: '/assets/services/services-hotel.jpg',
      icon: 'bed',
    },
    {
      title: 'Transfers & Transportation',
      text: 'Private vehicle arrangements for airport/railway transfers and sightseeing, where included in your itinerary. Vehicle type will be confirmed in the quotation.',
      image: '/assets/services/services-transfer.jpg',
      icon: 'car',
    },
    {
      title: 'Meals',
      text: 'Breakfast is included where specified in the selected hotel and package. Lunch and dinner can be added based on your requirements.',
      image: '/assets/services/services-meals.jpg',
      icon: 'meal',
    },
    {
      title: 'Planned Sightseeing',
      text: 'Explore key attractions and experiences with a well-planned itinerary. Sightseeing arrangements, entry tickets and activity inclusions will be clearly specified.',
      image: '/assets/packages/ooty.jpg',
      icon: 'camera',
    },
    {
      title: 'Special Experiences',
      text: 'Enjoy destination highlights such as backwater cruises, ferries, boat rides and other local experiences. Inclusions and additional costs will be mentioned in your quotation.',
      image: '/assets/services/services-sunset-boat.jpg',
      icon: 'boat',
    },
    {
      title: 'Flights, Tickets & Extras',
      text: 'Flights, train tickets, entry fees and optional activities are quoted separately, unless specifically included in your package.',
      image: '/assets/services/services-flight.jpg',
      icon: 'plane',
    },
    {
      title: 'Quotation & Booking Confirmation',
      text: 'Receive a detailed written quotation with itinerary, inclusions, exclusions and total price. Bookings are confirmed only after payment and supplier confirmation.',
      image: '/assets/services/services-quote.jpg',
      icon: 'quote',
    },
  ];

  readonly international: HolidayService[] = [
    {
      title: 'International Destinations',
      text: 'Explore Dubai, Singapore & Malaysia, Thailand, Vietnam, Bali, Sri Lanka, Mauritius, Maldives, Azerbaijan & Georgia.',
      image: '/assets/dest-dubai.jpg',
      icon: 'globe',
    },
    {
      title: 'Hotel Accommodation',
      text: 'Hotel options selected according to your destination, travel dates, budget and preferred category. Final hotel names and room details will be shared in your quotation.',
      image: '/assets/services/services-hotel.jpg',
      icon: 'bed',
    },
    {
      title: 'Transfers & Transportation',
      text: 'Airport transfers and destination transportation arranged according to your itinerary. Private or shared transportation will be clearly specified before booking.',
      image: '/assets/services/services-transfer.jpg',
      icon: 'car',
    },
    {
      title: 'Meals',
      text: 'Meal inclusions depend on the selected hotel and package. Breakfast and other included meals will be clearly listed in your quotation.',
      image: '/assets/services/services-meals.jpg',
      icon: 'meal',
    },
    {
      title: 'Planned Sightseeing',
      text: 'Explore popular attractions and experiences through a planned itinerary. Sightseeing arrangements, tickets and activity inclusions will be specified in your package details.',
      image: '/assets/dest-bali.jpg',
      icon: 'camera',
    },
    {
      title: 'Island Transfers & Experiences',
      text: 'Ferries, boats, island transfers, cruises and water activities may be required for selected destinations. Their inclusions and additional costs will be clearly explained.',
      image: '/assets/dest-maldives.jpg',
      icon: 'island',
    },
    {
      title: 'Flights, Visas & Extras',
      text: 'International airfare, visa fees, entry tickets, activities and other additional expenses are excluded unless specifically stated in your quotation. Visa assistance may be available upon request.',
      image: '/assets/services/services-flight.jpg',
      icon: 'plane',
    },
    {
      title: 'Written Quotation & Booking Confirmation',
      text: 'Receive a detailed quotation covering your itinerary, hotels, transfers, inclusions, exclusions and total price. Bookings are confirmed only after payment and supplier confirmation.',
      image: '/assets/services/services-quote.jpg',
      icon: 'quote',
    },
  ];

  readonly notes = [
    'Prices are generally quoted per person on a twin-sharing basis (two travellers sharing one room).',
    'Package inclusions vary by destination, hotel, travel dates and your selected preferences.',
    'Flights, visas, entry tickets and other extras are excluded unless mentioned in the quotation.',
  ];

  readonly services = computed(() => (this.tab() === 'Domestic' ? this.domestic : this.international));

  readonly cta = computed(() =>
    this.tab() === 'Domestic' ? 'Explore Domestic Holiday Packages' : 'Explore International Holiday Packages',
  );
}
