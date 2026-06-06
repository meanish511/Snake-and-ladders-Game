import { SnakeOrLadder } from "./types";

export const BOARD_SNAKES_LADDERS: SnakeOrLadder[] = [
  // Ladders (Start < End)
  { start: 4, end: 14, type: "ladder" },
  { start: 9, end: 31, type: "ladder" },
  { start: 20, end: 38, type: "ladder" },
  { start: 28, end: 84, type: "ladder" },
  { start: 40, end: 59, type: "ladder" },
  { start: 51, end: 67, type: "ladder" },
  { start: 63, end: 81, type: "ladder" },
  { start: 71, end: 91, type: "ladder" },

  // Snakes (Start > End)
  { start: 17, end: 7, type: "snake" },
  { start: 54, end: 34, type: "snake" },
  { start: 62, end: 19, type: "snake" },
  { start: 64, end: 60, type: "snake" },
  { start: 87, end: 24, type: "snake" },
  { start: 93, end: 73, type: "snake" },
  { start: 95, end: 75, type: "snake" },
  { start: 98, end: 79, type: "snake" },
];

export const PLAYER_COLORS = [
  { name: "Crimson Red", value: "#ef4444", border: "#b91c1c", bg: "bg-red-500", text: "text-red-500", rawBg: "#fca5a5" },
  { name: "Cobalt Blue", value: "#3b82f6", border: "#1d4ed8", bg: "bg-blue-500", text: "text-blue-500", rawBg: "#93c5fd" },
  { name: "Emerald Green", value: "#10b981", border: "#047857", bg: "bg-emerald-500", text: "text-emerald-500", rawBg: "#6ee7b7" },
  { name: "Amethyst Purple", value: "#a855f7", border: "#7e22ce", bg: "bg-purple-500", text: "text-purple-500", rawBg: "#d8b4fe" },
  { name: "Sunset Orange", value: "#f97316", border: "#c2410c", bg: "bg-orange-500", text: "text-orange-500", rawBg: "#fdba74" },
  { name: "Teal Cyan", value: "#06b6d4", border: "#0e7490", bg: "bg-cyan-500", text: "text-cyan-500", rawBg: "#67e8f9" },
];

export const AVATARS = ["🦁", "🦖", "🦄", "🐼", "🦊", "🐙", "🐸", "🐧", "🐱", "🤖"];

// Synthesized Sound Generator
let audioCtx: AudioContext | null = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioCtx;
}

export const playSound = (type: "roll" | "ladder" | "snake" | "win" | "extra" | "step", enabled: boolean) => {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (ctx.state === "suspended") {
      ctx.resume();
    }
    const dest = ctx.destination;

    if (type === "step") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(dest);

      osc.type = "sine";
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.1);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } else if (type === "roll") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(dest);

      osc.type = "triangle";
      osc.frequency.setValueAtTime(150 + Math.random() * 50, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);

      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } else if (type === "ladder") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(dest);

      osc.type = "triangle";
      osc.frequency.setValueAtTime(260, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(520, ctx.currentTime + 0.4);

      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);

      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } else if (type === "snake") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(dest);

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(480, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(120, ctx.currentTime + 0.6);

      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.65);

      // Add simple vibrato
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 15; // 15 Hz vibrato
      lfoGain.gain.value = 30; // pitch depth
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      lfo.start();
      osc.start();
      lfo.stop(ctx.currentTime + 0.65);
      osc.stop(ctx.currentTime + 0.65);
    } else if (type === "extra") {
      const now = ctx.currentTime;
      [0, 0.12].forEach((delay, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(dest);

        osc.type = "sine";
        osc.frequency.setValueAtTime(idx === 0 ? 587.33 : 880, now + delay); // D5 -> A5

        gain.gain.setValueAtTime(0.1, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.15);

        osc.start(now + delay);
        osc.stop(now + delay + 0.15);
      });
    } else if (type === "win") {
      const now = ctx.currentTime;
      // Notes: C5 -> E5 -> G5 -> C6
      const freqs = [523.25, 659.25, 783.99, 1046.50];
      freqs.forEach((freq, idx) => {
        const delay = idx * 0.15;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(dest);

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + delay);

        gain.gain.setValueAtTime(0.15, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.4);

        osc.start(now + delay);
        osc.stop(now + delay + 0.4);
      });
    }
  } catch (err) {
    console.warn("Audio Context failed to play sound: ", err);
  }
};

// Calculate SVG coordinate positions for a cell index (1 to 100)
// Return percentage coordinates { x, y } where (0,0) is top-left, (100,100) is bottom-right.
export function getCellCoordinates(cell: number): { x: number; y: number } {
  if (cell < 1) cell = 1;
  if (cell > 100) cell = 100;

  const row = Math.floor((cell - 1) / 10);
  const colInRow = (cell - 1) % 10;
  
  // Left-to-right on even rows (0, 2, 4, 6, 8)
  // Right-to-left on odd rows (1, 3, 5, 7, 9)
  const col = row % 2 === 0 ? colInRow : 9 - colInRow;
  
  // Translate to percentage grid coordinates (from top-left)
  return {
    x: (col + 0.5) * 10,
    y: (9 - row + 0.5) * 10,
  };
}
