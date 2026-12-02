import { Component } from '@angular/core';
import { PackagesBannerComponent } from './banner/packages-banner.component';
import { PackagesCatalogComponent } from './catalog/packages-catalog.component';
import { PackagesCustomComponent } from './custom/packages-custom.component';
import { PackagesNotesComponent } from './notes/packages-notes.component';
import { PackagesValuesComponent } from './values/packages-values.component';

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
export class PackagesComponent {}
