import { Component } from '@angular/core';
import { AboutBannerModule } from './banner/about-banner.module';
import { AboutDestinationsModule } from './destinations/about-destinations.module';
import { AboutLeadersModule } from './leaders/about-leaders.module';
import { AboutPhilosophyModule } from './philosophy/about-philosophy.module';
import { AboutPlanModule } from './plan/about-plan.module';
import { AboutStoryModule } from './story/about-story.module';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [
    AboutBannerModule,
    AboutStoryModule,
    AboutLeadersModule,
    AboutPhilosophyModule,
    AboutPlanModule,
    AboutDestinationsModule,
  ],
  templateUrl: './about.component.html',
  styleUrl: './about.component.scss',
})
export class AboutComponent {}
