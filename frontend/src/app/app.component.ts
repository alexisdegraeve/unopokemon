import { Component, computed, inject, signal } from '@angular/core';

import { colorName, face, seatOf } from './cards';
import { PokemonSpriteComponent } from './pokemon-sprite.component';
import { PIKACHU, spriteUrl } from './sprites';
import { GameService } from './game.service';
import { Card } from './models';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [PokemonSpriteComponent],
  template: `
    <header class="top">
      <h1>
        <span class="ball"></span> ⚡ UnoPokemon
        <img class="title-pika" [src]="pikachuArt" alt="Pikachu" />
      </h1>
      @if (game()) {
        <button class="ghost" (click)="reset()">Nouvelle partie</button>
      }
    </header>

    @if (error()) {
      <p class="error">{{ error() }}</p>
    }

    @if (!game()) {
      <section class="lobby panel">
        <div class="hero">
          <app-pokemon-sprite color="yellow" class="hero-fig" />
        </div>
        <h2>Attrapez-les tous !</h2>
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
        <button class="primary" (click)="start()">Lancer la partie</button>
        <div class="lobby-scores">
          <h3><img class="pika-mini" [src]="pikachuPixel" alt="" /> 🏆 Meilleurs scores</h3>
          @for (b of best(); track b.name) {
            <div class="score-row"><span>{{ b.name }}</span><b>{{ b.score }}</b></div>
          } @empty {
            <p class="muted">Aucun score enregistré.</p>
          }
        </div>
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

          <div class="arena">
            @for (p of g.players; track p.id; let i = $index) {
              <div
                [class]="
                  'seat seat-' +
                  seatOf(i, g.players.length) +
                  (p.is_bot ? ' bot' : ' human')
                "
                [class.active]="p.id === g.current_player"
              >
                <div class="seat-name">{{ p.is_bot ? '🤖' : '🧢' }} {{ p.name }}</div>
                <div class="seat-score"><b>{{ p.score }}</b> pts</div>
                <div class="seat-cards">
                  @for (m of minis(p.card_count); track m) {
                    <span class="mini"></span>
                  }
                  <span class="count">×{{ p.card_count }}</span>
                </div>
              </div>
            }
            <div class="center">
              <button class="card back" (click)="draw()" [disabled]="!canDraw()">
                <span class="back-icon">◓</span><small>{{ g.draw_pile }}</small>
              </button>
              <div [class]="'card table-card c-' + g.top_card.color">
                <app-pokemon-sprite [color]="g.top_card.color" class="figurine" />
                <span class="value">{{ face(g.top_card) }}</span>
              </div>
            </div>
          </div>

          <div class="hand-head">
            <h3>Main de {{ g.current_name }}</h3>
            <button class="uno" [class.armed]="unoArmed()" (click)="toggleUno()">UNO !</button>
          </div>
          <div class="hand">
            @for (c of g.hand; track c.id) {
              <button
                [class]="'card hand-card c-' + c.color"
                (click)="onCard(c)"
                [disabled]="g.phase !== 'playing'"
              >
                <app-pokemon-sprite [color]="c.color" class="figurine" />
                <span class="value">{{ face(c) }}</span>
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
          <div class="pika-head">
            <img class="pika" [src]="pikachuPixel" alt="Pikachu" />
            <h3>🏆 Meilleurs scores</h3>
          </div>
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
        max-width: 1180px;
        margin: 0 auto;
        padding: 16px;
      }
      h1 {
        margin: 0;
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: clamp(22px, 4vw, 36px);
        letter-spacing: 1px;
        color: #ffcb05;
        text-shadow: 2px 2px 0 #22345c, 0 0 24px rgba(255, 203, 5, 0.25);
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
        margin-bottom: 14px;
      }
      .ball {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: 3px solid #1b2333;
        background: linear-gradient(#ee1515 0 45%, #1b2333 45% 55%, #f4f4f4 55% 100%);
        position: relative;
        flex: none;
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.35);
      }
      .ball::after {
        content: '';
        position: absolute;
        inset: 0;
        margin: auto;
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background: #f4f4f4;
        border: 3px solid #1b2333;
      }
      .panel {
        background: linear-gradient(160deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.03));
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 20px;
        padding: 16px;
        backdrop-filter: blur(8px);
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.25);
      }
      .lobby {
        max-width: 500px;
        margin: 32px auto;
        display: flex;
        flex-direction: column;
        gap: 14px;
        text-align: center;
      }
      .hero {
        display: flex;
        justify-content: center;
        gap: 2px;
      }
      .hero-fig {
        width: 72px;
        height: 72px;
      }
      .title-pika {
        width: 52px;
        height: 52px;
        object-fit: contain;
        filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.35));
        animation: pika-wave 1.2s infinite alternate ease-in-out;
      }
      @keyframes pika-wave {
        from {
          transform: rotate(-6deg) translateY(0);
        }
        to {
          transform: rotate(6deg) translateY(-4px);
        }
      }
      .pika {
        width: 46px;
        height: 46px;
        object-fit: contain;
        image-rendering: pixelated;
        flex: none;
      }
      .pika-mini {
        width: 22px;
        height: 22px;
        object-fit: contain;
        image-rendering: pixelated;
        vertical-align: -4px;
      }
      .pika-head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 10px;
      }
      .pika-head h3 {
        margin: 0;
      }
      .lobby-scores {
        border-top: 1px solid rgba(255, 255, 255, 0.12);
        padding-top: 12px;
        margin-top: 4px;
        text-align: left;
      }
      .lobby-scores h3 {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .modes {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        justify-content: center;
      }
      label {
        display: flex;
        flex-direction: column;
        gap: 6px;
        font-size: 14px;
        color: #c9d3e6;
        text-align: left;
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
        background: #ffcb05;
        border-color: #ffcb05;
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
        margin-top: 8px;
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
        margin: 8px 0 12px;
        color: #ffe9a8;
      }
      .arena {
        display: grid;
        grid-template-columns: minmax(120px, 1fr) auto minmax(120px, 1fr);
        grid-template-rows: auto minmax(180px, auto) auto;
        grid-template-areas:
          '. top .'
          'left center right'
          '. bottom .';
        gap: 12px;
        align-items: center;
        justify-items: center;
        padding: 16px;
        border-radius: 24px;
        border: 1px dashed rgba(255, 255, 255, 0.12);
        background:
          radial-gradient(ellipse at center, rgba(255, 203, 5, 0.1), transparent 65%),
          repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.02) 0 12px, transparent 12px 24px);
        min-height: 430px;
      }
      .seat {
        width: 100%;
        max-width: 220px;
        background: rgba(13, 22, 42, 0.85);
        border: 1px solid #2e3d63;
        border-radius: 14px;
        padding: 9px 12px;
        transition: 0.2s;
      }
      .seat.bot {
        max-width: 170px;
        padding: 6px 10px;
        font-size: 12px;
        opacity: 0.92;
      }
      .seat.human {
        border-color: #3d5a9c;
      }
      .seat.active {
        border-color: #ffcb05;
        box-shadow: 0 0 18px rgba(255, 203, 5, 0.35);
        transform: scale(1.03);
      }
      .seat-top {
        grid-area: top;
      }
      .seat-right {
        grid-area: right;
      }
      .seat-bottom {
        grid-area: bottom;
      }
      .seat-left {
        grid-area: left;
      }
      .seat-name {
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .seat-score {
        color: #aeb9d4;
        font-size: 13px;
        margin: 2px 0 4px;
      }
      .seat-score b {
        color: #ffcb05;
      }
      .seat-cards {
        display: flex;
        align-items: center;
        min-height: 16px;
      }
      .mini {
        width: 11px;
        height: 15px;
        border-radius: 2px;
        border: 1px solid #1b2333;
        background: linear-gradient(#ee1515 0 45%, #1b2333 45% 55%, #f4f4f4 55%);
        margin-right: -3px;
      }
      .count {
        margin-left: 8px;
        color: #aeb9d4;
        font-size: 12px;
      }
      .center {
        grid-area: center;
        display: flex;
        gap: 18px;
        align-items: center;
        justify-content: center;
      }
      .card {
        position: relative;
        width: clamp(84px, 8vw, 112px);
        aspect-ratio: 3 / 4;
        border-radius: 14px;
        border: 3px solid rgba(255, 255, 255, 0.85);
        padding: 0;
        overflow: hidden;
        box-shadow: 0 8px 18px rgba(0, 0, 0, 0.4);
        transition: transform 0.15s, filter 0.15s;
      }
      .card:hover:not(:disabled) {
        transform: translateY(-6px);
        filter: brightness(1.08);
      }
      .card:disabled {
        opacity: 0.75;
        cursor: not-allowed;
      }
      .figurine {
        position: absolute;
        inset: 10% 8% 18%;
      }
      .value {
        position: absolute;
        right: 7px;
        bottom: 5px;
        background: #fff;
        color: #182033;
        border-radius: 999px;
        padding: 0 7px;
        font-size: 14px;
        font-weight: 900;
        box-shadow: 0 2px 5px rgba(0, 0, 0, 0.3);
      }
      .table-card {
        width: clamp(110px, 12vw, 150px);
      }
      .hand-card {
        width: clamp(104px, 12vw, 136px);
        cursor: pointer;
      }
      .hand-card:hover:not(:disabled) {
        transform: translateY(-10px) rotate(-1deg);
      }
      .c-red {
        background: linear-gradient(160deg, #ff6b6b, #c62828);
      }
      .c-yellow {
        background: linear-gradient(160deg, #ffd54f, #f9a825);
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
        background: radial-gradient(
          circle at 50% 42%,
          #ee1515 0 30%,
          #f4f4f4 31% 38%,
          #1b2333 39% 100%
        );
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .back-icon {
        font-size: 26px;
        color: #fff;
      }
      .back small {
        position: absolute;
        bottom: 5px;
        right: 8px;
        color: #fff;
        font-weight: 700;
      }
      .hand-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin: 22px 0 12px;
        gap: 12px;
        flex-wrap: wrap;
      }
      .hand {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
        min-height: 140px;
        padding: 6px 2px 14px;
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
        border-color: #ffcb05;
        box-shadow: 0 0 40px rgba(255, 203, 5, 0.35);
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
      @media (max-width: 860px) {
        .layout {
          grid-template-columns: 1fr;
        }
        .scores {
          order: -1;
        }
      }
      @media (max-width: 640px) {
        :host {
          padding: 10px;
        }
        .arena {
          grid-template-columns: 1fr 1fr;
          grid-template-rows: auto auto auto auto;
          grid-template-areas:
            'top top'
            'left right'
            'center center'
            'bottom bottom';
          min-height: 0;
          padding: 10px;
          gap: 8px;
        }
        .seat,
        .seat.bot {
          max-width: none;
          width: 100%;
        }
        .center {
          gap: 10px;
        }
        .card {
          width: clamp(70px, 20vw, 96px);
        }
        .table-card {
          width: clamp(88px, 24vw, 116px);
        }
        .hand-card {
          width: clamp(76px, 22vw, 104px);
        }
        .hand {
          min-height: 0;
        }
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
  readonly seatOf = seatOf;
  readonly pikachuArt = spriteUrl(PIKACHU, true);
  readonly pikachuPixel = spriteUrl(PIKACHU);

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

  minis(count: number): number[] {
    return Array.from({ length: Math.min(count, 6) }, (_, i) => i);
  }

  start(): void {
    this.svc.create(
      this.mode(),
      this.mode() === 'duo' ? [this.name1(), this.name2()] : [this.name1()],
    );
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
