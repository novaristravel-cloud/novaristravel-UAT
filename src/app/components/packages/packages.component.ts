import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { PackagesBannerComponent } from './banner/packages-banner.component';
import { PackagesCatalogComponent } from './catalog/packages-catalog.component';
import { PackagesCustomComponent } from './custom/packages-custom.component';
import { PackagesNotesComponent } from './notes/packages-notes.component';
import { PackagesValuesComponent } from './values/packages-values.component';
import { PackageScopeService } from './data/package-scope.service';

@Component({
  selector: 'app-packages',
  standalone: true,
  imports: [
    PackagesBannerComponent,
    PackagesCatalogComponent,
    PackagesValuesComponent,
    PackagesCustomComponent,
    PackagesNotesComponent,
  ],
  templateUrl: './packages.component.html',
  styleUrl: './packages.component.scss',
})
export class PackagesComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly scope = inject(PackageScopeService);

  constructor() {
    // Hero / CTA searches arrive as query params; honour region, trip filter
    // and the searched dates/travellers instead of resetting to Domestic.
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((query) => {
      const type = query.get('type');
      if (type && /international/i.test(type)) this.scope.region.set('International');
      else if (type && /domestic/i.test(type)) this.scope.region.set('Domestic');
      const trip = query.get('trip') ?? query.get('category');
      if (trip) this.scope.tripType.set(trip.toLowerCase());
      const from = query.get('from') ?? '';
      const to = query.get('to') ?? '';
      const travellers = query.get('travellers') ?? '';
      const destination = query.get('destination') ?? '';
      if (type || from || to || travellers || destination) {
        this.scope.searchContext.set({ type: type ?? this.scope.region(), from, to, travellers, destination });
      }
    });
  }
}
