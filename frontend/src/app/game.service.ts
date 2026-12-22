import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';

import { BestScore, Card, GameState } from './models';

const BOT_DELAY = 800;
const TURN_DELAY = 800;

@Injectable({ providedIn: 'root' })
export class GameService {
  private readonly http = inject(HttpClient);
  private botTimer: ReturnType<typeof setTimeout> | null = null;
  private lockTimer: ReturnType<typeof setTimeout> | null = null;

  readonly game = signal<GameState | null>(null);
  readonly best = signal<BestScore[]>([]);
  readonly error = signal('');
  readonly turnLocked = signal(false);

  // État de la partie en cours (UI)
  readonly mode = signal<'duo' | 'bots'>('duo');
  readonly name1 = signal('');
  readonly name2 = signal('');
  readonly unoArmed = signal(false);
  readonly pendingCard = signal<Card | null>(null);
  readonly colors = ['red', 'yellow', 'green', 'blue'];

  /** Vrai quand le joueur courant est humain (même pendant le petit délai). */
  readonly currentIsHuman = computed(() => {
    const game = this.game();
    if (!game || game.phase !== 'playing') return false;
    return game.players.some((p) => p.id === game.current_player && !p.is_bot);
  });

  /** Vrai quand le joueur courant est humain ET que le délai de transition est fini. */
  readonly humanTurn = computed(() => this.currentIsHuman() && !this.turnLocked());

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
    this.stopBots();
    this.stopLock();
    this.post('/api/games', { mode, names });
  }

  play(cardId: string, color?: string): void {
    const game = this.game();
    if (!game || !this.humanTurn()) return;
    this.post(
      `/api/games/${game.id}/play`,
      {
        player_id: game.current_player,
        card_id: cardId,
        color: color ?? null,
        uno: this.unoArmed(),
      },
      true,
    );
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
    if (game) this.post(`/api/games/${game.id}/next-round`, {}, true);
  }

  reset(): void {
    this.stopBots();
    this.stopLock();
    this.game.set(null);
    this.unoArmed.set(false);
    this.pendingCard.set(null);
  }

  private playerAction(action: 'draw' | 'pass' | 'uno'): void {
    const game = this.game();
    if (!game || !this.humanTurn()) return;
    this.post(`/api/games/${game.id}/${action}`, { player_id: game.current_player }, true);
  }

  /** Enchaîne les tours des bots avec un petit délai pour suivre leurs actions. */
  private scheduleBots(): void {
    this.stopBots();
    const game = this.game();
    if (!game || game.phase !== 'playing') return;
    const current = game.players.find((p) => p.id === game.current_player);
    if (!current?.is_bot) return;
    this.botTimer = setTimeout(() => {
      this.botTimer = null;
      this.post(`/api/games/${game.id}/bot`, {});
    }, BOT_DELAY);
  }

  private stopBots(): void {
    if (this.botTimer !== null) {
      clearTimeout(this.botTimer);
      this.botTimer = null;
    }
  }

  /** Petit temps mort après une action humaine : on voit la main suivante arriver. */
  private lockTurn(): void {
    this.stopLock();
    this.turnLocked.set(true);
    this.lockTimer = setTimeout(() => {
      this.lockTimer = null;
      this.turnLocked.set(false);
    }, TURN_DELAY);
  }

  private stopLock(): void {
    if (this.lockTimer !== null) {
      clearTimeout(this.lockTimer);
      this.lockTimer = null;
    }
    this.turnLocked.set(false);
  }

  private post(url: string, body: unknown, lock = false): void {
    this.error.set('');
    this.http.post<GameState>(url, body).subscribe({
      next: (game) => {
        this.game.set(game);
        this.loadBest();
        if (lock) this.lockTurn();
        this.scheduleBots();
      },
      error: (err) => this.error.set(err?.error?.detail ?? 'Erreur réseau.'),
    });
  }
}
