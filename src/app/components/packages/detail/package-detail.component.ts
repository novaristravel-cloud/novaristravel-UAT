import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { combineLatest } from 'rxjs';
import { HOLIDAY_PACKAGES, HolidayPackage, findHolidayPackage } from '../data/holiday-packages';
import {
  isValidIndianMobile,
  normalizeIndianPhone,
  openWhatsApp,
  parseTravellers,
  whatsAppUrl,
} from '../../../shared/contact-utils';

interface JourneyDay {
  title: string;
  summary: string;
  stay: string;
  meals: string;
}

/** Larger existing destination photos, where available, for the gallery. */
const GALLERY_ALT: Record<string, string> = {
  kerala: '/assets/dest-kerala.jpg',
  kashmir: '/assets/dest-kashmir.jpg',
  dubai: '/assets/dest-dubai.jpg',
  bali: '/assets/dest-bali.jpg',
  maldives: '/assets/dest-maldives.jpg',
  singapore: '/assets/dest-singapore.jpg',
  thailand: '/assets/destinations/thailand.jpg',
};

@Component({
  selector: 'app-package-detail',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './package-detail.component.html',
  styleUrl: './package-detail.component.scss',
})
export class PackageDetailComponent {
  private readonly route = inject(ActivatedRoute);

  readonly item = signal<HolidayPackage | undefined>(undefined);
  readonly notFound = signal(false);
  readonly bookingOpen = signal(false);
  readonly adults = signal(2);
  readonly children = signal(0);
  readonly fullName = signal('');
  readonly phone = signal('');
  readonly month = signal('');
  readonly stay = signal('As per package (included)');
  readonly notes = signal('');
  readonly whatsappOptIn = signal(true);
  readonly saved = signal<string[]>([]);
  readonly tab = signal<'overview' | 'itinerary' | 'inclusions'>('overview');
  readonly pickedAddons = signal<string[]>([]);
  readonly submitted = signal(false);
  readonly popupBlocked = signal(false);
  readonly sentNote = signal('');
  fallbackUrl = '';
  private lastFocused: HTMLElement | null = null;

  /** Generic, destination-agnostic add-ons; availability/price confirmed in the quote. */
  readonly upgrades = [
    { id: 'wellness', title: 'Wellness Session', text: 'A spa or wellness session where available at your stay, arranged on request.', price: 3500, unit: 'Per Couple' },
    { id: 'sightseeing', title: 'Extra Sightseeing', text: 'An additional guided sightseeing outing beyond the planned itinerary, where available.', price: 2200, unit: 'Per Booking' },
    { id: 'celebration', title: 'Celebration Setup', text: 'A special-occasion setup at your stay (flowers/cake as available), arranged on request.', price: 4000, unit: 'Per Booking' },
  ];
  readonly openDays = signal<number[]>([0, 1, 2, 3, 4, 5, 6]);

  readonly months: string[] = Array.from({ length: 12 }, (_, i) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() + i);
    return new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(date);
  });
  readonly stays = [
    'As per package (included)',
    'Room upgrade (price confirmed in quote)',
    'Extra night (price confirmed in quote)',
  ];

  readonly searchTrip = signal<{ type: string; from: string; to: string; travellers: string } | null>(null);
  readonly title = computed(() => this.item()?.title ?? '');
  readonly priceAmount = computed(() => this.item()?.price ?? 0);
  readonly childPrice = computed(() => Math.round(this.priceAmount() / 2));
  readonly heroImage = computed(() => this.item()?.image ?? '');
  readonly gallery = computed(() => {
    const pkg = this.item();
    if (!pkg) return [];
    const alt = GALLERY_ALT[pkg.id];
    return [
      { src: pkg.image, alt: pkg.alt, caption: pkg.places },
      alt && alt !== pkg.image
        ? { src: alt, alt: pkg.alt, caption: pkg.location }
        : { src: '/assets/services/services-hotel.jpg', alt: 'Hotel stay', caption: 'Stay confirmed in your quote' },
    ];
  });
  readonly placeLine = computed(() => {
    const places = (this.item()?.places ?? '').split('•').map((part) => part.trim()).filter(Boolean);
    return { main: places[0] ?? '', rest: places.slice(1).join(' • ') };
  });
  readonly estimate = computed(
    () => this.adults() * this.priceAmount() + this.children() * this.childPrice(),
  );
  readonly routeStops = computed(() =>
    (this.item()?.places ?? '').split(/[•&]/).map((part) => part.trim()).filter(Boolean),
  );
  readonly journeyBlurb = computed(() => this.item()?.tagline ?? '');
  readonly addonTotal = computed(() =>
    this.upgrades.filter((u) => this.pickedAddons().includes(u.id)).reduce((sum, u) => sum + u.price, 0),
  );
  readonly totalEstimate = computed(() => this.estimate() + this.addonTotal());
  readonly selectedAddons = computed(() => this.upgrades.filter((u) => this.pickedAddons().includes(u.id)));

  /** Real packages only, current package excluded, same region first. */
  readonly suggestions = computed<HolidayPackage[]>(() => {
    const current = this.item();
    if (!current) return [];
    const region = current.region ?? 'domestic';
    const others = HOLIDAY_PACKAGES.filter((pkg) => pkg.id !== current.id);
    return [
      ...others.filter((pkg) => (pkg.region ?? 'domestic') === region),
      ...others.filter((pkg) => (pkg.region ?? 'domestic') !== region),
    ].slice(0, 4);
  });

  readonly inclusions = computed(() => {
    const pkg = this.item();
    if (!pkg) return [];
    return [
      { title: `${pkg.nights}-Night Stay`, text: `${pkg.hotel} for ${pkg.nights} night(s) / ${pkg.days} day(s) in ${pkg.places}. Final hotel names and room details are confirmed in your written quote.` },
      { title: 'Meals', text: `${pkg.meals} as listed for this package. Any other meals are confirmed in your quote.` },
      { title: 'Transfers', text: `${pkg.transfer} as listed for this package, covering the route ${pkg.places}. Vehicle/transfer type is confirmed in your quote.` },
      { title: 'Planned Sightseeing', text: `Sightseeing as per the day-by-day itinerary for ${pkg.title}. Entry tickets and activities are included only where the quote states them.` },
      { title: 'Written Quotation', text: 'A detailed written quote with itinerary, inclusions, exclusions and total price before you pay. Booking is confirmed only after payment and supplier confirmation.' },
    ];
  });

  readonly exclusions = computed(() => {
    const pkg = this.item();
    const intl = (pkg?.region ?? 'domestic') === 'international';
    return [
      { title: 'Flights & Rail', text: 'Airfare and rail tickets are excluded unless your final quote explicitly includes them.' },
      ...(intl
        ? [{ title: 'Visa Fees', text: 'Visa fees are excluded unless stated in the quote; visa assistance may be available on request.' }]
        : []),
      { title: 'Meals Not Listed', text: 'Lunch, dinner and drinks beyond the meals listed above.' },
      { title: 'Entry Tickets & Activities', text: 'Entry fees and optional activities not stated as included in the quote.' },
      { title: 'Personal Expenses', text: 'Laundry, beverages, phone charges, tips and other personal expenses.' },
      { title: 'Insurance & Taxes', text: 'Travel/medical insurance, and GST/taxes as applicable, are confirmed in the final quote before payment.' },
    ];
  });

  readonly journey = computed<JourneyDay[]>(() => {
    const pkg = this.item();
    return (pkg?.plan ?? []).map((day) => ({
      title: day.title,
      summary: day.text,
      stay: pkg?.hotel ?? '',
      meals: pkg?.meals ?? '',
    }));
  });

  constructor() {
    this.month.set(this.months[0]);
    combineLatest([this.route.paramMap, this.route.queryParamMap])
      .pipe(takeUntilDestroyed())
      .subscribe(([params, query]) => {
        const found = findHolidayPackage(params.get('id'));
        this.notFound.set(!found);
        this.item.set(found);
        const type = query.get('type') ?? '';
        const from = query.get('from') ?? '';
        const to = query.get('to') ?? '';
        const travellers = query.get('travellers') ?? '';
        this.searchTrip.set(type || from || to || travellers ? { type, from, to, travellers } : null);
        const parsed = parseTravellers(travellers);
        this.adults.set(parsed.adults);
        this.children.set(parsed.children);
        this.closeBooking();
        this.tab.set('overview');
        this.pickedAddons.set([]);
        this.submitted.set(false);
        this.popupBlocked.set(false);
        this.sentNote.set('');
        this.openDays.set([0, 1, 2, 3, 4, 5, 6]);
        window.scrollTo(0, 0);
      });
  }

  @HostListener('document:keydown.escape')
  closeOnEscape(): void {
    if (this.bookingOpen()) this.closeBooking();
  }

  /** Keep Tab focus inside the open booking dialog. */
  @HostListener('document:keydown', ['$event'])
  trapFocus(event: KeyboardEvent): void {
    if (!this.bookingOpen() || event.key !== 'Tab') return;
    const card = document.querySelector<HTMLElement>('.modal-card');
    if (!card) return;
    const focusable = Array.from(
      card.querySelectorAll<HTMLElement>('button, input, select, textarea, a[href]'),
    ).filter((el) => !el.hasAttribute('disabled') && el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  money(amount: number): string {
    return `₹${new Intl.NumberFormat('en-IN').format(amount)}`;
  }

  stayLength(item: HolidayPackage): { days: number; nights: number } {
    return { days: item.days, nights: item.nights };
  }

  duration(item: HolidayPackage): string {
    const { days, nights } = this.stayLength(item);
    return `${days} ${days === 1 ? 'Day' : 'Days'} / ${nights} ${nights === 1 ? 'Night' : 'Nights'}`;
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
    if (!year || !month || !day) return iso;
    return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
      .format(new Date(year, month - 1, day));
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
    this.lastFocused = document.activeElement as HTMLElement | null;
    this.submitted.set(false);
    this.popupBlocked.set(false);
    this.sentNote.set('');
    this.bookingOpen.set(true);
    document.documentElement.style.overflow = 'hidden';
    setTimeout(() => document.getElementById('booking-name')?.focus(), 50);
  }

  /** Book buttons open the enquiry modal (previously they bypassed it). */
  bookPackage(): void {
    this.openBooking();
  }

  closeBooking(): void {
    if (!this.bookingOpen()) return;
    this.bookingOpen.set(false);
    document.documentElement.style.overflow = '';
    this.lastFocused?.focus?.();
  }

  keepPhone(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = normalizeIndianPhone(input.value);
    if (input.value !== digits) input.value = digits;
    this.phone.set(digits);
  }

  changeCount(kind: 'adults' | 'children', delta: number): void {
    if (kind === 'adults') this.adults.set(Math.min(12, Math.max(1, this.adults() + delta)));
    else this.children.set(Math.min(12, Math.max(0, this.children() + delta)));
  }

  toggleSave(title: string): void {
    this.saved.update((list) => (list.includes(title) ? list.filter((item) => item !== title) : [...list, title]));
  }

  errorText(field: 'name' | 'phone'): string {
    if (!this.submitted()) return '';
    if (field === 'name' && this.fullName().trim().length < 2) return 'Enter your full name.';
    if (field === 'phone' && !isValidIndianMobile(this.phone())) {
      return 'Enter a valid 10-digit Indian mobile number.';
    }
    return '';
  }

  chat(): void {
    const pkg = this.item();
    const text = pkg
      ? `Dear Novaris Travel, I would like to enquire about the *${pkg.title}* package (${this.duration(pkg)}, starting from ${this.money(pkg.price)} per person). Travel dates: ${this.travelDateLabel(pkg)}. Travellers: ${this.travellerLabel(pkg)}. Kindly share availability and inclusions.`
      : 'Dear Novaris Travel, I would like to enquire about a holiday package.';
    this.fallbackUrl = whatsAppUrl(text);
    this.popupBlocked.set(!openWhatsApp(text));
  }

  confirmEnquiry(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    this.fullName.set(this.fullName().trim());
    this.notes.set(this.notes().trim());
    if (this.errorText('name')) {
      document.getElementById('booking-name')?.focus();
      return;
    }
    if (this.errorText('phone')) {
      document.getElementById('booking-phone')?.focus();
      return;
    }
    const pkg = this.item();
    if (!pkg) return;
    const trip = this.searchTrip();
    const lines = [
      'Dear Novaris Travel,',
      '',
      'I would like to enquire about the package below and request your confirmation of availability and final quote.',
      '',
      `*Package:* ${pkg.title} (${pkg.places})`,
      `*Duration:* ${this.duration(pkg)}`,
      `*Starting from:* ${this.money(pkg.price)} per person (twin sharing)`,
      trip?.type ? `*Category:* ${trip.type}` : '',
      `*Travel dates:* ${this.travelDateLabel(pkg)}`,
      `*Preferred month:* ${this.month()}`,
      `*Travellers:* ${this.adults()} adult(s)${this.children() ? ` + ${this.children()} child(ren) (child estimated at 50% of per-person price)` : ''}`,
      `*Stay preference:* ${this.stay()}`,
      ...this.selectedAddons().map((a) => `*Add-on:* ${a.title} — ${this.money(a.price)} (${a.unit}, subject to availability)`),
      `*Estimated total:* ${this.money(this.totalEstimate())} (starting-from estimate on twin-sharing basis; GST/taxes as applicable confirmed in the quote)`,
      `*Name:* ${this.fullName()}`,
      `*Phone:* +91 ${this.phone()}`,
      this.notes() ? `*Special requests:* ${this.notes()}` : '',
      this.whatsappOptIn() ? '*Please send the itinerary and quote on WhatsApp.*' : '',
      '',
      'Kindly confirm availability and advise on the next steps.',
      '',
      'With kind regards',
    ].filter(Boolean);
    const text = lines.join('\n');
    this.fallbackUrl = whatsAppUrl(text);
    const opened = openWhatsApp(text);
    this.popupBlocked.set(!opened);
    this.sentNote.set(
      opened
        ? 'WhatsApp opened with your enquiry — press Send there to reach Novaris Travel. Nothing is booked until Novaris confirms your quote.'
        : '',
    );
  }
}
