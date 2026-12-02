import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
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
  readonly sort = signal('recommended');
  readonly saved = signal<string[]>([]);

  readonly visible = computed(() => {
    const trip = this.trip();
    const region = this.packageScope.region() === 'International' ? 'international' : 'domestic';
    let list = this.packages.filter(
      (item) => (item.region ?? 'domestic') === region && (trip === 'all' || item.types.includes(trip)),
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

  readonly splitLayout = computed(() => this.trip() === 'all' && this.sort() === 'recommended');

  readonly internationalGrid = computed(
    () => this.packageScope.region() === 'International' && this.splitLayout(),
  );

  readonly primary = computed(() => (this.splitLayout() ? this.visible().slice(0, 4) : this.visible()));

  readonly secondary = computed(() => (this.splitLayout() ? this.visible().slice(4) : []));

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
    const text = `Hi, I want to enquire about the ${item.title} package (${this.duration(item)}, from ${this.price(item.price)} per person).`;
    window.open(`https://wa.me/919600089904?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  }
}
