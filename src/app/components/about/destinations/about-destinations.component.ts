import { Component, ElementRef, ViewChild } from '@angular/core';
import { scrollCarousel } from '../carousel-scroll';

@Component({
  selector: 'app-about-destinations',
  standalone: true,
  templateUrl: './about-destinations.component.html',
  styleUrls: ['../section-head.scss', './about-destinations.component.scss'],
})
export class AboutDestinationsComponent {
  @ViewChild('track') track?: ElementRef<HTMLElement>;

  scroll(direction: number): void {
    scrollCarousel(this.track?.nativeElement, direction);
  }
}
