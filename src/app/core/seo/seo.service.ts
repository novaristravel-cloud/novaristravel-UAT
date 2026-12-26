import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { FAQ_ITEMS } from '../../components/faq/faq-data';
import { findHolidayPackage } from '../../components/packages/data/holiday-packages';

export const SITE_ORIGIN = 'https://novaristravel-uat.novaristravels.workers.dev';

const ROUTE_META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Novaris Travel — Holiday Packages from Chennai | Domestic & International Tours',
    description:
      'Novaris Travel, Kilpauk Chennai: curated domestic and international holiday packages — Kerala, Kashmir, Goa, Dubai, Thailand, Bali and more. Enquire on WhatsApp +91 96000 89904.',
  },
  '/packages': {
    title: 'Holiday Packages — Domestic & International Tours | Novaris Travel Chennai',
    description:
      'Browse Novaris Travel holiday packages with per-person starting prices, hotels, meals, transfers and sightseeing. Kerala from ₹13,499, Thailand from ₹39,999 per person.',
  },
  '/about': {
    title: 'About Novaris Travel — Travel Consultants in Kilpauk, Chennai',
    description:
      'Meet Novaris Travel, a Chennai travel consultancy crafting personalised domestic and international holidays. Kilpauk, Chennai — +91 96000 89904.',
  },
  '/contact': {
    title: 'Contact Novaris Travel Chennai — Enquire on WhatsApp +91 96000 89904',
    description:
      'Contact Novaris Travel, Kilpauk, Chennai 600010. Call/WhatsApp +91 96000 89904 or +91 96000 89905, email support@novaristravel.com. Mon–Sat, 10am–7pm IST.',
  },
  '/faq': {
    title: 'FAQs — Booking, Inclusions, Payment & Cancellation | Novaris Travel',
    description:
      'Answers about booking Novaris Travel holiday packages: inclusions, flights, payment, cancellation, customisation and contact details in Kilpauk, Chennai.',
  },
  '/privacy': { title: 'Privacy Policy | Novaris Travel', description: 'How Novaris Travel, Chennai handles enquiry and booking details.' },
  '/terms': { title: 'Terms of Service | Novaris Travel', description: 'Novaris Travel booking terms: starting-from prices, inclusions, exclusions and confirmation.' },
  '/cancellation': { title: 'Cancellation & Refund Policy | Novaris Travel', description: 'Novaris Travel cancellation and refund terms, confirmed in your final quote before payment.' },
};

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly doc = inject(DOCUMENT);

  apply(url: string): void {
    const path = url.split(/[?#]/)[0] || '/';
    let meta = ROUTE_META[path];
    let ogImage = `${SITE_ORIGIN}/assets/packages/hero.jpg`;
    const pkgMatch = path.match(/^\/packages\/([a-z0-9-]+)$/);
    if (pkgMatch) {
      const pkg = findHolidayPackage(pkgMatch[1]);
      if (pkg) {
        meta = {
          title: `${pkg.title} Package — ${pkg.nights} Nights / ${pkg.days} Days from ₹${pkg.price.toLocaleString('en-IN')} | Novaris Travel`,
          description: `${pkg.tagline}. ${pkg.places}. ${pkg.hotel}, ${pkg.meals}, ${pkg.transfer}. Starting from ₹${pkg.price.toLocaleString('en-IN')} per person. Enquire: +91 96000 89904.`,
        };
        ogImage = `${SITE_ORIGIN}${pkg.image}`;
      }
    }
    const known = !!meta;
    meta ??= {
      title: 'Page not found | Novaris Travel',
      description: 'This page may have moved. Browse Novaris Travel holiday packages or contact +91 96000 89904.',
    };
    const canonical = `${SITE_ORIGIN}${path === '/' ? '/' : path}`;
    this.title.setTitle(meta.title);
    this.meta.updateTag({ name: 'description', content: meta.description });
    // Unknown routes / invalid package slugs: noindex and no self-canonical.
    this.meta.updateTag({ name: 'robots', content: known ? 'index, follow' : 'noindex, follow' });
    this.meta.updateTag({ property: 'og:title', content: meta.title });
    this.meta.updateTag({ property: 'og:description', content: meta.description });
    if (known) this.meta.updateTag({ property: 'og:url', content: canonical });
    else this.meta.removeTag("property='og:url'");
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:image', content: ogImage });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: meta.title });
    this.meta.updateTag({ name: 'twitter:description', content: meta.description });
    let link = this.doc.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!known) {
      link?.remove();
    } else {
      if (!link) {
        link = this.doc.createElement('link');
        link.rel = 'canonical';
        this.doc.head.appendChild(link);
      }
      link.href = canonical;
    }
    this.setJsonLd(known ? path : '');
  }

  private setJsonLd(path: string): void {
    const agency = {
      '@context': 'https://schema.org',
      '@type': 'TravelAgency',
      name: 'Novaris Travel',
      url: `${SITE_ORIGIN}/`,
      email: 'support@novaristravel.com',
      telephone: ['+91 96000 89904', '+91 96000 89905'],
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Kilpauk, Chennai',
        addressRegion: 'Tamil Nadu',
        postalCode: '600010',
        addressCountry: 'IN',
      },
      openingHours: 'Mo-Sa 10:00-19:00',
      sameAs: [
        'https://www.instagram.com/novaris_travel',
        'https://www.facebook.com/people/Novaris-Travel/61592216676093/',
        'https://www.youtube.com/@Novaristravel',
      ],
    };
    const blocks: unknown[] = [agency];
    if (path === '/' || path === '/faq') {
      blocks.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQ_ITEMS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      });
    }
    let script = this.doc.getElementById('seo-jsonld') as HTMLScriptElement | null;
    if (!script) {
      script = this.doc.createElement('script');
      script.id = 'seo-jsonld';
      script.type = 'application/ld+json';
      this.doc.head.appendChild(script);
    }
    script.textContent = JSON.stringify(blocks);
  }
}
