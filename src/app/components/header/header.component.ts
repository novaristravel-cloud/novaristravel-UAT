import { Component, HostListener, inject, OnDestroy, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent implements OnDestroy {
  private readonly router = inject(Router);

  readonly menuOpen = signal(false);
  readonly destinationsOpen = signal(false);
  private destinationTimer: ReturnType<typeof setTimeout> | null = null;

  readonly links = [
    { label: 'Home', commands: ['/'], exact: true },
    { label: 'Destinations', commands: ['/'], fragment: 'destinations', dropdown: true },
    { label: 'Packages', commands: ['/packages'], exact: true },
    { label: 'About Us', commands: ['/about'], exact: true },
    { label: 'Contact', commands: ['/contact'], exact: true },
  ];

  readonly destinationGroups = [
    {
      title: 'Domestic',
      items: [
        { label: 'Kerala', id: 'kerala' },
        { label: 'Kashmir', id: 'kashmir' },
        { label: 'Goa', id: 'goa' },
        { label: 'Andaman', id: 'andaman' },
        { label: 'Himachal Pradesh', id: 'himachal' },
        { label: 'Rajasthan', id: 'rajasthan' },
        { label: 'Ooty & Coorg', id: 'ooty' },
      ],
    },
    {
      title: 'International',
      items: [
        { label: 'Dubai', id: 'dubai' },
        { label: 'Thailand', id: 'thailand' },
        { label: 'Singapore & Malaysia', id: 'singapore' },
        { label: 'Bali', id: 'bali' },
        { label: 'Vietnam', id: 'vietnam' },
        { label: 'Maldives', id: 'maldives' },
        { label: 'Mauritius', id: 'mauritius' },
        { label: 'Azerbaijan & Georgia', id: 'azerbaijan' },
        { label: 'Sri Lanka', id: 'srilanka' },
      ],
    },
  ];

  ngOnDestroy(): void {
    this.setPageScroll(false);
  }

  @HostListener('window:resize')
  onResize(): void {
    // Growing past the mobile breakpoint must not leave the page scroll-locked.
    if (window.innerWidth >= 1024 && this.menuOpen()) this.closeMenu();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.destinationsOpen()) this.destinationsOpen.set(false);
    else if (this.menuOpen()) this.closeMenu();
  }

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
    this.setPageScroll(this.menuOpen());
  }

  closeMenu(): void {
    this.clearDestinationTimer();
    this.menuOpen.set(false);
    this.destinationsOpen.set(false);
    this.setPageScroll(false);
  }

  openDestinations(): void {
    this.clearDestinationTimer();
    this.destinationsOpen.set(true);
  }

  closeDestinationsSoon(): void {
    this.clearDestinationTimer();
    this.destinationTimer = setTimeout(() => {
      this.destinationsOpen.set(false);
      this.destinationTimer = null;
    }, 280);
  }

  toggleDestinations(): void {
    if (this.destinationsOpen()) {
      this.clearDestinationTimer();
      this.destinationsOpen.set(false);
      return;
    }
    this.openDestinations();
  }

  private setPageScroll(locked: boolean): void {
    document.documentElement.style.overflow = locked ? 'hidden' : '';
  }

  private clearDestinationTimer(): void {
    if (this.destinationTimer) {
      clearTimeout(this.destinationTimer);
      this.destinationTimer = null;
    }
  }

  isActive(link: { commands: string[]; exact?: boolean }): boolean {
    if (!link.exact) {
      return false;
    }
    const path = this.router.url.split(/[?#]/)[0] || '/';
    const target = link.commands[0] || '/';
    if (target === '/packages') {
      return path === '/packages' || path.startsWith('/packages/');
    }
    return path === target;
  }
}