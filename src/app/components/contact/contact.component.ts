import { Component } from '@angular/core';
import { ContactEnquiryModule } from './enquiry/contact-enquiry.module';
import { ContactFindUsModule } from './find-us/contact-find-us.module';
import { ContactHeroModule } from './hero/contact-hero.module';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [ContactHeroModule, ContactEnquiryModule, ContactFindUsModule],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss',
})
export class ContactComponent {}
