import { Component } from '@angular/core';
import { FaqComponent } from '../faq/faq.component';
import { HolidayServicesModule } from '../holiday-services/holiday-services.module';
import { HeroModule } from '../hero/hero.module';
import { PopularGetawaysModule } from '../popular-getaways/popular-getaways.module';
import { TravelHighlightsModule } from '../travel-highlights/travel-highlights.module';
import { WhyNovarisModule } from '../why-novaris/why-novaris.module';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [FaqComponent, HeroModule, PopularGetawaysModule, WhyNovarisModule, HolidayServicesModule, TravelHighlightsModule],
  templateUrl: './home.component.html',
})
export class HomeComponent {}
