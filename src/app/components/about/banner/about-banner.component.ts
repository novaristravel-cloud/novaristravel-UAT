import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-about-banner',
  standalone: true,
  templateUrl: './about-banner.component.html',
  styleUrl: './about-banner.component.scss',
})
export class AboutBannerComponent {}
