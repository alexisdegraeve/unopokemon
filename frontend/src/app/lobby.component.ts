import { Component, inject } from '@angular/core';

import { GameService } from './game.service';
import { PokemonSpriteComponent } from './pokemon-sprite.component';
import { ScoreListComponent } from './score-list.component';
import { PIKACHU, spriteUrl } from './sprites';

@Component({
  selector: 'app-lobby',
  standalone: true,
  imports: [PokemonSpriteComponent, ScoreListComponent],
  templateUrl: './lobby.component.html',
  styleUrl: './lobby.component.css',
})
export class LobbyComponent {
  readonly svc = inject(GameService);
  readonly mode = this.svc.mode;
  readonly name1 = this.svc.name1;
  readonly name2 = this.svc.name2;
  readonly pikachuPixel = spriteUrl(PIKACHU);
  readonly pikachuArt = spriteUrl(PIKACHU, true);

  value(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  start(): void {
    this.svc.create(
      this.mode(),
      this.mode() === 'duo' ? [this.name1(), this.name2()] : [this.name1()],
    );
  }
}
