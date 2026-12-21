import { Component, inject, Input } from '@angular/core';

import { GameService } from './game.service';
import { GameState } from './models';

@Component({
  selector: 'app-end-overlay',
  standalone: true,
  templateUrl: './end-overlay.component.html',
  styleUrl: './end-overlay.component.css',
})
export class EndOverlayComponent {
  @Input({ required: true }) game!: GameState;

  readonly svc = inject(GameService);

  won(): boolean {
    if (!this.game.winner) return false;
    if (this.game.mode === 'duo') return true;
    return this.game.winner === this.game.players.find((p) => !p.is_bot)?.id;
  }

  endTitle(): string {
    if (!this.game.winner) return '';
    const name = this.game.players.find((p) => p.id === this.game.winner)?.name ?? '';
    if (this.game.phase === 'game_over') return `${name} remporte la partie !`;
    if (this.game.mode === 'duo') return `${name} gagne la manche !`;
    return this.won() ? 'Bravo, tu gagnes la manche !' : `${name} gagne la manche...`;
  }

  nextRound(): void {
    this.svc.nextRound();
  }

  reset(): void {
    this.svc.reset();
  }
}
