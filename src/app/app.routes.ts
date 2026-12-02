import { Routes } from '@angular/router';
import { AboutComponent } from './components/about/about.component';
import { ContactComponent } from './components/contact/contact.component';
import { HomeComponent } from './components/home/home.component';
import { PackageDetailComponent } from './components/packages/detail/package-detail.component';
import { PackagesComponent } from './components/packages/packages.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'about', component: AboutComponent },
  { path: 'contact', component: ContactComponent },
  { path: 'packages/:id', component: PackageDetailComponent },
  { path: 'packages', component: PackagesComponent },
];
