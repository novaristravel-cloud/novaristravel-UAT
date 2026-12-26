import { Component, ElementRef, HostListener, OnDestroy, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-popular-getaways',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './popular-getaways.component.html',
  styleUrl: './popular-getaways.component.scss',
})
export class PopularGetawaysComponent implements OnDestroy {
  @ViewChild('viewport') viewport?: ElementRef<HTMLElement>;
  @ViewChild('track') track?: ElementRef<HTMLElement>;

  readonly destinations = [
    { name: 'Dubai', image: '/assets/dest-dubai.jpg', id: 'dubai', from: 49999 },
    { name: 'Singapore', image: '/assets/dest-singapore.jpg', id: 'singapore', from: 59999 },
    { name: 'Thailand', image: '/assets/destinations/thailand.jpg', id: 'thailand', from: 39999, cover: true },
    { name: 'Bali', image: '/assets/dest-bali.jpg', id: 'bali', from: 49999 },
    { name: 'Maldives', image: '/assets/dest-maldives.jpg', id: 'maldives', from: 59999 },
  ];

  index = 0;
  offset = 0;
  animate = true;

  constructor() {
    if (typeof window !== 'undefined' && window.innerWidth >= 700) {
      this.index = this.destinations.length - 1;
    }
  }

  private timer?: ReturnType<typeof setInterval>;
  private snapTimer?: ReturnType<typeof setTimeout>;
  private resizeObserver?: ResizeObserver;
  private paused = false;

  get slides() {
    return [...this.destinations, ...this.destinations];
  }

  get visibleCount(): number {
    return typeof window !== 'undefined' && window.innerWidth < 700 ? 1 : 3;
  }

  isCenter(slideIndex: number): boolean {
    const center = this.visibleCount === 3 ? 1 : 0;
    return slideIndex === this.index + center;
  }

  ngAfterViewInit(): void {
    this.animate = false;
    this.updateOffset();
    const viewport = this.viewport?.nativeElement;
    if (viewport && typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.animate = false;
        this.updateOffset();
      });
      this.resizeObserver.observe(viewport);
    }
    requestAnimationFrame(() => {
      this.animate = true;
    });
    const reduced = typeof window !== 'undefined'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced) {
      this.timer = setInterval(() => {
        if (!this.paused && !document.hidden) this.next();
      }, 3200);
    }
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    clearInterval(this.timer);
    clearTimeout(this.snapTimer);
  }

  pause(): void {
    this.paused = true;
  }

  resume(): void {
    this.paused = false;
  }

  @HostListener('window:resize')
  onResize(): void {
    this.updateOffset();
  }

  prev(): void {
    if (this.index === 0) {
      this.jump(this.destinations.length);
      requestAnimationFrame(() => {
        this.animate = true;
        this.index -= 1;
        this.updateOffset();
      });
      return;
    }
    this.animate = true;
    this.index -= 1;
    this.updateOffset();
  }

  next(): void {
    this.animate = true;
    this.index += 1;
    this.updateOffset();
    if (this.index >= this.destinations.length) {
      clearTimeout(this.snapTimer);
      this.snapTimer = setTimeout(() => this.jump(0), 460);
    }
  }

  private jump(index: number): void {
    this.animate = false;
    this.index = index;
    this.updateOffset();
    this.track?.nativeElement.offsetWidth;
  }

  private updateOffset(): void {
    const width = this.viewport?.nativeElement.clientWidth ?? 0;
    const gap = 16;
    const card = (width - gap * (this.visibleCount - 1)) / this.visibleCount;
    this.offset = this.index * (card + gap);
  }
}
