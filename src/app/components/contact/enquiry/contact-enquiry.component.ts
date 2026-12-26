import { Component, HostListener, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { isValidIndianMobile, normalizeIndianPhone, openWhatsApp, whatsAppUrl } from '../../../shared/contact-utils';

export const SERVICE_OPTIONS = [
  { slug: '', label: 'Holiday Package' },
  { slug: 'flight-tickets', label: 'Flight Tickets' },
  { slug: 'hotel-bookings', label: 'Hotel Bookings' },
  { slug: 'holiday-packages', label: 'Holiday Packages' },
  { slug: 'visa-assistance', label: 'Visa Assistance' },
  { slug: 'honeymoon-packages', label: 'Honeymoon Packages' },
  { slug: 'corporate-travel', label: 'Corporate Travel' },
] as const;

/** Services where a holiday destination is not required to enquire. */
const DESTINATION_OPTIONAL = new Set(['visa-assistance', 'flight-tickets', 'corporate-travel']);

@Component({
  selector: 'app-contact-enquiry',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './contact-enquiry.component.html',
  styleUrl: './contact-enquiry.component.scss',
})
export class ContactEnquiryComponent {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);

  submitted = false;
  readonly popupBlocked = signal(false);
  readonly serviceOptions = SERVICE_OPTIONS;
  fallbackUrl = '';

  readonly domesticDestinations = [
    'Kerala',
    'Kashmir',
    'Goa',
    'Andaman Island',
    'Himachal Pradesh',
    'Rajasthan Royal',
    'Ooty & Coorg',
  ];

  readonly internationalDestinations = [
    'Dubai',
    'Singapore & Malaysia',
    'Thailand',
    'Vietnam',
    'Bali',
    'Sri Lanka',
    'Mauritius',
    'Maldives',
    'Azerbaijan & Georgia',
  ];

  readonly months: string[] = Array.from({ length: 12 }, (_, i) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() + i);
    return new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(date);
  });

  readonly destinationIcons: Record<string, string> = {
    Kerala: 'boat',
    Kashmir: 'mountain',
    Goa: 'beach',
    'Andaman Island': 'island',
    'Himachal Pradesh': 'peak',
    'Rajasthan Royal': 'palace',
    'Ooty & Coorg': 'leaf',
    Dubai: 'tower',
    'Singapore & Malaysia': 'city',
    Thailand: 'temple',
    Vietnam: 'lantern',
    Bali: 'flower',
    'Sri Lanka': 'tea',
    Mauritius: 'palm',
    Maldives: 'villa',
    'Azerbaijan & Georgia': 'peaks',
  };

  readonly travellerOptions = [
    { label: 'Solo Traveller', icon: 'solo' },
    { label: 'Couple (2 Adults)', icon: 'couple' },
    { label: 'Family', icon: 'family' },
    { label: 'Friends', icon: 'friends' },
    { label: 'Corporate', icon: 'corporate' },
  ];

  readonly openMenu = signal<'destination' | 'month' | 'travellers' | null>(null);
  readonly destinationQuery = signal('');
  readonly monthQuery = signal('');
  readonly travellerQuery = signal('');

  readonly form = this.fb.nonNullable.group({
    service: [''],
    fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    phone: ['', [Validators.required, Validators.pattern(/^[6-9][0-9]{9}$/)]],
    email: ['', [Validators.email, Validators.maxLength(120)]],
    destination: ['', Validators.required],
    travelType: ['Domestic'],
    travelMonth: [''],
    departureCity: ['', Validators.maxLength(60)],
    travellers: [''],
    partySize: [''],
    budget: ['', Validators.maxLength(40)],
    message: ['', Validators.maxLength(1000)],
  });

  constructor() {
    this.form.controls.travelType.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      const current = this.form.controls.destination.value;
      if (current && !this.destinations.includes(current)) {
        this.form.controls.destination.setValue('');
      }
    });
    this.form.controls.service.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.syncDestinationValidator());
    // ?service=visa-assistance etc. from the hero service chips.
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((query) => {
      const service = query.get('service') ?? '';
      if (SERVICE_OPTIONS.some((o) => o.slug === service)) {
        this.form.controls.service.setValue(service);
      }
      const type = query.get('type');
      if (type && /international/i.test(type)) this.form.controls.travelType.setValue('International');
      const destination = query.get('destination');
      if (destination && this.destinations.includes(destination)) {
        this.form.controls.destination.setValue(destination);
      }
      this.syncDestinationValidator();
    });
  }

  get serviceLabel(): string {
    return SERVICE_OPTIONS.find((o) => o.slug === this.form.controls.service.value)?.label ?? 'Holiday Package';
  }

  get destinationRequired(): boolean {
    return !DESTINATION_OPTIONAL.has(this.form.controls.service.value);
  }

  private syncDestinationValidator(): void {
    const control = this.form.controls.destination;
    if (this.destinationRequired) control.addValidators(Validators.required);
    else control.removeValidators(Validators.required);
    control.updateValueAndValidity({ emitEvent: false });
  }

  errorText(name: string): string {
    const control = this.form.get(name);
    if (!control || !this.submitted || control.valid) return '';
    switch (name) {
      case 'fullName': return 'Enter your full name (at least 2 characters).';
      case 'phone': return 'Enter a valid 10-digit Indian mobile number.';
      case 'email': return 'Enter a valid email address, or leave it blank.';
      case 'destination': return 'Select a destination or interest.';
      default: return 'Check this field.';
    }
  }

  get destinations(): readonly string[] {
    return this.form.controls.travelType.value === 'International'
      ? this.internationalDestinations
      : this.domesticDestinations;
  }

  get filteredDestinations(): readonly string[] {
    return this.filterList(this.destinations, this.destinationQuery());
  }

  get filteredMonths(): readonly string[] {
    return this.filterList(this.months, this.monthQuery());
  }

  get filteredTravellers() {
    const term = this.travellerQuery().trim().toLowerCase();
    if (!term) {
      return this.travellerOptions;
    }
    return this.travellerOptions.filter((option) => option.label.toLowerCase().includes(term));
  }

  @HostListener('document:keydown.escape')
  closeOnEscape(): void {
    this.openMenu.set(null);
  }

  @HostListener('document:click')
  closeMenus(): void {
    this.openMenu.set(null);
  }

  toggleMenu(event: Event, menu: 'destination' | 'month' | 'travellers'): void {
    event.stopPropagation();
    const next = this.openMenu() === menu ? null : menu;
    this.openMenu.set(next);
    this.destinationQuery.set('');
    this.monthQuery.set('');
    this.travellerQuery.set('');
  }

  chooseDestination(event: Event, place: string): void {
    event.stopPropagation();
    this.form.controls.destination.setValue(place);
    this.openMenu.set(null);
  }

  chooseMonth(event: Event, month: string): void {
    event.stopPropagation();
    this.form.controls.travelMonth.setValue(month);
    this.openMenu.set(null);
  }

  chooseTravellers(event: Event, label: string): void {
    event.stopPropagation();
    const previous = this.form.controls.travellers.value;
    this.form.controls.travellers.setValue(label);
    if (previous !== label) {
      if (label === 'Family' || label === 'Friends') {
        this.form.controls.partySize.setValue('3');
      } else if (label === 'Corporate') {
        this.form.controls.partySize.setValue('5');
      } else {
        this.form.controls.partySize.setValue('');
      }
    }
    this.openMenu.set(null);
  }

  get travellerDisplay(): string {
    const kind = this.form.controls.travellers.value;
    const count = this.form.controls.partySize.value;
    if ((kind === 'Family' || kind === 'Friends' || kind === 'Corporate') && count) {
      return `${kind} (${count})`;
    }
    return kind;
  }

  changeParty(amount: number): void {
    const current = Number(this.form.controls.partySize.value) || 0;
    const next = Math.min(99, Math.max(1, current + amount));
    this.form.controls.partySize.setValue(String(next));
  }

  private filterList(list: readonly string[], query: string): readonly string[] {
    const term = query.trim().toLowerCase();
    if (!term) {
      return list;
    }
    return list.filter((item) => item.toLowerCase().includes(term));
  }

  invalid(name: string): boolean {
    const control = this.form.get(name);
    return this.submitted && !!control && control.invalid;
  }

  keepDigits(event: Event, controlName: 'phone' | 'partySize', maxLength?: number): void {
    const input = event.target as HTMLInputElement;
    const digits = controlName === 'phone'
      ? normalizeIndianPhone(input.value)
      : input.value.replace(/\D/g, '');
    const next = maxLength ? digits.slice(0, maxLength) : digits;
    if (input.value !== next) {
      input.value = next;
    }
    this.form.controls[controlName].setValue(next);
  }

  sendEnquiry(): void {
    this.submitted = true;
    this.popupBlocked.set(false);
    for (const name of ['fullName', 'email', 'departureCity', 'budget', 'message'] as const) {
      const control = this.form.controls[name];
      control.setValue(control.value.trim());
    }
    if (this.form.invalid) {
      const firstInvalid = ['fullName', 'phone', 'destination', 'email'].find(
        (name) => this.form.get(name)?.invalid,
      );
      if (firstInvalid) document.getElementById(`enquiry-${firstInvalid}`)?.focus();
      return;
    }
    const value = this.form.getRawValue();
    const phone = isValidIndianMobile(value.phone) ? `+91 ${value.phone}` : value.phone;
    const details = [
      `*Service:* ${this.serviceLabel}`,
      `*Full name:* ${value.fullName}`,
      `*Phone:* ${phone}`,
      value.email ? `*Email:* ${value.email}` : '',
      value.destination ? `*Destination:* ${value.destination}` : '',
      `*Travel style:* ${value.travelType}`,
      value.travelMonth ? `*Preferred month:* ${value.travelMonth}` : '',
      value.departureCity ? `*Departure city:* ${value.departureCity}` : '',
      this.travellerDisplay ? `*Travellers:* ${this.travellerDisplay}` : '',
      value.budget ? `*Budget per person:* ${value.budget}` : '',
      value.message ? `*Special request:* ${value.message}` : '',
    ].filter(Boolean);
    const text = [
      'Dear Novaris Travel,',
      '',
      `I would like to enquire about *${this.serviceLabel}* and kindly request your assistance with the details below.`,
      '',
      ...details,
      '',
      'I look forward to your recommendations.',
      '',
      'With kind regards',
    ].join('\n');
    this.fallbackUrl = whatsAppUrl(text);
    this.popupBlocked.set(!openWhatsApp(text));
  }
}

