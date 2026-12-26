import { Component, HostListener, Input, OnInit, effect, inject, signal, untracked } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { packageIdForDestination } from '../packages/data/holiday-packages';
import { PackageScopeService } from '../packages/data/package-scope.service';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss',
})
export class HeroComponent implements OnInit {
  /** Renders only the package search form, for the packages screen. */
  @Input() embedded = false;

  private readonly fb = inject(FormBuilder);
  private readonly packageScope = inject(PackageScopeService);
  private readonly router = inject(Router);

  readonly searchMessage = signal<string | null>(null);
  readonly skyTheme = signal<'sunny' | 'rain' | 'sunset' | 'night'>(this.themeForHour(new Date().getHours()));
  private skyManual = false;
  readonly rainDrops = Array.from({ length: 48 }, (_, i) => ({
    left: (i * 37) % 100,
    delay: ((i * 53) % 90) / 100,
    duration: 0.65 + ((i * 29) % 40) / 100,
  }));
  readonly stars = Array.from({ length: 42 }, (_, i) => ({
    left: (i * 41) % 100,
    top: (i * 23) % 62,
    delay: ((i * 31) % 30) / 10,
  }));

  private themeForHour(hour: number): 'sunny' | 'sunset' | 'night' {
    if (hour >= 6 && hour < 16) return 'sunny';
    if (hour >= 16 && hour < 19) return 'sunset';
    return 'night';
  }

  /** Live Chennai weather in the background; never blocks render, fails silently. */
  private loadLiveWeather(): void {
    if (this.embedded || typeof fetch === 'undefined') return;
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=13.0827&longitude=80.2707&current=weather_code,is_day&timezone=Asia%2FKolkata';
    fetch(url)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || this.skyManual) return;
        const code = Number(data?.current?.weather_code ?? -1);
        const isRain = (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95;
        if (isRain) this.skyTheme.set('rain');
      })
      .catch(() => undefined);
  }

  readonly services = [
    { label: 'Flight\nTickets', icon: 'flight' },
    { label: 'Hotel\nBookings', icon: 'hotel' },
    { label: 'Holiday\nPackages', icon: 'holiday' },
    { label: 'Visa\nAssistance', icon: 'visa' },
    { label: 'Honeymoon\nPackages', icon: 'honeymoon' },
    { label: 'Corporate\nTravel', icon: 'corporate' },
  ] as const;

  readonly domesticDestinations = [
    'Kerala',
    'Kashmir',
    'Goa',
    'Andaman Island',
    'Himachal Pradesh',
    'Rajasthan Royal',
    'Ooty & Coorg',
  ];

  readonly internationalDestinations = [
    'Dubai',
    'Thailand',
    'Singapore & Malaysia',
    'Bali',
    'Vietnam',
    'Maldives',
    'Mauritius',
    'Azerbaijan & Georgia',
    'Sri Lanka',
  ];

  readonly destinationIcons: Record<string, string> = {
    Kerala: 'boat',
    Kashmir: 'mountain',
    Goa: 'beach',
    'Andaman Island': 'island',
    'Himachal Pradesh': 'peak',
    'Rajasthan Royal': 'palace',
    'Ooty & Coorg': 'leaf',
    Dubai: 'tower',
    'Singapore & Malaysia': 'city',
    Thailand: 'temple',
    Vietnam: 'lantern',
    Bali: 'flower',
    'Sri Lanka': 'tea',
    Mauritius: 'palm',
    Maldives: 'villa',
    'Azerbaijan & Georgia': 'peaks',
  };

  readonly travellerOptions = [
    { label: 'Solo Traveller', icon: 'solo' },
    { label: 'Couple (2 Adults)', icon: 'couple' },
    { label: 'Family', icon: 'family' },
    { label: 'Friends', icon: 'friends' },
    { label: 'Corporate', icon: 'corporate' },
  ];

  readonly weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  readonly calendarOpen = signal(false);
  readonly openMenu = signal<'destination' | 'travellers' | null>(null);
  readonly destinationQuery = signal('');
  readonly travellerQuery = signal('');
  readonly partyCount = signal(0);
  readonly viewYear = signal(new Date().getFullYear());
  readonly viewMonth = signal(new Date().getMonth());
  private rangeStart: string | null = null;

  readonly searchForm = this.fb.nonNullable.group({
    packageType: 'Domestic',
    destination: '',
    dateFrom: this.isoOffset(0),
    dateTo: this.isoOffset(7),
    travellers: 'Couple (2 Adults)',
  });

  constructor() {
    // Embedded hero (packages page) follows the shared scope: a region switch
    // from the catalog hint or a ?type= link must not be reset on mount.
    effect(() => {
      const region = this.packageScope.region();
      if (!this.embedded) return;
      untracked(() => {
        if (this.searchForm.controls.packageType.value !== region) {
          this.searchForm.controls.packageType.setValue(region);
          const current = this.searchForm.controls.destination.value;
          if (current && !this.destinations.includes(current)) {
            this.searchForm.controls.destination.setValue('');
          }
        }
      });
    });
  }

  private isoOffset(days: number): string {
    const date = new Date();
    date.setDate(date.getDate() + days);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
  }

  get destinations(): readonly string[] {
    return this.searchForm.controls.packageType.value === 'International'
      ? this.internationalDestinations
      : this.domesticDestinations;
  }

  get destinationHint(): string {
    return this.searchForm.controls.packageType.value === 'International'
      ? 'Dubai, Bali, Thailand...'
      : 'Kerala, Goa, Kashmir...';
  }

  get filteredDestinations(): readonly string[] {
    return this.matchingOptions(this.destinations, this.destinationQuery());
  }

  get filteredTravellers(): readonly { label: string; icon: string }[] {
    const term = this.travellerQuery().trim().toLowerCase();
    if (!term) {
      return this.travellerOptions;
    }
    return this.travellerOptions.filter((option) => option.label.toLowerCase().includes(term));
  }

  get travellerDisplay(): string {
    const kind = this.searchForm.controls.travellers.value;
    if (this.asksCount && this.partyCount() > 0) {
      return `${kind} (${this.partyCount()})`;
    }
    return kind;
  }

  get asksCount(): boolean {
    return this.searchForm.controls.travellers.value === 'Family'
      || this.searchForm.controls.travellers.value === 'Friends'
      || this.searchForm.controls.travellers.value === 'Corporate';
  }

  get countLabel(): string {
    const kind = this.searchForm.controls.travellers.value;
    if (kind === 'Family') {
      return 'Number of family members';
    }
    if (kind === 'Friends') {
      return 'Number of friends';
    }
    return 'Number of persons';
  }

  private matchingOptions(options: readonly string[], query: string): readonly string[] {
    const term = query.trim().toLowerCase();
    if (!term) {
      return options;
    }
    return options.filter((option) => option.toLowerCase().includes(term));
  }

  ngOnInit(): void {
    setTimeout(() => this.loadLiveWeather(), 600);
    const today = this.todayIso();
    if (this.searchForm.controls.dateFrom.value < today) {
      this.searchForm.controls.dateFrom.setValue(today);
    }
    if (this.searchForm.controls.dateTo.value < this.searchForm.controls.dateFrom.value) {
      this.searchForm.controls.dateTo.setValue(this.searchForm.controls.dateFrom.value);
    }
    if (this.embedded) {
      const region = this.packageScope.region();
      this.searchForm.controls.packageType.setValue(region);
      const ctx = this.packageScope.searchContext();
      if (ctx) {
        if (ctx.from) this.searchForm.controls.dateFrom.setValue(ctx.from);
        if (ctx.to) this.searchForm.controls.dateTo.setValue(ctx.to);
        if (ctx.destination && this.destinations.includes(ctx.destination)) {
          this.searchForm.controls.destination.setValue(ctx.destination);
        }
        if (ctx.travellers) this.applyTravellerLabel(ctx.travellers);
      }
    }
  }

  setPackageType(type: 'Domestic' | 'International'): void {
    this.searchMessage.set(null);
    this.searchForm.controls.packageType.setValue(type);
    this.destinationQuery.set('');
    const current = this.searchForm.controls.destination.value;
    if (current && !this.destinations.includes(current)) {
      this.searchForm.controls.destination.setValue('');
    }
    if (this.embedded) {
      this.packageScope.region.set(type);
    }
  }

  get monthLabel(): string {
    return new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(
      new Date(this.viewYear(), this.viewMonth(), 1),
    );
  }

  get canShowPreviousMonth(): boolean {
    const today = new Date();
    return this.viewYear() * 12 + this.viewMonth() > today.getFullYear() * 12 + today.getMonth();
  }

  get calendarCells(): { iso: string; day: number; inMonth: boolean; past: boolean }[] {
    const first = new Date(this.viewYear(), this.viewMonth(), 1);
    const start = new Date(first);
    start.setDate(1 - first.getDay());
    const today = this.todayIso();
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const iso = `${date.getFullYear()}-${month}-${day}`;
      return {
        iso,
        day: date.getDate(),
        inMonth: date.getMonth() === this.viewMonth(),
        past: iso < today,
      };
    });
  }

  private todayIso(): string {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
  }

  @HostListener('document:click')
  closePopovers(): void {
    this.calendarOpen.set(false);
    this.rangeStart = null;
    this.openMenu.set(null);
  }

  @HostListener('document:keydown.escape')
  closeOnEscape(): void {
    this.closePopovers();
  }

  toggleMenu(event: Event, menu: 'destination' | 'travellers'): void {
    event.stopPropagation();
    const next = this.openMenu() === menu ? null : menu;
    this.openMenu.set(next);
    this.calendarOpen.set(false);
    this.rangeStart = null;
    if (next === 'destination') {
      this.destinationQuery.set('');
      (event.currentTarget as HTMLElement)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    if (next === 'travellers') {
      this.travellerQuery.set('');
    }
  }

  onDestinationQuery(value: string): void {
    this.destinationQuery.set(value);
  }

  onDestinationSearchKey(event: KeyboardEvent): void {
    if (event.key !== 'Enter') {
      return;
    }
    event.preventDefault();
    const best = this.bestDestinationMatch(this.destinationQuery());
    if (best) {
      this.chooseDestination(event, best.place);
    } else if (this.destinationQuery().trim()) {
      this.searchMessage.set(`No destination matches "${this.destinationQuery().trim()}". Pick one from the list.`);
    }
  }

  chooseDestination(event: Event, place: string): void {
    event.stopPropagation();
    this.searchForm.controls.destination.setValue(place);
    this.destinationQuery.set('');
    this.openMenu.set(null);
  }

  onTravellerQuery(value: string): void {
    this.travellerQuery.set(value);
  }

  onTravellerSearchKey(event: KeyboardEvent): void {
    if (event.key !== 'Enter') {
      return;
    }
    event.preventDefault();
    if (this.filteredTravellers.length === 1) {
      this.chooseTravellers(event, this.filteredTravellers[0].label);
    }
  }

  chooseTravellers(event: Event, option: string): void {
    event.stopPropagation();
    const previous = this.searchForm.controls.travellers.value;
    this.searchForm.controls.travellers.setValue(option);
    this.travellerQuery.set('');
    if (option === 'Family' || option === 'Friends' || option === 'Corporate') {
      if (previous !== option) {
        this.partyCount.set(option === 'Corporate' ? 5 : 3);
      }
      return;
    }
    this.partyCount.set(0);
    this.openMenu.set(null);
  }

  changeParty(event: Event, amount: number): void {
    event.preventDefault();
    event.stopPropagation();
    const next = Math.min(99, Math.max(1, this.partyCount() + amount));
    this.partyCount.set(next);
  }

  toggleCalendar(event: Event): void {
    event.stopPropagation();
    const opening = !this.calendarOpen();
    this.calendarOpen.set(opening);
    this.openMenu.set(null);
    this.rangeStart = null;
    if (opening) {
      const [year, month] = this.searchForm.controls.dateFrom.value.split('-').map(Number);
      this.viewYear.set(year);
      this.viewMonth.set(month - 1);
    }
  }

  shiftMonth(event: Event, amount: number): void {
    event.stopPropagation();
    if (amount < 0 && !this.canShowPreviousMonth) {
      return;
    }
    const next = new Date(this.viewYear(), this.viewMonth() + amount, 1);
    this.viewYear.set(next.getFullYear());
    this.viewMonth.set(next.getMonth());
  }

  selectCalendarDate(event: Event, iso: string): void {
    event.stopPropagation();
    if (iso < this.todayIso()) {
      return;
    }
    if (!this.rangeStart) {
      this.rangeStart = iso;
      this.searchForm.controls.dateFrom.setValue(iso);
      this.searchForm.controls.dateTo.setValue(iso);
      return;
    }
    const start = this.rangeStart <= iso ? this.rangeStart : iso;
    const end = this.rangeStart <= iso ? iso : this.rangeStart;
    this.searchForm.controls.dateFrom.setValue(start);
    this.searchForm.controls.dateTo.setValue(end);
    this.rangeStart = null;
    this.calendarOpen.set(false);
  }

  rangeClass(iso: string): string {
    const from = this.searchForm.controls.dateFrom.value;
    const to = this.searchForm.controls.dateTo.value;
    if (iso === from && iso === to) {
      return 'is-single';
    }
    if (iso === from) {
      return 'is-start';
    }
    if (iso === to) {
      return 'is-end';
    }
    if (from && to && iso > from && iso < to) {
      return 'is-between';
    }
    return '';
  }

  formatDate(iso: string): string {
    if (!iso) {
      return 'Select date';
    }
    const [year, month, day] = iso.split('-').map(Number);
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(year, month - 1, day));
  }

  openService(icon: string): void {
    const type = this.searchForm.controls.packageType.value;
    if (icon === 'holiday') {
      void this.router.navigate(['/packages'], { queryParams: { type } });
    } else if (icon === 'honeymoon') {
      void this.router.navigate(['/packages'], { queryParams: { type, trip: 'honeymoon' } });
    } else {
      const service: Record<string, string> = {
        flight: 'flight-tickets',
        hotel: 'hotel-bookings',
        visa: 'visa-assistance',
        corporate: 'corporate-travel',
      };
      void this.router.navigate(['/contact'], {
        queryParams: { service: service[icon] ?? icon },
        fragment: 'enquiry-form',
      });
    }
  }

  /** Best typed-destination match across both regions (exact > prefix > contains > token). */
  private bestDestinationMatch(query: string): { place: string; type: 'Domestic' | 'International' } | null {
    const term = query.trim().toLowerCase();
    if (!term) return null;
    const pools: { place: string; type: 'Domestic' | 'International' }[] = [
      ...this.domesticDestinations.map((place) => ({ place, type: 'Domestic' as const })),
      ...this.internationalDestinations.map((place) => ({ place, type: 'International' as const })),
    ];
    const score = (place: string): number => {
      const name = place.toLowerCase();
      if (name === term) return 4;
      if (name.startsWith(term)) return 3;
      if (name.includes(term)) return 2;
      const tokens = term.split(/\s+/).filter(Boolean);
      return tokens.every((t) => name.includes(t)) ? 1 : 0;
    };
    const ranked = pools
      .map((entry) => ({ ...entry, score: score(entry.place) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.place.length - b.place.length);
    return ranked[0] ?? null;
  }

  private applyTravellerLabel(label: string): void {
    const option = this.travellerOptions.find((o) => label.startsWith(o.label));
    if (!option) return;
    this.searchForm.controls.travellers.setValue(option.label);
    const count = label.match(/\((\d+)\)/);
    this.partyCount.set(count ? Number(count[1]) : 0);
  }

  onSearch(): void {
    this.searchMessage.set(null);
    // Commit a typed-but-not-picked destination to its best match, or explain.
    const typed = this.destinationQuery().trim();
    if (typed && typed !== this.searchForm.controls.destination.value) {
      const best = this.bestDestinationMatch(typed);
      if (!best) {
        this.searchMessage.set(`No destination matches "${typed}". Pick one from the list or clear the search.`);
        this.openMenu.set('destination');
        return;
      }
      if (best.type !== this.searchForm.controls.packageType.value) {
        this.setPackageType(best.type);
      }
      this.searchForm.controls.destination.setValue(best.place);
      this.destinationQuery.set('');
    }
    const value = this.searchForm.getRawValue();
    const queryParams = {
      type: value.packageType,
      destination: value.destination || undefined,
      from: value.dateFrom,
      to: value.dateTo,
      travellers: this.travellerDisplay,
    };
    this.packageScope.region.set(value.packageType === 'International' ? 'International' : 'Domestic');
    this.packageScope.searchContext.set({
      type: value.packageType,
      from: value.dateFrom,
      to: value.dateTo,
      travellers: this.travellerDisplay,
      destination: value.destination,
    });
    const id = packageIdForDestination(value.destination);
    void this.router.navigate(id ? ['/packages', id] : ['/packages'], { queryParams });
  }
}
