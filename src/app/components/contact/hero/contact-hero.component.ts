import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-contact-hero',
  standalone: true,
  templateUrl: './contact-hero.component.html',
  styleUrl: './contact-hero.component.scss',
})
export class ContactHeroComponent {}
