import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-packages-custom',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './packages-custom.component.html',
  styleUrl: './packages-custom.component.scss',
})
export class PackagesCustomComponent {}
