import React, { useMemo } from "react";
import { Player, SnakeOrLadder } from "../types";
import { BOARD_SNAKES_LADDERS, getCellCoordinates, PLAYER_COLORS } from "../constants";
import { ArrowUpRight, ShieldCheck, Flame } from "lucide-react";

interface GameBoardProps {
  players: Player[];
  activePlayerId: string;
}

export default function GameBoard({ players, activePlayerId }: GameBoardProps) {
  // We'll generate the 100 cells for the board grid.
  // We'll layout rows from row 9 down to row 0, so 100 is at the top and 1 is at the bottom.
  const gridCells = useMemo(() => {
    const cells = [];
    for (let r = 9; r >= 0; r--) {
      const rowNum = r;
      // For each row, calculate columns.
      // Even row index (0, 2, 4, etc.) goes cols 0-9 (Left-to-Right)
      // Odd row index (1, 3, 5, etc.) goes cols 9-0 (Right-to-Left)
      // In terms of actual target cell numbers:
      // Row 9 contains 91-100.
      // Row 0 contains 1-10.
      const rowCells = [];
      for (let c = 0; c < 10; c++) {
        const cellVal = rowNum % 2 === 0
          ? (rowNum * 10) + c + 1
          : (rowNum * 10) + (9 - c) + 1;
        rowCells.push(cellVal);
      }
      cells.push(...rowCells);
    }
    return cells;
  }, []);

  // Map players to their current cells
  const playersByCell = useMemo(() => {
    const map: Record<number, Player[]> = {};
    players.forEach(p => {
      if (p.position > 0) {
        if (!map[p.position]) {
          map[p.position] = [];
        }
        map[p.position].push(p);
      }
    });
    return map;
  }, [players]);

  // Math helper to get token render offset when multiple tokens occupy the same cell.
  const getTokenOffset = (indexOnCell: number, totalOnCell: number) => {
    if (totalOnCell <= 1) return { dx: 0, dy: 0 };
    
    // Scale spacing relative to cell size of 10%
    if (totalOnCell === 2) {
      return indexOnCell === 0 
        ? { dx: -1.4, dy: -1.4 } 
        : { dx: 1.4, dy: 1.4 };
    }
    if (totalOnCell === 3) {
      if (indexOnCell === 0) return { dx: -1.7, dy: -1.2 };
      if (indexOnCell === 1) return { dx: 1.7, dy: -1.2 };
      return { dx: 0, dy: 1.7 };
    }
    // 4 or more players
    if (indexOnCell === 0) return { dx: -1.8, dy: -1.8 };
    if (indexOnCell === 1) return { dx: 1.8, dy: -1.8 };
    if (indexOnCell === 2) return { dx: -1.8, dy: 1.8 };
    return { dx: 1.8, dy: 1.8 };
  };

  // Check if a cell is start/end of snakes and ladders, for visual indicators
  const specialCells = useMemo(() => {
    const boardState: Record<number, { type: "snake" | "ladder"; target: number; color: string }> = {};
    BOARD_SNAKES_LADDERS.forEach(item => {
      boardState[item.start] = { 
        type: item.type, 
        target: item.end,
        color: item.type === "snake" ? "bg-red-50 text-red-600 border-red-200" : "bg-emerald-50 text-emerald-600 border-emerald-200"
      };
    });
    return boardState;
  }, []);

  return (
    <div className="relative w-full aspect-square max-w-[550px] mx-auto rounded-2xl overflow-hidden border-4 border-neutral-800 bg-amber-50/20 shadow-xl" id="board-viewport">
      {/* 10x10 Squares Grid */}
      <div className="grid grid-cols-10 grid-rows-10 w-full h-full select-none" id="board-grid">
        {gridCells.map((val) => {
          const isSpecial = specialCells[val];
          const hasPlayers = playersByCell[val] || [];
          const isStartRow = Math.floor((val - 1) / 10) === 0;
          const isEndRow = Math.floor((val - 1) / 10) === 9;
          
          // Background cell styling
          const isEvenRow = Math.floor((val - 1) / 10) % 2 === 0;
          const isEvenCol = (val - 1) % 2 === 0;
          const isAlternate = isEvenRow ? isEvenCol : !isEvenCol;

          // Distinct beautiful block colors
          let cellBg = isAlternate 
            ? "bg-stone-100 hover:bg-stone-200/80" 
            : "bg-orange-50/50 hover:bg-orange-100/50";
          
          if (val === 100) {
            cellBg = "bg-yellow-100 hover:bg-yellow-200";
          } else if (val === 1) {
            cellBg = "bg-blue-100 hover:bg-blue-200";
          }

          return (
            <div
              key={val}
              id={`cell-${val}`}
              className={`relative flex flex-col justify-between p-1 border border-neutral-200/70 transition-colors duration-150 ${cellBg}`}
            >
              {/* Cell Label Number */}
              <span className={`text-[10px] sm:text-xs font-mono font-bold leading-none ${
                val === 100 ? "text-yellow-700" : val === 1 ? "text-blue-700" : "text-neutral-500"
              }`}>
                {val}
              </span>

              {/* Special Indicator Badges inside cells */}
              {isSpecial && (
                <div 
                  className={`absolute top-0.5 right-0.5 text-[8px] px-1 py-0.2 rounded border font-sans font-bold flex items-center gap-[1px] shadow-sm transform scale-95 origin-top-right ${isSpecial.color}`}
                  title={`${isSpecial.type === "snake" ? "Snake" : "Ladder"}: leads to ${isSpecial.target}`}
                >
                  <span className="capitalize text-[7px]">{isSpecial.type[0]}</span>
                  <span>➔</span>
                  <span>{isSpecial.target}</span>
                </div>
              )}

              {/* Unique Labels for Start / Finish cells */}
              {val === 1 && (
                <span className="text-[8px] sm:text-[10px] font-sans font-extrabold text-blue-700 uppercase tracking-tight text-center pb-1">
                  Start
                </span>
              )}
              {val === 100 && (
                <span className="text-[8px] sm:text-[10px] font-sans font-extrabold text-amber-700 uppercase tracking-tight text-center pb-1 animate-pulse flex items-center justify-center gap-0.5">
                  🏆 Finish
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* SVG Layer containing visual Snakes and Ladders vectors */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none select-none z-10"
        viewBox="0 0 100 100"
        id="board-svg-decorations"
      >
        <defs>
          {/* Snakes Gradients */}
          <linearGradient id="snakeGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="50%" stopColor="#b91c1c" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </linearGradient>
          <linearGradient id="snakeGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#c2410c" />
          </linearGradient>

          {/* Ladders Gradients */}
          <linearGradient id="ladderGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>

          {/* Ladder Glow Filter */}
          <filter id="shadow" x="-5%" y="-5%" width="110%" height="110%">
            <feDropShadow dx="0" dy="0.6" stdDeviation="0.4" floodColor="#000000" floodOpacity="0.4" />
          </filter>
        </defs>

        {/* 1. DRAW LADDERS FIRST (under snakes so crossing points look correct) */}
        {BOARD_SNAKES_LADDERS.filter(item => item.type === "ladder").map((ladder, index) => {
          const startPt = getCellCoordinates(ladder.start);
          const endPt = getCellCoordinates(ladder.end);

          // Calculate perpendicular spacing vector for side rails
          const dx = endPt.x - startPt.x;
          const dy = endPt.y - startPt.y;
          const len = Math.sqrt(dx * dx + dy * dy);
          
          const px = (-dy / len) * 2.0; // ladder half-width offset in percentage coordinates
          const py = (dx / len) * 2.0;

          const leftStart = { x: startPt.x - px, y: startPt.y - py };
          const leftEnd = { x: endPt.x - px, y: endPt.y - py };
          
          const rightStart = { x: startPt.x + px, y: startPt.y + py };
          const rightEnd = { x: endPt.x + px, y: endPt.y + py };

          // Build rungs list
          const rungs = [];
          const rungSpacing = 6.0; // distance in coordinates %
          const numRungs = Math.max(3, Math.floor(len / rungSpacing));
          
          for (let i = 1; i < numRungs; i++) {
            const t = i / numRungs;
            const rx1 = leftStart.x + (leftEnd.x - leftStart.x) * t;
            const ry1 = leftStart.y + (leftEnd.y - leftStart.y) * t;
            const rx2 = rightStart.x + (rightEnd.x - rightStart.x) * t;
            const ry2 = rightStart.y + (rightEnd.y - rightStart.y) * t;
            rungs.push({ rx1, ry1, rx2, ry2 });
          }

          return (
            <g key={`ladder-${index}`} filter="url(#shadow)" className="opacity-90">
              {/* Glowing anchor dots at base and top */}
              <circle cx={startPt.x} cy={startPt.y} r="2.2" fill="#10b981" fillOpacity="0.15" stroke="#10b981" strokeWidth="0.4" strokeDasharray="0.8,0.8" />
              <circle cx={endPt.x} cy={endPt.y} r="2.2" fill="#10b981" fillOpacity="0.15" stroke="#10b981" strokeWidth="0.4" strokeDasharray="0.8,0.8" />

              {/* Side Rails */}
              <line x1={leftStart.x} y1={leftStart.y} x2={leftEnd.x} y2={leftEnd.y} stroke="url(#ladderGrad)" strokeWidth="0.9" strokeLinecap="round" />
              <line x1={rightStart.x} y1={rightStart.y} x2={rightEnd.x} y2={rightEnd.y} stroke="url(#ladderGrad)" strokeWidth="0.9" strokeLinecap="round" />

              {/* Rungs */}
              {rungs.map((r, rIdx) => (
                <line
                  key={`rung-${rIdx}`}
                  x1={r.rx1}
                  y1={r.ry1}
                  x2={r.rx2}
                  y2={r.ry2}
                  stroke="#78350f"
                  strokeWidth="0.75"
                  strokeLinecap="round"
                />
              ))}
            </g>
          );
        })}

        {/* 2. DRAW SNAKES SECOND */}
        {BOARD_SNAKES_LADDERS.filter(item => item.type === "snake").map((snake, index) => {
          const startPt = getCellCoordinates(snake.start); // Head position
          const endPt = getCellCoordinates(snake.end);     // Tail position

          // Compute a curvy S path between start (head) and end (tail)
          const dx = endPt.x - startPt.x;
          const dy = endPt.y - startPt.y;
          const len = Math.sqrt(dx * dx + dy * dy);

          // Control point wave heights scaled by snake length
          // Normal vector multipliers to generate left/right slither
          // Normal vectors: (-dy/len, dx/len)
          const nx = -dy / len;
          const ny = dx / len;

          const amplitude1 = len * 0.15 * (index % 2 === 0 ? 1 : -1);
          const amplitude2 = len * 0.15 * (index % 2 === 0 ? -1 : 1);

          // Control points creation
          const cx1 = startPt.x + dx * 0.25 + nx * amplitude1;
          const cy1 = startPt.y + dy * 0.25 + ny * amplitude1;

          const cx2 = startPt.x + dx * 0.75 + nx * amplitude2;
          const cy2 = startPt.y + dy * 0.75 + ny * amplitude2;

          const dPath = `M ${startPt.x} ${startPt.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${endPt.x} ${endPt.y}`;

          return (
            <g key={`snake-${index}`} filter="url(#shadow)" className="opacity-95">
              {/* Highlight warns of the hazard */}
              <circle cx={startPt.x} cy={startPt.y} r="2.2" fill="#ef4444" fillOpacity="0.1" stroke="#ef4444" strokeWidth="0.4" strokeDasharray="0.8,0.8" />

              {/* Snake Body Line (tapered tail fallback using multiple lines or thick curve) */}
              <path
                d={dPath}
                fill="none"
                stroke={index % 2 === 0 ? "url(#snakeGrad1)" : "url(#snakeGrad2)"}
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Inner slithery pattern strip */}
              <path
                d={dPath}
                fill="none"
                stroke="#fff"
                strokeOpacity="0.45"
                strokeWidth="0.3"
                strokeDasharray="0.6,1.4"
                strokeLinecap="round"
              />

              {/* Snake Head */}
              <circle
                cx={startPt.x}
                cy={startPt.y}
                r="1.25"
                fill="#7f1d1d"
              />

              {/* Eyes */}
              <circle cx={startPt.x - 0.3} cy={startPt.y - 0.2} r="0.25" fill="#fff" />
              <circle cx={startPt.x - 0.3} cy={startPt.y - 0.2} r="0.12" fill="#000" />
              <circle cx={startPt.x + 0.3} cy={startPt.y - 0.2} r="0.25" fill="#fff" />
              <circle cx={startPt.x + 0.3} cy={startPt.y - 0.2} r="0.12" fill="#000" />

              {/* Little red tongue */}
              <path
                d={`M ${startPt.x} ${startPt.y - 1.25} L ${startPt.x} ${startPt.y - 1.8}`}
                stroke="#ef4444"
                strokeWidth="0.25"
                fill="none"
              />
            </g>
          );
        })}
      </svg>

      {/* Render Players' Tokens Layer */}
      <div className="absolute inset-0 pointer-events-none select-none z-20" id="board-tokens-container">
        {players.map((player) => {
          if (player.position < 1) return null;

          const baseCoord = getCellCoordinates(player.position);
          
          // Get offset coordinates in case multiple players are on the same cell
          const cellPlayers = playersByCell[player.position] || [];
          const idxOnCell = cellPlayers.findIndex(p => p.id === player.id);
          const offset = getTokenOffset(idxOnCell >= 0 ? idxOnCell : 0, cellPlayers.length);

          const finalX = baseCoord.x + offset.dx;
          const finalY = baseCoord.y + offset.dy;
          const isActive = player.id === activePlayerId;

          return (
            <div
              key={player.id}
              className={`absolute flex items-center justify-center transition-all duration-300 ease-out`}
              style={{
                left: `${finalX}%`,
                top: `${finalY}%`,
                transform: "translate(-50%, -50%)",
                width: "9%",
                height: "9%",
              }}
            >
              {/* Token Marker ring */}
              <div 
                className={`relative w-8 h-8 rounded-full flex items-center justify-center shadow-lg transition-transform text-base sm:text-lg select-none ${
                  isActive ? "ring-4 ring-white scale-125 z-30 animate-bounce" : "scale-100 z-20"
                }`}
                style={{ 
                  backgroundColor: player.color, 
                  border: `2.5px solid white`,
                  boxShadow: isActive ? "0 10px 15px -3px rgba(0, 0, 0, 0.4)" : "0 4px 6px -1px rgba(0, 0, 0, 0.3)"
                }}
              >
                {/* Avatar expression inside */}
                <span>{player.avatar}</span>

                {/* Turn Arrow Indicator directly above the active player */}
                {isActive && (
                  <span className="absolute -top-3 left-1/2 transform -translate-x-1/2 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neutral-900 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-neutral-900"></span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
