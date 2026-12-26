import { Component, HostListener, Input, OnInit, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TravelApiService } from '../../core/services/travel-api.service';
import { packageIdForDestination } from '../packages/data/holiday-packages';
import { PackageScopeService } from '../packages/data/package-scope.service';
import { HERO_MEDIA } from '../../shared/data';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss',
})
export class HeroComponent implements OnInit {
  /** Renders only the package search form, for the packages screen. */
  @Input() embedded = false;

  private readonly fb = inject(FormBuilder);
  private readonly travelApi = inject(TravelApiService);
  private readonly packageScope = inject(PackageScopeService);
  private readonly router = inject(Router);

  readonly searchMessage = signal<string | null>(null);
  readonly skyTheme = signal<'sunny' | 'rain' | 'sunset' | 'night'>(this.themeForHour(new Date().getHours()));
  private skyManual = false;
  readonly skyOptions = [
    { id: 'sunny', label: 'Sunny', icon: '☀' },
    { id: 'rain', label: 'Rain', icon: '🌧' },
    { id: 'sunset', label: 'Sunset', icon: '🌇' },
    { id: 'night', label: 'Night', icon: '🌙' },
  ] as const;
  readonly cloudWords = [
    { name: 'Kerala', id: 'kerala', cls: 'cw-1' },
    { name: 'Maldives', id: 'maldives', cls: 'cw-2' },
    { name: 'Dubai', id: 'dubai', cls: 'cw-3' },
    { name: 'Bali', id: 'bali', cls: 'cw-4' },
    { name: 'Thailand', id: 'thailand', cls: 'cw-5' },
  ] as const;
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

  setSkyTheme(theme: 'sunny' | 'rain' | 'sunset' | 'night'): void {
    this.skyManual = true;
    this.skyTheme.set(theme);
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

  readonly heroMedia = toSignal(this.travelApi.getHeroMedia(), { initialValue: HERO_MEDIA });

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
  readonly viewYear = signal(2026);
  readonly viewMonth = signal(11);
  private rangeStart: string | null = null;

  readonly searchForm = this.fb.nonNullable.group({
    packageType: 'Domestic',
    destination: '',
    dateFrom: '2026-12-20',
    dateTo: '2027-01-10',
    travellers: 'Couple (2 Adults)',
  });

  get destinations(): readonly string[] {
    return this.searchForm.controls.packageType.value === 'International'
      ? this.internationalDestinations
      : this.domesticDestinations;
  }

  get destinationHint(): string {
    return this.searchForm.controls.packageType.value === 'International'
      ? 'Search destination (e.g., Dubai, Bali...)'
      : 'Search destination (e.g., Kerala, Goa...)';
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
      const type = this.searchForm.controls.packageType.value;
      this.packageScope.region.set(type === 'International' ? 'International' : 'Domestic');
    }
  }

  setPackageType(type: 'Domestic' | 'International'): void {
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
    return this.viewYear() > today.getFullYear() || this.viewMonth() > today.getMonth();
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
    if (this.filteredDestinations.length === 1) {
      this.chooseDestination(event, this.filteredDestinations[0]);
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
    if (icon === 'holiday' || icon === 'honeymoon') {
      void this.router.navigate(['/packages']);
    } else {
      void this.router.navigate(['/contact'], { fragment: 'enquiry-form' });
    }
  }

  onSearch(): void {
    const value = this.searchForm.getRawValue();
    const queryParams = {
      type: value.packageType,
      from: value.dateFrom,
      to: value.dateTo,
      travellers: this.travellerDisplay,
    };
    const id = packageIdForDestination(value.destination);
    void this.router.navigate(id ? ['/packages', id] : ['/packages'], { queryParams });
  }
}