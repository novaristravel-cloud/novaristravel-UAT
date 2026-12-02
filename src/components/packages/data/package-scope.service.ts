import { Injectable, signal } from '@angular/core';

export type PackageScope = 'Domestic' | 'International';

@Injectable({ providedIn: 'root' })
export class PackageScopeService {
  readonly region = signal<PackageScope>('Domestic');
}
