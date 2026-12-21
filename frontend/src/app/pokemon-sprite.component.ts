import { Component, computed, input, signal } from '@angular/core';

import { POKEMON, spriteUrl } from './sprites';

@Component({
  selector: 'app-pokemon-sprite',
  standalone: true,
  templateUrl: './pokemon-sprite.component.html',
  styleUrl: './pokemon-sprite.component.css',
})
export class PokemonSpriteComponent {
  readonly color = input('red');
  readonly artwork = input(false);
  readonly broken = signal(false);

  readonly info = computed(() => POKEMON[this.color()] ?? POKEMON['wild']);
  readonly url = computed(() => spriteUrl(this.info().id, this.artwork()));
}
