import { Component, inject } from '@angular/core';

import { GameService } from './game.service';
import { PIKACHU, spriteUrl } from './sprites';
import { LobbyComponent } from './lobby.component';
import { LogoComponent } from './logo.component';
import { BoardComponent } from './board.component';
import { HistoryComponent } from './history.component';
import { ScoresComponent } from './scores.component';
import { ColorPickerComponent } from './color-picker.component';
import { EndOverlayComponent } from './end-overlay.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    LobbyComponent,
    LogoComponent,
    BoardComponent,
    HistoryComponent,
    ScoresComponent,
    ColorPickerComponent,
    EndOverlayComponent,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  readonly svc = inject(GameService);
  readonly game = this.svc.game;
  readonly error = this.svc.error;
  readonly pendingCard = this.svc.pendingCard;
  readonly pikachuArt = spriteUrl(PIKACHU, true);

  reset(): void {
    this.svc.reset();
  }
}
