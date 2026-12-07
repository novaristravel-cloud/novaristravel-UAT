import { Component, HostListener, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-contact-enquiry',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './contact-enquiry.component.html',
  styleUrl: './contact-enquiry.component.scss',
})
export class ContactEnquiryComponent {
  private readonly fb = inject(FormBuilder);

  submitted = false;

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

  readonly months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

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
    fullName: ['', Validators.required],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
    email: [''],
    destination: ['', Validators.required],
    travelType: ['Domestic', Validators.required],
    travelMonth: ['', Validators.required],
    departureCity: ['', Validators.required],
    travellers: ['', Validators.required],
    partySize: [''],
    budget: [''],
    message: [''],
  });

  constructor() {
    this.form.controls.travelType.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.form.controls.destination.setValue('');
    });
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
    const digits = input.value.replace(/\D/g, '');
    const next = maxLength ? digits.slice(0, maxLength) : digits;
    if (input.value !== next) {
      input.value = next;
    }
    this.form.controls[controlName].setValue(next);
  }

  sendEnquiry(): void {
    this.submitted = true;
    if (this.form.invalid) {
      return;
    }

    const value = this.form.getRawValue();
    const phone = /^[0-9]{10}$/.test(value.phone) ? `+91 ${value.phone}` : value.phone;
    const details = [
      `*Full name:* ${value.fullName}`,
      `*Phone:* ${phone}`,
      value.email ? `*Email:* ${value.email}` : '',
      `*Destination:* ${value.destination}`,
      `*Travel style:* ${value.travelType}`,
      `*Preferred month:* ${value.travelMonth}`,
      `*Departure city:* ${value.departureCity}`,
      `*Travellers:* ${this.travellerDisplay}`,
      value.budget ? `*Budget per person:* ${value.budget}` : '',
      value.message ? `*Special request:* ${value.message}` : '',
    ].filter(Boolean);
    const lines = [
      'Dear Novaris Travel,',
      '',
      'I would like to plan a journey and kindly request your assistance with the details below.',
      '',
      ...details,
      '',
      'I look forward to your recommendations.',
      '',
      'With kind regards',
    ];

    const url = `https://wa.me/919600089904?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener');
  }
}
