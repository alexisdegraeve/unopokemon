import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-creature',
  standalone: true,
  template: `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx="50" cy="90" rx="24" ry="6" fill="#000" opacity=".18" />
      @switch (color()) {
        @case ('red') {
          <path d="M70 68 Q94 58 82 34 Q74 56 66 58 Z" fill="#ff8a3d" />
          <path d="M38 34 L30 14 L50 28 Z" fill="#ef5350" />
          <path d="M62 34 L70 14 L50 28 Z" fill="#ef5350" />
        }
        @case ('yellow') {
          <path d="M72 64 L92 52 L80 48 L94 32 L68 48 Z" fill="#ffd23f" />
          <path d="M38 34 L28 12 L50 28 Z" fill="#fbc02d" />
          <path d="M62 34 L72 12 L50 28 Z" fill="#fbc02d" />
        }
        @case ('green') {
          <path d="M50 30 Q30 10 54 6 Q68 16 54 32 Z" fill="#4caf50" />
          <path d="M50 30 Q46 12 54 6" stroke="#2e7d32" stroke-width="2" fill="none" />
          <path d="M38 34 L32 18 L50 28 Z" fill="#66bb6a" />
          <path d="M62 34 L68 18 L50 28 Z" fill="#66bb6a" />
        }
        @case ('blue') {
          <path d="M72 60 Q94 68 80 86 Q68 76 68 62 Z" fill="#4fc3f7" />
          <path d="M50 30 Q42 18 50 10 Q58 18 50 30 Z" fill="#4fc3f7" />
          <path d="M38 34 L30 18 L50 28 Z" fill="#42a5f5" />
          <path d="M62 34 L70 18 L50 28 Z" fill="#42a5f5" />
        }
        @default {
          <path d="M78 54 L84 40 L88 54 L100 56 L88 62 L84 76 L80 62 L68 58 Z" fill="#ffd54f" />
          <path d="M38 34 L30 14 L50 28 Z" fill="#b39ddb" />
          <path d="M62 34 L70 14 L50 28 Z" fill="#b39ddb" />
        }
      }
      <circle cx="50" cy="56" r="24" [attr.fill]="body()" />
      <ellipse cx="50" cy="64" rx="16" ry="12" fill="#fff" opacity=".22" />
      <circle cx="42" cy="52" r="5" fill="#fff" />
      <circle cx="58" cy="52" r="5" fill="#fff" />
      <circle cx="43" cy="53" r="2.6" fill="#1c2433" />
      <circle cx="59" cy="53" r="2.6" fill="#1c2433" />
      <circle cx="34" cy="62" r="4" fill="#ff7a8a" opacity=".7" />
      <circle cx="66" cy="62" r="4" fill="#ff7a8a" opacity=".7" />
      <path
        d="M45 65 Q50 70 55 65"
        stroke="#1c2433"
        stroke-width="2"
        fill="none"
        stroke-linecap="round"
      />
    </svg>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        height: 100%;
      }
      svg {
        display: block;
        width: 100%;
        height: 100%;
      }
    `,
  ],
})
export class CreatureComponent {
  readonly color = input('red');

  readonly body = computed(() => {
    const colors: Record<string, string> = {
      red: '#ef5350',
      yellow: '#fbc02d',
      green: '#66bb6a',
      blue: '#42a5f5',
      wild: '#9575cd',
    };
    return colors[this.color()] ?? '#90a4ae';
  });
}
