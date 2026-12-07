import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { combineLatest } from 'rxjs';
import { HolidayPackage, findHolidayPackage, packageOffer } from '../data/holiday-packages';

const HERO =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAl1m9gJgm73F2OWDXbY4fxJSHT0NXZ1lWBKIZvmYYdSid21Tjopk3tA_g7GYu-loAnJ_cWRT0UpVI-aWNumFntOxmUaDPB0sGOyXyXJb9KdSQhtr25tqamR-oEvf8gfXaZ-AGP7rhSpfQKph1nPO_BvIP5SiaJ-RzHllCRo0bkYCb7emsfQsVWGTTEFgNRtAFQQegrmLq8yqB7Izz16hZjTyGT5sFQilJvlXwg3Ik';
const VIDEO =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAlUkRqw2iOXnk0ttM2delp0kX1Jdds5dOhHybmzgbQDqDLkrO6haAbv4OiLkVZhIKqwEXTu8uzNVRF2sPVbnmBtzQ3V67RyJCDMiwrtMh-RBN-RGcCWIOT4B1OkNS7vtOAsnthljRbYLScOk2gKvhpyY-axMv5BsDgW7yOmvJigGDMs0-NVS2XW4v2F-9GZjOyVAlVGFHPgIb3FqhJwdGCXgsP-cQ1RfzSbCGlGRE';
const PALM =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuD7v2sQABhH8udlQDZbb2biiHBQ10GH1U2KjN8Tb6SBUtNBBCsIgwk6rpoyN-KmfPwNPPSZudv8UoGb7SWndUpMBs87wCYZ3-BTX5JHSOjhAnyTJl_6vgbJo8Qxf6VmMCkRLJO8qR9oN9PhZFO9NHsrLMG78UYnFkEmTL2Ms3kxK2qcQhBP3zg4vmnAQorowC56IGhjJVgy_aMsRhS1_Jh90tT6QCisExGer3BlPo0';
const BOAT =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuB58o2rI-BtiB6gcBZQeaFBD8U0HZDo8VVY6E1LmJg_BPJE2LHdSbtkSCuxXBBmj76bAlW8oL1vPjt3WmPNGHXl7Q2yJvepyLDLtVhLfuxXMG_O72yU38hTqcPQvenyRTS4dQh_8lhODh1_PZbayrcoK6aMpFHIoYHfHiY_K-AJofSYguihV_5uZfh-g055QHjoaI1aWyF3JYzEXMzSElSyghhVMFy5h7XwsQTojMY';

interface JourneyDay {
  title: string;
  distance: string;
  summary: string;
  slots: { label: string; text: string }[];
  stayLabel: string;
  stay: string;
  meals: string;
  perk: string;
  perkTone: 'green' | 'amber';
}

const KERALA_ROUTE = ['Cochin', 'Alleppey', 'Kumarakom', 'Munnar', 'Cochin Airport'];
const KERALA_BLURB = 'Private chauffeur transfers, royal Kettuvallam cruising, and hill plantation excursions.';
const KERALA_DAYS: JourneyDay[] = [
  {
    title: 'Arrival in Cochin — Gateway to Malabar',
    distance: '45 km • 1.5 hrs',
    summary: 'Airport reception, heritage Fort Kochi check-in & evening Kathakali art',
    slots: [
      { label: 'Morning', text: 'Warm airport reception with aromatic garland; luxury AC private transfer to heritage suite.' },
      { label: 'Afternoon', text: 'Stroll through Chinese Fishing Nets, colonial Jewish Synagogue, and Dutch Palace spice alleys.' },
      { label: 'Evening', text: 'VIP seating for classical Kathakali dance-drama ritual & waterfront coastal dining.' },
    ],
    stayLabel: 'Stay',
    stay: 'Brunton Boatyard',
    meals: 'Welcome Drink & Malabar Dinner',
    perk: 'Chauffeur Included',
    perkTone: 'green',
  },
  {
    title: 'Alleppey Backwaters — Luxury Houseboat Embarkation',
    distance: '65 km • 2 hrs',
    summary: 'Board private Kettuvallam, Vembanad cruise & starlit anchor dinner',
    slots: [
      { label: 'Morning', text: 'Scenic coastal drive southward to Alleppey jetty. Private welcome by ship master and crew.' },
      { label: 'Afternoon', text: 'Cruise tranquil palm canals; savor chef-prepared Karimeen Pollichathu and fresh red rice.' },
      { label: 'Evening', text: 'Sunset spiced tea on sun-deck. Candlelit dining anchored under pristine lake stars.' },
    ],
    stayLabel: 'Stay',
    stay: 'Private AC Luxury Kettuvallam',
    meals: 'All Meals & Candlelit Dinner',
    perk: 'On-board Butler',
    perkTone: 'green',
  },
  {
    title: 'Kumarakom Bird Sanctuary & Ayurvedic Rejuvenation',
    distance: '35 km • 1 hr',
    summary: 'Canoe lagoon exploration, artisanal coir crafts & restorative herbal oil therapies',
    slots: [
      { label: 'Morning', text: 'Dawn canoe safari amidst migratory herons, kingfishers, and lotus ponds at Kumarakom sanctuary.' },
      { label: 'Afternoon', text: 'Artisan village walk witnessing traditional coir spinning and organic toddy-tapping workshops.' },
      { label: 'Evening', text: '60-minute therapeutic Ayurvedic Abhyanga massage at the resort wellness sanctuary.' },
    ],
    stayLabel: 'Stay',
    stay: 'Kumarakom Lake Resort',
    meals: 'Breakfast & Lakeside Dinner',
    perk: 'Spa Session Included',
    perkTone: 'green',
  },
  {
    title: 'Munnar Scenic Highland Ascent & Tea Terraces',
    distance: '140 km • 4 hrs',
    summary: 'Western Ghats mountain drive, Cheeyappara waterfalls & Lockhart Gap sunset',
    slots: [
      { label: 'Morning', text: 'Chauffeur-driven scenic ascent into misty Western Ghats with photo stop at Cheeyappara falls.' },
      { label: 'Afternoon', text: 'Curated walk inside emerald Tata Tea gardens with tea master tasting masterclass.' },
      { label: 'Evening', text: 'Breathtaking cloud-covered sunset from Lockhart Gap; Munnar hill-station spice shopping.' },
    ],
    stayLabel: 'Stay',
    stay: 'Windermere Estate',
    meals: "Breakfast & Chef's Dinner",
    perk: 'Tea Tasting Session',
    perkTone: 'green',
  },
  {
    title: 'Morning Misty Stroll & Departure from Cochin',
    distance: '125 km • 3.5 hrs',
    summary: 'Cardamom garden breakfast, souvenir spice hamper & chauffeur airport drop',
    slots: [
      { label: 'Morning', text: 'Birdsong breakfast overlooking mist-draped peaks; early morning walk through cardamom plantation.' },
      { label: 'Afternoon', text: 'Descent through rubber and pineapple plantations back toward Cochin International Airport.' },
      { label: 'Evening', text: 'Assisted check-in at Cochin Airport with gift hamper containing Nilgiri tea, pepper & spices.' },
    ],
    stayLabel: 'Drop-off',
    stay: 'Cochin International Airport (COK)',
    meals: 'Estate Breakfast',
    perk: 'Curated Hamper',
    perkTone: 'amber',
  },
];

@Component({
  selector: 'app-package-detail',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './package-detail.component.html',
  styleUrl: './package-detail.component.scss',
})
export class PackageDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly item = signal<HolidayPackage | undefined>(undefined);
  readonly bookingOpen = signal(false);
  readonly booked = signal(false);
  readonly adults = signal(2);
  readonly children = signal(0);
  readonly fullName = signal('');
  readonly phone = signal('');
  readonly month = signal('December 2024');
  readonly stay = signal('Premium AC Houseboat (Included)');
  readonly notes = signal('');
  readonly whatsappOptIn = signal(true);
  readonly saved = signal<string[]>([]);
  readonly tab = signal<'overview' | 'itinerary' | 'inclusions'>('overview');
  readonly pickedAddons = signal<string[]>([]);
  readonly upgrades = [
    { id: 'spa', title: 'Ayurvedic Spa', text: '90-minute authentic Abhyanga herbal oil body massage & steam bath for two.', price: 3500, unit: 'Per Couple' },
    { id: 'boat', title: 'Speedboat Safari', text: 'Thrilling 1-hour sunset cruise venturing deep into hidden narrow lagoon canals.', price: 2200, unit: 'Private Boat' },
    { id: 'deck', title: 'Candlelit Deck', text: 'Handcrafted floral setup, sparkling grape toast, and live local flute music.', price: 4000, unit: 'Private Pier' },
  ];
  readonly openDays = signal<number[]>([0, 1, 2, 3, 4]);

  readonly months = ['December 2024', 'January 2025', 'February 2025', 'March 2025', 'Custom Date (Discuss with Concierge)'];
  readonly stays = ['Premium AC Houseboat (Included)', 'Luxury Jacuzzi Suite (+₹6,000)', 'Traditional Heritage Cruise'];

  readonly suggestions = [
    {
      title: 'Maldives Getaway',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDTmKo1kZLPd3rxt0Qj-B-K7aYY7UdhshbZgiWmCWMxKYHTpAchxk9ZnNTszH8izoZ9KNJRYaEQU_xjAvS5XprOEHHn1ssOeKpcLc2b_TzXAYLkPvoDx6qSLgEDyLeJ1PAnwPbox6fR8NH1YZHBWlmBINXBj5MOwLVp0vKOSVE-5DOLDdLf7q9fYTeWMhqwoNS0IxnOw3xKW9DoEMDUF_BpBeDWQV-1jJFu5WIW9uw',
      alt: 'Maldives Overwater Resort',
      duration: '5 Days / 4 Nights',
      price: 59999,
    },
    {
      title: 'Dubai Escape',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCFEWHChMFRFJ3t41COgtj1ythbpILfg0gGjr1Ktr-kM7Ev3ojvri16svxBM3xZDeLSP__Q9wuQdZrzad8lL8w8YXM4WjT6u4RSWjsvHZmEhnpYvoYE_uMXzGF_Zc_G8Wx4semgaN8w0jqmi-1VEgQYdf3G8DRGOjgrWkxW8VXSCELPN1j_EO0slvnB5jTtuusCm7zSScBkCbrL8z6KSsMdxtb0aVDYMs0HU9S_JPk',
      alt: 'Dubai Burj Khalifa Skyline',
      duration: '6 Days / 5 Nights',
      price: 64999,
    },
    {
      title: 'Kashmir Paradise',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD3DYmNh5lcBfjGjtF9iGle-FfvM9jm1i4D1_IRmaVSYEIerxfiesTTSO7GjfHC9n8Br3O4ncMV0O9Kdbl7c-g6giOeHSZ9yUOzkzdUx_Msn1LoLZMJFYpD--ztHrpSD-GVea-HEc1RX8cBh88VrNpBujVJXOZwSbuh3TW2mt29p3q7uT9H9ddRXK_zyZaq983WuEHmQjCFgWiZnBk6Z6obED-KSsn1npEKrcY60TU',
      alt: 'Kashmir Snow Mountain Valley',
      duration: '6 Days / 5 Nights',
      price: 39999,
      id: 'kashmir',
    },
    {
      title: 'Bali Bliss',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAyn-Uzt6ZVJMJ8LtIXc9sps2w4hGtsgOZF82IbS9Z7XLpwycUzK55YRY7x8tvftJqJfmdVZb5Kmxc7SPMX2rmJVr3GM_rU_rSQeKoVW6nGkaE-Nx1Zdkl7zS04wEDwZX8AR6yalDHr8Ah49DCmurvr-POPd3TO9oXreUZalq-wkz2XSRQNYuO35bHdHngKYFCLyAvwOKCdJdeogVweCrCZ8qMBn2Beyx2E87X-674',
      alt: 'Bali Balinese Water Temple',
      duration: '6 Days / 5 Nights',
      price: 69999,
    },
  ];

  readonly searchTrip = signal<{ type: string; from: string; to: string; travellers: string } | null>(null);
  readonly exact = computed(() => this.item()?.id === 'kerala');
  readonly title = computed(() => (this.exact() ? 'Kerala Backwaters' : this.item()?.title ?? ''));
  readonly priceAmount = computed(() => this.item()?.price ?? 0);
  readonly wasAmount = computed(() => packageOffer(this.priceAmount()).original);
  readonly discount = computed(() => packageOffer(this.priceAmount()).off);
  readonly heroImage = computed(() => (this.exact() ? HERO : this.item()?.image ?? ''));
  readonly videoImage = computed(() => (this.exact() ? VIDEO : this.item()?.image ?? ''));
  readonly palmImage = computed(() => (this.exact() ? PALM : this.item()?.image ?? ''));
  readonly boatImage = computed(() => (this.exact() ? BOAT : this.item()?.image ?? ''));
  readonly placeLine = computed(() => {
    const places = (this.exact() ? 'Cochin • Alleppey' : this.item()?.places ?? '').split('•').map((part) => part.trim());
    return { main: places[0] ?? '', rest: places.slice(1).join(' • ') };
  });
  readonly estimate = computed(() => this.adults() * this.priceAmount() + this.children() * 12500);
  readonly reference = computed(() => `NV-${(this.item()?.id ?? 'pkg').slice(0, 3).toUpperCase()}-8821`);
  readonly routeStops = computed(() => (this.exact() ? KERALA_ROUTE : (this.item()?.places ?? '').split('•').map((part) => part.trim()).filter(Boolean)));
  readonly journeyBlurb = computed(() => (this.exact() ? KERALA_BLURB : this.item()?.tagline ?? ''));
  readonly addonTotal = computed(() => this.upgrades.filter((item) => this.pickedAddons().includes(item.id)).reduce((sum, item) => sum + item.price, 0));
  readonly quotedPrice = computed(() => this.priceAmount() + this.addonTotal());
  readonly journey = computed<JourneyDay[]>(() => {
    if (this.exact()) {
      return KERALA_DAYS;
    }
    const pkg = this.item();
    return (pkg?.plan ?? []).map((day) => ({
      title: day.title,
      distance: '',
      summary: day.text,
      slots: [{ label: 'Day', text: day.text }],
      stayLabel: 'Stay',
      stay: pkg?.hotel ?? '',
      meals: pkg?.meals ?? '',
      perk: 'Included',
      perkTone: 'green' as const,
    }));
  });

  constructor() {
    combineLatest([this.route.paramMap, this.route.queryParamMap])
      .pipe(takeUntilDestroyed())
      .subscribe(([params, query]) => {
        const found = findHolidayPackage(params.get('id'));
        if (!found) {
          void this.router.navigate(['/packages']);
          return;
        }
        const type = query.get('type') ?? '';
        const from = query.get('from') ?? '';
        const to = query.get('to') ?? '';
        const travellers = query.get('travellers') ?? '';
        this.searchTrip.set(type || from || to || travellers ? { type, from, to, travellers } : null);
        this.item.set(found);
        this.bookingOpen.set(false);
        this.booked.set(false);
        this.adults.set(2);
        this.children.set(0);
        this.tab.set('overview');
        this.pickedAddons.set([]);
        this.openDays.set([0, 1, 2, 3, 4, 5, 6]);
        window.scrollTo(0, 0);
      });
  }

  @HostListener('document:keydown.escape')
  closeOnEscape(): void {
    this.closeBooking();
  }

  money(amount: number): string {
    return `₹${new Intl.NumberFormat('en-IN').format(amount)}`;
  }

  stayLength(item: HolidayPackage): { days: number; nights: number } {
    const trip = this.searchTrip();
    if (trip?.from && trip.to) {
      const start = this.utcDay(trip.from);
      const end = this.utcDay(trip.to);
      if (start !== null && end !== null && end >= start) {
        const nights = Math.round((end - start) / 86400000);
        return { days: nights + 1, nights };
      }
    }
    return { days: item.days, nights: item.nights };
  }

  duration(item: HolidayPackage): string {
    const { days, nights } = this.stayLength(item);
    const dayLabel = days === 1 ? 'Day' : 'Days';
    const nightLabel = nights === 1 ? 'Night' : 'Nights';
    return `${days} ${dayLabel} / ${nights} ${nightLabel}`;
  }

  private utcDay(iso: string): number | null {
    const [year, month, day] = iso.split('-').map(Number);
    if (!year || !month || !day) {
      return null;
    }
    return Date.UTC(year, month - 1, day);
  }

  travelDateLabel(item: HolidayPackage): string {
    const trip = this.searchTrip();
    if (trip?.from) {
      const end = trip.to ? ` – ${this.formatIso(trip.to)}` : '';
      return `${this.formatIso(trip.from)}${end}`;
    }
    return item.season;
  }

  travellerLabel(item: HolidayPackage): string {
    return this.searchTrip()?.travellers || item.tripLabel;
  }

  private formatIso(iso: string): string {
    const [year, month, day] = iso.split('-').map(Number);
    if (!year || !month || !day) {
      return iso;
    }
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(year, month - 1, day));
  }

  scrollTo(id: string): void {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  showTab(name: 'overview' | 'itinerary' | 'inclusions'): void {
    this.tab.set(name);
  }

  hasAddon(id: string): boolean {
    return this.pickedAddons().includes(id);
  }

  toggleAddon(id: string): void {
    this.pickedAddons.update((list) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]));
  }

  isOpen(index: number): boolean {
    return this.openDays().includes(index);
  }

  toggleDay(index: number): void {
    this.openDays.update((list) => (list.includes(index) ? list.filter((item) => item !== index) : [...list, index]));
  }

  setAllDays(open: boolean): void {
    this.openDays.set(open ? this.journey().map((_, index) => index) : []);
  }

  dayNo(index: number): string {
    return String(index + 1).padStart(2, '0');
  }

  openBooking(): void {
    this.booked.set(false);
    this.bookingOpen.set(true);
  }

  bookPackage(): void {
    const pkg = this.item();
    const trip = this.searchTrip();
    const destination = pkg?.title ?? '';
    const details = [
      `*Package:* ${this.title()}`,
      `*Fare:* ${this.money(this.priceAmount())} per person`,
      trip?.type ? `*Category:* ${trip.type}` : '',
      destination && destination !== this.title() ? `*Destination:* ${destination}` : '',
      pkg ? `*Travel dates:* ${this.travelDateLabel(pkg)}` : '',
      pkg ? `*Travellers:* ${this.travellerLabel(pkg)}` : '',
      pkg ? `*Duration:* ${this.duration(pkg)}` : '',
    ].filter(Boolean);
    const lines = [
      'Dear Novaris Travel,',
      '',
      'I would like to request a reservation for the journey detailed below, and would be grateful for your confirmation.',
      '',
      ...details,
      '',
      'Kindly confirm availability and advise on the next steps at your earliest convenience.',
      '',
      'With kind regards',
    ];
    window.open(`https://wa.me/919600089904?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
  }

  closeBooking(): void {
    this.bookingOpen.set(false);
  }

  keepPhone(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 10);
    if (input.value !== digits) {
      input.value = digits;
    }
    this.phone.set(digits);
  }

  changeCount(kind: 'adults' | 'children', delta: number): void {
    if (kind === 'adults') {
      this.adults.set(Math.min(12, Math.max(1, this.adults() + delta)));
    } else {
      this.children.set(Math.min(12, Math.max(0, this.children() + delta)));
    }
  }

  openSuggestion(card: { id?: string }): void {
    void this.router.navigate(card.id ? ['/packages', card.id] : ['/packages']);
  }

  toggleSave(title: string): void {
    this.saved.update((list) => (list.includes(title) ? list.filter((item) => item !== title) : [...list, title]));
  }

  chat(): void {
    window.open('https://wa.me/919600089904', '_blank', 'noopener');
  }

  confirmEnquiry(event: Event): void {
    event.preventDefault();
    this.booked.set(true);
  }
}
