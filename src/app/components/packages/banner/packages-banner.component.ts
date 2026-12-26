import { Component, inject } from '@angular/core';
import { PackageScopeService } from '../data/package-scope.service';
import { HeroComponent } from '../../hero/hero.component';

@Component({
  selector: 'app-packages-banner',
  standalone: true,
  imports: [HeroComponent],
  templateUrl: './packages-banner.component.html',
  styleUrl: './packages-banner.component.scss',
})
export class PackagesBannerComponent {
  readonly scope = inject(PackageScopeService);
  readonly features = [
    { label: 'Scenic Escapes', icon: 'mountain' },
    { label: 'Nature & Culture', icon: 'leaf' },
    { label: 'Curated Itineraries', icon: 'route' },
    { label: 'Hassle-free Travel', icon: 'shield' },
  ] as const;
}
