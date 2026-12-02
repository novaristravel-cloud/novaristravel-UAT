import { NgModule } from '@angular/core';
import { GetawayBannerModule } from '../getaway-banner/getaway-banner.module';
import { HeaderModule } from '../header/header.module';
import { HolidayServicesModule } from '../holiday-services/holiday-services.module';
import { HeroModule } from '../hero/hero.module';
import { PopularGetawaysModule } from '../popular-getaways/popular-getaways.module';
import { TravelHighlightsModule } from '../travel-highlights/travel-highlights.module';
import { WhyNovarisModule } from '../why-novaris/why-novaris.module';
import { HomeComponent } from './home.component';

const SECTION_MODULES = [
  HeaderModule,
  HeroModule,
  PopularGetawaysModule,
  WhyNovarisModule,
  HolidayServicesModule,
  TravelHighlightsModule,
  GetawayBannerModule,
] as const;

@NgModule({
  imports: [HomeComponent, ...SECTION_MODULES],
  exports: [HomeComponent, ...SECTION_MODULES],
})
export class HomeModule {}