import { Component, inject, Input } from '@angular/core';

import { GameService } from './game.service';
import { colorName, face, seatOf } from './cards';
import { Card, GameState } from './models';
import { PokemonSpriteComponent } from './pokemon-sprite.component';

@Component({
  selector: 'app-board',
  standalone: true,
  imports: [PokemonSpriteComponent],
  templateUrl: './board.component.html',
  styleUrl: './board.component.css',
})
export class BoardComponent {
  @Input({ required: true }) game!: GameState;

  readonly svc = inject(GameService);
  readonly unoArmed = this.svc.unoArmed;
  readonly humanTurn = this.svc.humanTurn;
  readonly currentIsHuman = this.svc.currentIsHuman;
  readonly face = face;
  readonly colorName = colorName;
  readonly seatOf = seatOf;

  minis(count: number): number[] {
    return Array.from({ length: Math.min(count, 6) }, (_, i) => i);
  }

  playerColor(id: string): string {
    return this.game.players.find((p) => p.id === id)?.color ?? 'yellow';
  }

  onCard(card: Card): void {
    if (card.color === 'wild') {
      this.svc.pendingCard.set(card);
      return;
    }
    this.svc.play(card.id);
  }

  canPlayCard(card: Card): boolean {
    if (!this.humanTurn()) return false;
    if (!this.game.must_play_or_pass) return true;
    return card.id === this.game.drawn_card && this.game.drawn_playable;
  }

  toggleUno(): void {
    const g = this.game;
    if (g.uno_pending === g.current_player) {
      this.svc.uno();
      return;
    }
    this.svc.unoArmed.update((v) => !v);
  }

  draw(): void {
    this.svc.draw();
  }

  pass(): void {
    this.svc.pass();
  }

  canDraw(): boolean {
    return this.humanTurn() && this.game.phase === 'playing' && !this.game.must_play_or_pass;
  }
}
