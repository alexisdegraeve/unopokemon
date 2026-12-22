import { Component, computed, inject } from '@angular/core';

import { GameService } from './game.service';

@Component({
  selector: 'app-history',
  standalone: true,
  templateUrl: './history.component.html',
  styleUrl: './history.component.css',
})
export class HistoryComponent {
  private readonly svc = inject(GameService);

  /** Les 10 dernières actions, la plus récente en premier. */
  readonly lines = computed(() => (this.svc.game()?.history ?? []).slice(-10).reverse());
}
