import { Component, computed, inject, signal } from '@angular/core';

import { colorName, face } from './cards';
import { GameService } from './game.service';
import { Card } from './models';

@Component({
  selector: 'app-root',
  standalone: true,
  template: `
    <header class="top">
      <h1>⚡ UnoPokemon</h1>
      @if (game()) {
        <button class="ghost" (click)="reset()">Nouvelle partie</button>
      }
    </header>

    @if (error()) {
      <p class="error">{{ error() }}</p>
    }

    @if (!game()) {
      <section class="lobby panel">
        <h2>Nouvelle partie</h2>
        <div class="modes">
          <button [class.active]="mode() === 'duo'" (click)="mode.set('duo')">👥 2 joueurs</button>
          <button [class.active]="mode() === 'bots'" (click)="mode.set('bots')">
            🤖 1 joueur + 3 bots
          </button>
        </div>
        <label>
          Joueur 1
          <input [value]="name1()" (input)="name1.set(value($event))" placeholder="Votre nom" />
        </label>
        @if (mode() === 'duo') {
          <label>
            Joueur 2
            <input [value]="name2()" (input)="name2.set(value($event))" placeholder="Adversaire" />
          </label>
        }
        <button class="primary" (click)="start()">Commencer</button>
      </section>
    } @else if (game(); as g) {
      <main class="layout">
        <section class="board panel">
          <div class="meta">
            <span>Manche {{ g.round }}</span>
            <span>Sens {{ g.direction === 1 ? '↻' : '↺' }}</span>
            <span>
              Couleur
              <b [class]="'dot c-' + g.active_color"></b>
              {{ colorName(g.active_color) }}
            </span>
          </div>
          <p class="message">{{ g.message }}</p>

          <div class="table">
            <div class="piles">
              <button class="card back" (click)="draw()" [disabled]="!canDraw()">
                <span>🂠</span><small>{{ g.draw_pile }}</small>
              </button>
              <div [class]="'card c-' + g.top_card.color">
                <span>{{ face(g.top_card) }}</span>
              </div>
            </div>
            <div class="players">
              @for (p of g.players; track p.id) {
                <div class="player" [class.current]="p.id === g.current_player">
                  <span class="who">{{ p.is_bot ? '🤖' : '🙂' }} {{ p.name }}</span>
                  <span class="stats"><b>{{ p.score }}</b> pts · {{ p.card_count }} cartes</span>
                </div>
              }
            </div>
          </div>

          <div class="hand-head">
            <h3>Main de {{ g.current_name }}</h3>
            <button class="uno" [class.armed]="unoArmed()" (click)="toggleUno()">UNO !</button>
          </div>
          <div class="hand">
            @for (c of g.hand; track c.id) {
              <button
                [class]="'card c-' + c.color"
                (click)="onCard(c)"
                [disabled]="g.phase !== 'playing'"
              >
                <span>{{ face(c) }}</span>
              </button>
            } @empty {
              <p class="muted">Aucune carte.</p>
            }
          </div>
          @if (g.must_play_or_pass) {
            <button class="ghost" (click)="pass()">Passer</button>
          }
        </section>

        <aside class="scores panel">
          <h3>🏆 Meilleurs scores</h3>
          @for (b of best(); track b.name) {
            <div class="score-row"><span>{{ b.name }}</span><b>{{ b.score }}</b></div>
          } @empty {
            <p class="muted">Aucun score enregistré.</p>
          }
        </aside>
      </main>

      @if (pendingCard()) {
        <div class="overlay">
          <div class="picker panel">
            <h3>Choisissez une couleur</h3>
            <div class="colors">
              @for (c of colors; track c) {
                <button [class]="'color-btn c-' + c" (click)="chooseColor(c)">
                  {{ colorName(c) }}
                </button>
              }
            </div>
          </div>
        </div>
      }

      @if (g.phase !== 'playing') {
        <div class="overlay" [class.win]="won()">
          <div class="end-box">
            <div class="big">{{ won() ? '🎉' : '💤' }}</div>
            <h2>{{ endTitle() }}</h2>
            <p>{{ g.message }}</p>
            <div class="end-scores">
              @for (p of g.players; track p.id) {
                <span>{{ p.name }} : <b>{{ p.score }}</b></span>
              }
            </div>
            @if (g.phase === 'round_over') {
              <button class="primary" (click)="nextRound()">Manche suivante</button>
            }
            <button class="ghost" (click)="reset()">Nouvelle partie</button>
          </div>
        </div>
      }
    }
  `,
  styles: [
    `
      :host {
        display: block;
        max-width: 1100px;
        margin: 0 auto;
        padding: 16px;
      }
      h1 {
        margin: 0;
        font-size: clamp(22px, 4vw, 34px);
        letter-spacing: 1px;
      }
      h2,
      h3 {
        margin: 0 0 10px;
      }
      .top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
      }
      .panel {
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 18px;
        padding: 16px;
        backdrop-filter: blur(6px);
      }
      .lobby {
        max-width: 460px;
        margin: 40px auto;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .modes {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      label {
        display: flex;
        flex-direction: column;
        gap: 6px;
        font-size: 14px;
        color: #c9d3e6;
      }
      input {
        padding: 11px 12px;
        border-radius: 10px;
        border: 1px solid #35405c;
        background: #111a2e;
        color: #fff;
        font-size: 15px;
      }
      button {
        cursor: pointer;
        font: inherit;
        border-radius: 10px;
        border: 1px solid #3b4a6b;
        background: #1a2540;
        color: #eaf0ff;
        padding: 10px 14px;
        transition: 0.15s;
      }
      button:hover:not(:disabled) {
        transform: translateY(-1px);
        filter: brightness(1.15);
      }
      button:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      button.active,
      .primary {
        background: #ffcc33;
        border-color: #ffcc33;
        color: #20180a;
        font-weight: 700;
      }
      .ghost {
        background: transparent;
      }
      .error {
        background: #51202a;
        border: 1px solid #a33;
        padding: 10px 14px;
        border-radius: 10px;
      }
      .layout {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 260px;
        gap: 16px;
        margin-top: 18px;
      }
      @media (max-width: 800px) {
        .layout {
          grid-template-columns: 1fr;
        }
        .scores {
          order: -1;
        }
      }
      .meta {
        display: flex;
        gap: 14px;
        flex-wrap: wrap;
        font-size: 14px;
        color: #aeb9d4;
        align-items: center;
      }
      .message {
        min-height: 22px;
        margin: 8px 0 14px;
        color: #ffe9a8;
      }
      .table {
        display: flex;
        gap: 20px;
        flex-wrap: wrap;
        align-items: flex-start;
      }
      .piles {
        display: flex;
        gap: 14px;
        align-items: center;
      }
      .card {
        width: 76px;
        height: 108px;
        border-radius: 12px;
        border: 2px solid rgba(255, 255, 255, 0.7);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        font-weight: 800;
        font-size: 26px;
        color: #fff;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
        box-shadow: 0 6px 14px rgba(0, 0, 0, 0.35);
        padding: 0;
        position: relative;
      }
      .card span {
        background: rgba(255, 255, 255, 0.9);
        color: #182033;
        border-radius: 50% / 40%;
        padding: 8px 12px;
        font-size: 20px;
        text-shadow: none;
        transform: rotate(-20deg);
      }
      .c-red {
        background: linear-gradient(160deg, #ff6b6b, #c62828);
      }
      .c-yellow {
        background: linear-gradient(160deg, #ffd54f, #f9a825);
        color: #3a2a00;
      }
      .c-green {
        background: linear-gradient(160deg, #66bb6a, #2e7d32);
      }
      .c-blue {
        background: linear-gradient(160deg, #64b5f6, #1565c0);
      }
      .c-wild {
        background: conic-gradient(from 45deg, #e53935, #fdd835, #43a047, #1e88e5, #e53935);
      }
      .back {
        background: radial-gradient(circle at 50% 40%, #e53935 0 28%, #fff 29% 34%, #222 35% 100%);
      }
      .back small {
        position: absolute;
        bottom: 4px;
        right: 8px;
        font-size: 12px;
        color: #fff;
      }
      .players {
        display: flex;
        flex-direction: column;
        gap: 8px;
        flex: 1;
        min-width: 180px;
      }
      .player {
        display: flex;
        justify-content: space-between;
        gap: 10px;
        padding: 9px 12px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid transparent;
        font-size: 14px;
      }
      .player.current {
        border-color: #ffcc33;
        background: rgba(255, 204, 51, 0.12);
      }
      .stats {
        color: #aeb9d4;
        white-space: nowrap;
      }
      .hand-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin: 20px 0 10px;
      }
      .uno {
        background: #e53935;
        border-color: #e53935;
        font-weight: 800;
      }
      .uno.armed {
        background: #43a047;
        border-color: #43a047;
        box-shadow: 0 0 0 4px rgba(67, 160, 71, 0.3);
      }
      .hand {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
        min-height: 112px;
      }
      .hand .card {
        cursor: pointer;
      }
      .hand .card:hover:not(:disabled) {
        transform: translateY(-8px);
      }
      .scores h3 {
        margin-bottom: 12px;
      }
      .score-row {
        display: flex;
        justify-content: space-between;
        padding: 8px 0;
        border-bottom: 1px dashed rgba(255, 255, 255, 0.1);
        font-size: 14px;
      }
      .muted {
        color: #8794b1;
      }
      .overlay {
        position: fixed;
        inset: 0;
        background: rgba(5, 10, 22, 0.75);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        z-index: 10;
      }
      .picker {
        max-width: 340px;
        width: 100%;
        text-align: center;
      }
      .colors {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      .color-btn {
        padding: 16px;
        font-weight: 700;
        border: none;
      }
      .end-box {
        background: #141d33;
        border: 1px solid #35405c;
        border-radius: 22px;
        padding: 26px;
        text-align: center;
        max-width: 420px;
        width: 100%;
        animation: pop 0.35s ease-out;
      }
      .overlay.win .end-box {
        border-color: #ffcc33;
        box-shadow: 0 0 40px rgba(255, 204, 51, 0.35);
      }
      .big {
        font-size: 72px;
        line-height: 1;
        animation: bounce 0.9s infinite alternate ease-in-out;
      }
      @keyframes bounce {
        from {
          transform: translateY(0) rotate(-8deg);
        }
        to {
          transform: translateY(-16px) rotate(8deg);
        }
      }
      @keyframes pop {
        from {
          transform: scale(0.7);
          opacity: 0;
        }
        to {
          transform: scale(1);
          opacity: 1;
        }
      }
      .end-scores {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin: 14px 0;
        color: #c9d3e6;
      }
      .dot {
        display: inline-block;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        border: 1px solid #fff;
        vertical-align: middle;
      }
    `,
  ],
})
export class AppComponent {
  readonly svc = inject(GameService);
  readonly game = this.svc.game;
  readonly best = this.svc.best;
  readonly error = this.svc.error;

  readonly mode = signal<'duo' | 'bots'>('duo');
  readonly name1 = signal('');
  readonly name2 = signal('');
  readonly unoArmed = signal(false);
  readonly pendingCard = signal<Card | null>(null);
  readonly colors = ['red', 'yellow', 'green', 'blue'];

  readonly face = face;
  readonly colorName = colorName;

  readonly won = computed(() => {
    const g = this.game();
    if (!g?.winner) return false;
    if (g.mode === 'duo') return true;
    return g.winner === g.players.find((p) => !p.is_bot)?.id;
  });

  readonly endTitle = computed(() => {
    const g = this.game();
    if (!g?.winner) return '';
    const name = g.players.find((p) => p.id === g.winner)?.name ?? '';
    if (g.phase === 'game_over') return `${name} remporte la partie !`;
    if (g.mode === 'duo') return `${name} gagne la manche !`;
    return this.won() ? 'Bravo, tu gagnes la manche !' : `${name} gagne la manche...`;
  });

  value(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  start(): void {
    this.svc.create(this.mode(), this.mode() === 'duo' ? [this.name1(), this.name2()] : [this.name1()]);
  }

  reset(): void {
    this.svc.game.set(null);
    this.unoArmed.set(false);
    this.pendingCard.set(null);
  }

  onCard(card: Card): void {
    if (card.color === 'wild') {
      this.pendingCard.set(card);
      return;
    }
    this.play(card.id);
  }

  chooseColor(color: string): void {
    const card = this.pendingCard();
    if (card) this.play(card.id, color);
  }

  play(cardId: string, color?: string): void {
    this.svc.play(cardId, color, this.unoArmed());
    this.unoArmed.set(false);
    this.pendingCard.set(null);
  }

  draw(): void {
    this.svc.draw();
  }

  pass(): void {
    this.svc.pass();
  }

  nextRound(): void {
    this.svc.nextRound();
  }

  canDraw(): boolean {
    const g = this.game();
    return !!g && g.phase === 'playing' && !g.must_play_or_pass;
  }

  toggleUno(): void {
    const g = this.game();
    if (g && g.uno_pending === g.current_player) {
      this.svc.uno();
      return;
    }
    this.unoArmed.update((v) => !v);
  }
}
