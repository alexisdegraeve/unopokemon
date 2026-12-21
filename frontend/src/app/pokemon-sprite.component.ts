import { Component, computed, input, signal } from '@angular/core';

import { POKEMON, spriteUrl } from './sprites';

@Component({
  selector: 'app-pokemon-sprite',
  standalone: true,
  template: `
    @if (broken()) {
      <span class="fallback">🎴</span>
    } @else {
      <img
        [src]="url()"
        [alt]="info().name"
        [class.pixel]="!artwork()"
        (error)="broken.set(true)"
        loading="lazy"
        decoding="async"
      />
    }
  `,
  styles: [
    `
      :host {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
      }
      img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        filter: drop-shadow(0 4px 4px rgba(0, 0, 0, 0.35));
      }
      img.pixel {
        image-rendering: pixelated;
      }
      .fallback {
        font-size: 30px;
      }
    `,
  ],
})
export class PokemonSpriteComponent {
  readonly color = input('red');
  readonly artwork = input(false);
  readonly broken = signal(false);

  readonly info = computed(() => POKEMON[this.color()] ?? POKEMON['wild']);
  readonly url = computed(() => spriteUrl(this.info().id, this.artwork()));
}
