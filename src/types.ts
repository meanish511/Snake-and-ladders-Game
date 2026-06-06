export type PlayerType = "human" | "ai";

export interface Player {
  id: string;
  name: string;
  color: string; // Tailwind color class or hex values
  type: PlayerType;
  position: number; // 0 (start) to 100
  avatar: string; // Emoji or short token representation
  isWinner: boolean;
}

export interface SnakeOrLadder {
  start: number;
  end: number;
  type: "snake" | "ladder";
}

export type GamePhase = "setup" | "playing" | "gameover";

export interface GameLog {
  id: string;
  timestamp: string;
  playerName: string;
  playerColor: string;
  message: string;
  type: "roll" | "snake" | "ladder" | "win" | "extra_turn";
}

export interface GameState {
  players: Player[];
  currentPlayerIndex: number;
  phase: GamePhase;
  logs: GameLog[];
  diceValue: number;
  isRolling: boolean;
  consecutiveSixes: number;
}
