import { Component, inject } from '@angular/core';

import { GameService } from './game.service';

@Component({
  selector: 'app-score-list',
  standalone: true,
  templateUrl: './score-list.component.html',
  styleUrl: './score-list.component.css',
})
export class ScoreListComponent {
  readonly svc = inject(GameService);
  readonly best = this.svc.best;
}
