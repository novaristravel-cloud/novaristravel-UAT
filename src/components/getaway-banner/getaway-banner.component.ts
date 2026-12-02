import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-getaway-banner',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './getaway-banner.component.html',
  styleUrl: './getaway-banner.component.scss',
})
export class GetawayBannerComponent {}
