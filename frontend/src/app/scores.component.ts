import { Component, signal } from '@angular/core';

import { PIKACHU, spriteUrl } from './sprites';
import { ScoreListComponent } from './score-list.component';

@Component({
  selector: 'app-scores',
  standalone: true,
  imports: [ScoreListComponent],
  templateUrl: './scores.component.html',
  styleUrl: './scores.component.css',
})
export class ScoresComponent {
  readonly pikachuPixel = spriteUrl(PIKACHU);
  readonly flipped = signal(false);

  toggle(): void {
    this.flipped.update((flipped) => !flipped);
  }

  onKey(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.toggle();
    }
  }
}
