import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { scrollCarousel } from '../carousel-scroll';

@Component({
  selector: 'app-about-plan',
  standalone: true,
  templateUrl: './about-plan.component.html',
  styleUrl: './about-plan.component.scss',
})
export class AboutPlanComponent implements AfterViewInit, OnDestroy {
  @ViewChild('track') track?: ElementRef<HTMLElement>;

  private observer?: IntersectionObserver;

  constructor(private readonly host: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    const card = this.host.nativeElement.querySelector('.plan-card');
    if (!card || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const reveal = () => card.classList.add('is-in');
    this.observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        reveal();
        this.observer?.disconnect();
      }
    }, { threshold: 0.35 });
    this.observer.observe(card);

    const rect = card.getBoundingClientRect();
    const inView = rect.top < window.innerHeight * 0.86 && rect.bottom > 80;
    if (inView) {
      reveal();
    } else {
      card.classList.add('is-armed');
    }
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  scroll(direction: number): void {
    scrollCarousel(this.track?.nativeElement, direction);
  }
}
