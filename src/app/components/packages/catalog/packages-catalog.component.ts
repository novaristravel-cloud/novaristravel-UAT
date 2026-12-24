import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HOLIDAY_PACKAGES, HolidayPackage, packageOffer } from '../data/holiday-packages';
import { PackageScopeService } from '../data/package-scope.service';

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

  readonly tripTypes = [
    { id: 'all', label: 'All' },
    { id: 'honeymoon', label: 'Honeymoon ♡' },
    { id: 'family', label: 'Family 👨‍👩‍👧' },
    { id: 'adventure', label: 'Adventure ⛰' },
    { id: 'budget', label: 'Budget 💰' },
    { id: 'group', label: 'Group Tours' },
    { id: 'pilgrimage', label: 'Pilgrimage 🏛' },
  ];

  readonly packages: HolidayPackage[] = HOLIDAY_PACKAGES;

  readonly trip = signal('all');
  readonly query = signal('');
  readonly filtersOpen = signal(true);

  constructor() {
    let first = true;
    effect(() => {
      this.packageScope.region();
      if (first) { first = false; return; }
      this.trip.set('all');
      this.query.set('');
    });
  }

  resetFilters(): void { this.trip.set('all'); this.query.set(''); this.sort.set('recommended'); }
  readonly sort = signal('recommended');
  readonly saved = signal<string[]>([]);

  readonly visible = computed(() => {
    const trip = this.trip();
    const region = this.packageScope.region() === 'International' ? 'international' : 'domestic';
    const q = this.query().trim().toLowerCase();
    let list = this.packages.filter(
      (item) => (item.region ?? 'domestic') === region && (trip === 'all' || item.types.includes(trip))
        && (!q || `${item.title} ${item.places} ${item.location}`.toLowerCase().includes(q)),
    );
    const sort = this.sort();
    if (sort === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sort === 'duration') {
      list = [...list].sort((a, b) => b.nights - a.nights);
    }
    return list;
  });

  duration(item: HolidayPackage): string {
    return `${item.nights} Nights / ${item.days} Days`;
  }

  price(amount: number): string {
    return `₹${new Intl.NumberFormat('en-IN').format(amount)}`;
  }

  originalPrice(amount: number): number {
    return packageOffer(amount).original;
  }

  discount(amount: number): number {
    return packageOffer(amount).off;
  }

  isSaved(id: string): boolean {
    return this.saved().includes(id);
  }

  toggleSave(id: string): void {
    this.saved.update((list) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]));
  }

  enquire(item: HolidayPackage): void {
    const text = [
      'Dear Novaris Travel,',
      '',
      `I would like to enquire about the *${item.title}* package.`,
      '',
      `*Duration:* ${this.duration(item)}`,
      `*Fare:* ${this.price(item.price)} per person`,
      '',
      'Kindly share the available dates and the inclusions.',
      '',
      'With kind regards',
    ].join('\n');
    window.open(`https://wa.me/919600089904?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  }
}
