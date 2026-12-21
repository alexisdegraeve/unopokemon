import { Component, inject } from '@angular/core';

import { GameService } from './game.service';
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
  readonly svc = inject(GameService);
  readonly pikachuPixel = spriteUrl(PIKACHU);
}
