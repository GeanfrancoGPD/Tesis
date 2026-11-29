import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  standalone: true,
  selector: 'app-home-hero',
  styleUrl: './home-hero.css',
  templateUrl: './home-hero.html',
})
export class HomeHero {}
