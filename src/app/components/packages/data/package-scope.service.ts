import { Injectable, signal } from '@angular/core';

export type PackageScope = 'Domestic' | 'International';

export interface PackageSearchContext {
  type: string;
  from: string;
  to: string;
  travellers: string;
  destination: string;
}

@Injectable({ providedIn: 'root' })
export class PackageScopeService {
  readonly region = signal<PackageScope>('Domestic');
  /** Trip-type filter requested via ?trip= (e.g. honeymoon chip); 'all' = no filter. */
  readonly tripType = signal<string>('all');
  /** Last hero search, so catalog enquiries and detail estimates keep dates/travellers. */
  readonly searchContext = signal<PackageSearchContext | null>(null);
}
