import { Routes } from '@angular/router';
import { AboutComponent } from './components/about/about.component';
import { ContactComponent } from './components/contact/contact.component';
import { FaqComponent } from './components/faq/faq.component';
import { HomeComponent } from './components/home/home.component';
import { NotFoundComponent } from './components/not-found/not-found.component';
import { PackageDetailComponent } from './components/packages/detail/package-detail.component';
import { PackagesComponent } from './components/packages/packages.component';
import { PolicyComponent } from './components/policy/policy.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, data: { title: 'Novaris Travel — Holiday Packages from Chennai' } },
  { path: 'about', component: AboutComponent, data: { title: 'About Novaris Travel' } },
  { path: 'contact', component: ContactComponent, data: { title: 'Contact Novaris Travel' } },
  { path: 'packages/:id', component: PackageDetailComponent },
  { path: 'packages', component: PackagesComponent, data: { title: 'Holiday Packages | Novaris Travel' } },
  { path: 'faq', component: FaqComponent, data: { title: 'FAQs | Novaris Travel' } },
  { path: 'privacy', component: PolicyComponent, data: { kind: 'privacy', title: 'Privacy Policy | Novaris Travel' } },
  { path: 'terms', component: PolicyComponent, data: { kind: 'terms', title: 'Terms of Service | Novaris Travel' } },
  { path: 'cancellation', component: PolicyComponent, data: { kind: 'cancellation', title: 'Cancellation Policy | Novaris Travel' } },
  { path: '**', component: NotFoundComponent, data: { title: 'Page not found | Novaris Travel' } },
];
