import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HOLIDAY_PACKAGES, HolidayPackage } from '../data/holiday-packages';
import { PackageScopeService } from '../data/package-scope.service';
import { openWhatsApp } from '../../../shared/contact-utils';

export type { HolidayPackage };

@Component({
  selector: 'app-packages-catalog',
  standalone: true,
  imports: [NgTemplateOutlet, RouterLink],
  templateUrl: './packages-catalog.component.html',
  styleUrl: './packages-catalog.component.scss',
})
export class PackagesCatalogComponent {
  private readonly packageScope = inject(PackageScopeService);

  readonly allTripTypes = [
    { id: 'all', label: 'All' },
    { id: 'honeymoon', label: 'Honeymoon' },
    { id: 'family', label: 'Family' },
    { id: 'adventure', label: 'Adventure' },
    { id: 'budget', label: 'Budget' },
    { id: 'group', label: 'Group Tours' },
    { id: 'pilgrimage', label: 'Pilgrimage' },
  ];

  readonly packages: HolidayPackage[] = HOLIDAY_PACKAGES;

  readonly trip = signal('all');
  readonly query = signal('');
  readonly filtersOpen = signal(true);
  readonly sort = signal('recommended');
  readonly saved = signal<string[]>([]);
  readonly popupBlocked = signal(false);

  constructor() {
    // ?trip=honeymoon etc. from hero chips / links.
    effect(() => {
      const requested = this.packageScope.tripType();
      untracked(() => { if (requested && requested !== this.trip()) this.trip.set(requested); });
    });
    // A category with no packages in the current region falls back to All,
    // without wiping the text search or sort.
    effect(() => {
      const available = this.tripTypes().map((t) => t.id);
      untracked(() => { if (!available.includes(this.trip())) this.trip.set('all'); });
    });
  }

  private regionKey(): 'domestic' | 'international' {
    return this.packageScope.region() === 'International' ? 'international' : 'domestic';
  }

  /** Only categories that actually have packages in the current region. */
  readonly tripTypes = computed(() => {
    const region = this.regionKey();
    return this.allTripTypes.filter(
      (type) => type.id === 'all'
        || this.packages.some((item) => (item.region ?? 'domestic') === region && item.types.includes(type.id)),
    );
  });

  private matchesQuery(item: HolidayPackage, tokens: string[]): boolean {
    if (!tokens.length) return true;
    const haystack = [
      item.title, item.places, item.location, item.tagline, item.badge,
      item.hotel, item.meals, item.transfer, item.tripLabel, ...item.types,
    ].join(' ').toLowerCase();
    return tokens.every((token) => haystack.includes(token));
  }

  private queryTokens(): string[] {
    return this.query().trim().toLowerCase().split(/\s+/).filter(Boolean);
  }

  readonly visible = computed(() => {
    const trip = this.trip();
    const region = this.regionKey();
    const tokens = this.queryTokens();
    let list = this.packages.filter(
      (item) => (item.region ?? 'domestic') === region
        && (trip === 'all' || item.types.includes(trip))
        && this.matchesQuery(item, tokens),
    );
    const sort = this.sort();
    if (sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    else if (sort === 'duration') list = [...list].sort((a, b) => b.nights - a.nights);
    return list;
  });

  /** Matches in the other region, so a cross-region search can offer a switch. */
  readonly crossRegion = computed(() => {
    const tokens = this.queryTokens();
    if (!tokens.length) return null;
    const other = this.regionKey() === 'domestic' ? 'international' : 'domestic';
    const count = this.packages.filter(
      (item) => (item.region ?? 'domestic') === other && this.matchesQuery(item, tokens),
    ).length;
    return count ? { count, label: other === 'international' ? 'International' : 'Domestic' } : null;
  });

  switchRegion(): void {
    const hint = this.crossRegion();
    if (hint) this.packageScope.region.set(hint.label as 'Domestic' | 'International');
  }

  setTrip(id: string): void {
    this.trip.set(id);
    this.packageScope.tripType.set(id);
  }

  resetFilters(): void {
    this.setTrip('all');
    this.query.set('');
    this.sort.set('recommended');
  }

  /** Carry the searched dates/travellers into the detail page estimate. */
  detailQueryParams(): Record<string, string> | null {
    const ctx = this.packageScope.searchContext();
    if (!ctx) return null;
    const params: Record<string, string> = {};
    if (ctx.type) params['type'] = ctx.type;
    if (ctx.from) params['from'] = ctx.from;
    if (ctx.to) params['to'] = ctx.to;
    if (ctx.travellers) params['travellers'] = ctx.travellers;
    return Object.keys(params).length ? params : null;
  }

  duration(item: HolidayPackage): string {
    return `${item.nights} Nights / ${item.days} Days`;
  }

  price(amount: number): string {
    return `₹${new Intl.NumberFormat('en-IN').format(amount)}`;
  }

  isSaved(id: string): boolean {
    return this.saved().includes(id);
  }

  toggleSave(id: string): void {
    this.saved.update((list) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]));
  }

  enquire(item: HolidayPackage): void {
    const ctx = this.packageScope.searchContext();
    const text = [
      'Dear Novaris Travel,',
      '',
      `I would like to enquire about the *${item.title}* package.`,
      '',
      `*Region:* ${(item.region ?? 'domestic') === 'international' ? 'International' : 'Domestic'}`,
      `*Duration:* ${this.duration(item)}`,
      `*Starting from:* ${this.price(item.price)} per person (twin sharing)`,
      ctx?.from ? `*Travel dates:* ${ctx.from}${ctx.to ? ` to ${ctx.to}` : ''}` : '',
      ctx?.travellers ? `*Travellers:* ${ctx.travellers}` : '',
      '',
      'Kindly share the available dates and the inclusions.',
      '',
      'With kind regards',
    ].filter(Boolean).join('\n');
    this.popupBlocked.set(!openWhatsApp(text));
  }
}
