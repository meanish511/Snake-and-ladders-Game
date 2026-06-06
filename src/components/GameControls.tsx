import React, { useMemo } from "react";
import { Player, GameState } from "../types";
import { ListRestart, Home, RefreshCw, Trophy, Volume2, VolumeX, Swords, GraduationCap } from "lucide-react";

interface GameControlsProps {
  players: Player[];
  currentPlayerIndex: number;
  onRestart: () => void;
  onExitToSetup: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export default function GameControls({
  players,
  currentPlayerIndex,
  onRestart,
  onExitToSetup,
  soundEnabled,
  onToggleSound,
}: GameControlsProps) {
  const currentPlayer = players[currentPlayerIndex];

  // Rank players dynamically by position (closest to 100) to render a live Leaderboard!
  const sortedLeaderboard = useMemo(() => {
    return [...players].sort((a, b) => b.position - a.position);
  }, [players]);

  return (
    <div className="w-full flex flex-col gap-4" id="game-controls-container">
      {/* Current Turn display element */}
      <div 
        className="rounded-2xl border bg-white p-4 shrink-0 shadow-sm"
        style={{ borderColor: `${currentPlayer?.color}40`, borderLeftWidth: "6px" }}
        id="active-player-banner"
      >
        <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-400 font-bold block">
          Current Turn
        </span>
        <div className="flex items-center justify-between mt-1">
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-md text-white font-sans shrink-0 border border-white"
              style={{ backgroundColor: currentPlayer?.color }}
            >
              <span>{currentPlayer?.avatar}</span>
            </div>
            <div>
              <h2 className="text-lg font-sans font-extrabold text-neutral-800 leading-tight">
                {currentPlayer?.name}
              </h2>
              <span className="text-xs font-mono font-semibold flex items-center gap-1 mt-0.5" style={{ color: currentPlayer?.color }}>
                {currentPlayer?.type === "ai" ? (
                  <span className="inline-flex items-center gap-1.5 bg-neutral-100 rounded px-1.5 py-0.5 text-[10px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                    AI opponent (processing)
                  </span>
                ) : (
                  <span className="text-[10px] bg-neutral-50 px-1.5 py-0.5 rounded text-neutral-500 border border-neutral-100">
                    Human Player (Your Turn)
                  </span>
                )}
                <span className="text-[10px] text-neutral-400 ml-1">
                  • Cell {currentPlayer?.position === 0 ? "Off-board" : currentPlayer?.position}
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Live Standings / Leaderboard Leader panel */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-4 space-y-3 shadow-sm flex-1">
        <h4 className="text-xs font-mono font-extrabold uppercase tracking-widest text-neutral-500 flex items-center gap-1.5 border-b border-neutral-50 pb-2">
          <Trophy size={14} className="text-yellow-500" /> Live Standings
        </h4>
        
        <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1" id="leaderboard-scroller">
          {sortedLeaderboard.map((player, idx) => {
            const isWinner = player.position === 100;
            return (
              <div 
                key={player.id}
                className="flex items-center justify-between p-2 rounded-xl bg-neutral-50/50 hover:bg-neutral-50 border border-neutral-100/50 transition-colors"
              >
                <div className="flex items-center gap-2">
                  {/* Rank Icon or index */}
                  <span className={`text-[10px] font-mono font-extrabold w-4 h-4 rounded-full flex items-center justify-center ${
                    idx === 0 ? "bg-amber-100 text-amber-700 font-extrabold" : "text-neutral-400"
                  }`}>
                    {idx + 1}
                  </span>
                  
                  {/* Avatar */}
                  <span className="text-base">{player.avatar}</span>
                  
                  {/* Name value */}
                  <span className="text-xs font-sans font-bold text-neutral-700 truncate max-w-[120px]">
                    {player.name}
                  </span>

                  {/* AI badge */}
                  {player.type === "ai" && (
                    <span className="text-[8px] font-mono text-neutral-400 border border-neutral-200 px-1 rounded-sm scale-90">
                      BOT
                    </span>
                  )}
                </div>

                {/* Progress cell number */}
                <div className="flex items-center gap-1.5 shrink-0 font-mono">
                  <span className="text-xs font-bold text-neutral-800">
                    {player.position === 0 ? "0" : player.position}
                  </span>
                  <span className="text-[9px] text-neutral-400">/100</span>

                  {/* Tiny progress status circle */}
                  <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: player.color }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Control Utility Buttons */}
      <div className="grid grid-cols-3 gap-2" id="utility-control-group">
        <button
          onClick={onRestart}
          title="Restart same game"
          id="utils-reset-match"
          className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border border-neutral-200 hover:bg-neutral-50 text-neutral-600 hover:text-neutral-800 transition-colors select-none text-xs font-sans font-semibold cursor-pointer"
        >
          <RefreshCw size={16} />
          <span>Reset</span>
        </button>

        <button
          onClick={onExitToSetup}
          title="Return to setup menu"
          id="utils-setup-exit"
          className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border border-neutral-200 hover:bg-neutral-50 text-neutral-600 hover:text-neutral-800 transition-colors select-none text-xs font-sans font-semibold cursor-pointer"
        >
          <Home size={16} />
          <span>Exit</span>
        </button>

        <button
          onClick={onToggleSound}
          title={soundEnabled ? "Mute sounds" : "Unmute sounds"}
          id="utils-sound-btn"
          className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border border-neutral-200 hover:bg-neutral-50 text-neutral-600 hover:text-neutral-800 transition-colors select-none text-xs font-sans font-semibold cursor-pointer"
        >
          {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          <span>Sounds</span>
        </button>
      </div>
    </div>
  );
}
