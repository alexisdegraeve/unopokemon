import { Component, inject } from '@angular/core';

import { GameService } from './game.service';
import { colorName } from './cards';

@Component({
  selector: 'app-color-picker',
  standalone: true,
  templateUrl: './color-picker.component.html',
  styleUrl: './color-picker.component.css',
})
export class ColorPickerComponent {
  readonly svc = inject(GameService);
  readonly colors = this.svc.colors;
  readonly colorName = colorName;

  chooseColor(color: string): void {
    const card = this.svc.pendingCard();
    if (card) this.svc.play(card.id, color);
  }
}
