import { Component, ElementRef, ViewChild } from '@angular/core';
import { scrollCarousel } from '../carousel-scroll';

@Component({
  selector: 'app-about-philosophy',
  standalone: true,
  templateUrl: './about-philosophy.component.html',
  styleUrls: ['../section-head.scss', './about-philosophy.component.scss'],
})
export class AboutPhilosophyComponent {
  @ViewChild('track') track?: ElementRef<HTMLElement>;

  scroll(direction: number): void {
    scrollCarousel(this.track?.nativeElement, direction);
  }
}
