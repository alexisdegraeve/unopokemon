import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';

import { BestScore, Card, GameState } from './models';

@Injectable({ providedIn: 'root' })
export class GameService {
  private readonly http = inject(HttpClient);

  readonly game = signal<GameState | null>(null);
  readonly best = signal<BestScore[]>([]);
  readonly error = signal('');

  // État de la partie en cours (UI)
  readonly mode = signal<'duo' | 'bots'>('duo');
  readonly name1 = signal('');
  readonly name2 = signal('');
  readonly unoArmed = signal(false);
  readonly pendingCard = signal<Card | null>(null);
  readonly colors = ['red', 'yellow', 'green', 'blue'];

  constructor() {
    this.loadBest();
  }

  loadBest(): void {
    this.http.get<BestScore[]>('/api/scores').subscribe({
      next: (rows) => this.best.set(rows),
      error: () => this.best.set([]),
    });
  }

  create(mode: 'duo' | 'bots', names: string[]): void {
    this.post('/api/games', { mode, names });
  }

  play(cardId: string, color?: string): void {
    const game = this.game();
    if (!game) return;
    this.post(`/api/games/${game.id}/play`, {
      player_id: game.current_player,
      card_id: cardId,
      color: color ?? null,
      uno: this.unoArmed(),
    });
    this.unoArmed.set(false);
    this.pendingCard.set(null);
  }

  draw(): void {
    this.playerAction('draw');
  }

  pass(): void {
    this.playerAction('pass');
  }

  uno(): void {
    this.playerAction('uno');
  }

  nextRound(): void {
    const game = this.game();
    if (game) this.post(`/api/games/${game.id}/next-round`, {});
  }

  reset(): void {
    this.game.set(null);
    this.unoArmed.set(false);
    this.pendingCard.set(null);
  }

  private playerAction(action: 'draw' | 'pass' | 'uno'): void {
    const game = this.game();
    if (!game) return;
    this.post(`/api/games/${game.id}/${action}`, { player_id: game.current_player });
  }

  private post(url: string, body: unknown): void {
    this.error.set('');
    this.http.post<GameState>(url, body).subscribe({
      next: (game) => {
        this.game.set(game);
        this.loadBest();
      },
      error: (err) => this.error.set(err?.error?.detail ?? 'Erreur réseau.'),
    });
  }
}
