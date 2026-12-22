export interface Card {
  id: string;
  color: string;
  value: string;
}

export interface PlayerView {
  id: string;
  name: string;
  is_bot: boolean;
  color: string;
  card_count: number;
  score: number;
  hand: Card[] | null;
}

export interface HistoryEntry {
  time: string;
  player: string;
  color: string;
  text: string;
}

export interface GameState {
  id: string;
  mode: 'duo' | 'bots';
  round: number;
  phase: 'playing' | 'round_over' | 'game_over';
  current_player: string;
  current_name: string;
  direction: number;
  active_color: string;
  top_card: Card;
  draw_pile: number;
  players: PlayerView[];
  hand: Card[];
  uno_pending: string | null;
  must_play_or_pass: boolean;
  drawn_card: string | null;
  winner: string | null;
  message: string;
  history: HistoryEntry[];
}

export interface BestScore {
  name: string;
  score: number;
  updated_at: string;
}
