import React, { useState } from "react";
import { Player, PlayerType } from "../types";
import { PLAYER_COLORS, AVATARS, playSound } from "../constants";
import { Users, Bot, HelpCircle, User, Sparkles, Volume2, VolumeX, ShieldQuestion } from "lucide-react";

interface SetupScreenProps {
  onStartGame: (players: Player[]) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export default function SetupScreen({ onStartGame, soundEnabled, onToggleSound }: SetupScreenProps) {
  const [numPlayers, setNumPlayers] = useState<number>(2);
  const [customPlayers, setCustomPlayers] = useState<Array<{
    name: string;
    color: string;
    type: PlayerType;
    avatar: string;
  }>>([
    { name: "Explorer Red", color: PLAYER_COLORS[0].value, type: "human", avatar: "🦁" },
    { name: "Cosmo Blue", color: PLAYER_COLORS[1].value, type: "human", avatar: "🦄" },
    { name: "Bot Green", color: PLAYER_COLORS[2].value, type: "ai", avatar: "🤖" },
    { name: "Bot Orange", color: PLAYER_COLORS[4].value, type: "ai", avatar: "🦊" },
  ]);

  const handleNumPlayersChange = (num: number) => {
    setNumPlayers(num);
    // Ensure the state list adapts nicely
    if (customPlayers.length < num) {
      const added: typeof customPlayers = [];
      for (let i = customPlayers.length; i < num; i++) {
        // Find first unused color
        const usedColors = customPlayers.map(p => p.color).concat(added.map(p => p.color));
        const freeColor = PLAYER_COLORS.find(c => !usedColors.includes(c.value)) || PLAYER_COLORS[i % PLAYER_COLORS.length];
        
        // Find unused avatar
        const usedAvatars = customPlayers.map(p => p.avatar).concat(added.map(p => p.avatar));
        const freeAvatar = AVATARS.find(a => !usedAvatars.includes(a)) || AVATARS[i % AVATARS.length];

        const isAI = i >= 2; // Default 3rd & 4th player to AI
        added.push({
          name: isAI ? `Bot ${freeColor.name.split(" ")[1]}` : `Player ${i + 1}`,
          color: freeColor.value,
          type: isAI ? "ai" : "human",
          avatar: freeAvatar,
        });
      }
      setCustomPlayers([...customPlayers, ...added]);
    }
  };

  const updatePlayerField = (index: number, field: string, value: any) => {
    setCustomPlayers(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      
      // Auto-update default names if user toggles Human/AI
      if (field === "type") {
        const isAI = value === "ai";
        const colorObj = PLAYER_COLORS.find(c => c.value === copy[index].color);
        const nameType = colorObj ? colorObj.name.split(" ")[1] : "Bot";
        
        if (isAI && copy[index].name.startsWith("Player")) {
          copy[index].name = `Bot ${nameType}`;
        } else if (!isAI && copy[index].name.startsWith("Bot")) {
          copy[index].name = `Player ${index + 1}`;
        }

        // Auto-assign Robot/Fox to AI or suitable creature to human
        if (isAI && copy[index].avatar === "🦁") {
          copy[index].avatar = "🤖";
        } else if (!isAI && copy[index].avatar === "🤖") {
          copy[index].avatar = "🦁";
        }
      }
      return copy;
    });
  };

  const activePlayersList = customPlayers.slice(0, numPlayers);

  const startNewGame = () => {
    playSound("extra", soundEnabled);
    const configured: Player[] = activePlayersList.map((cp, idx) => ({
      id: `p-${idx + 1}`,
      name: cp.name.trim() || `Player ${idx + 1}`,
      color: cp.color,
      type: cp.type,
      position: 0, // starts off-board
      avatar: cp.avatar,
      isWinner: false,
    }));
    onStartGame(configured);
  };

  return (
    <div className="w-full max-w-xl mx-auto rounded-3xl border border-neutral-200 bg-white shadow-2xl p-6 sm:p-8 space-y-6 md:space-y-8" id="setup-card">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
        <div>
          <span className="text-xs font-mono tracking-wider font-semibold uppercase text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">Classic Board Game</span>
          <h1 className="text-3xl font-sans font-extrabold tracking-tight text-neutral-800 mt-1 flex items-center gap-2">
            Snakes & Ladders
          </h1>
        </div>
        <button
          onClick={onToggleSound}
          className="p-2.5 rounded-xl border border-neutral-200 hover:bg-neutral-50 transition-colors text-neutral-500 hover:text-neutral-700"
          title={soundEnabled ? "Mute sounds" : "Unmute sounds"}
          id="sound-toggle-btn"
        >
          {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </button>
      </div>

      {/* Description */}
      <p className="text-sm text-neutral-500 leading-relaxed">
        Roll the dice, climb the ladders, and watch out for the slippery snakes in this polished rendition of the ancient Indian board game <strong>Gyan Chaupar</strong> (Moksha Patam). Perfect for competing solo against smart bots or with friends using pass-and-play!
      </p>

      {/* Player Count Buttons */}
      <div className="space-y-3">
        <label className="text-sm font-semibold text-neutral-700 flex items-center gap-1.5">
          <Users size={16} /> Number of Players
        </label>
        <div className="grid grid-cols-3 gap-3" id="player-count-grid">
          {[2, 3, 4].map(num => (
            <button
              key={num}
              onClick={() => handleNumPlayersChange(num)}
              type="button"
              id={`pcount-btn-${num}`}
              className={`py-3 px-4 rounded-2xl font-semibold border-2 transition-all ${
                numPlayers === num
                  ? "border-emerald-500 bg-emerald-50/50 text-emerald-700 font-extrabold shadow-sm"
                  : "border-neutral-200 hover:border-neutral-300 bg-white text-neutral-600"
              }`}
            >
              {num} Players
            </button>
          ))}
        </div>
      </div>

      {/* Customization Details */}
      <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1" id="custom-players-scroll">
        <label className="text-sm font-semibold text-neutral-700 block sticky top-0 bg-white pb-1">
          Customize Joueurs & Competitors
        </label>
        
        {activePlayersList.map((player, idx) => (
          <div
            key={idx}
            className="p-4 rounded-2xl border border-neutral-100 bg-neutral-50/50 space-y-4 shadow-sm"
          >
            {/* Row 1: Name, Avatar, AI toggle */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              {/* Index & Avatar select */}
              <div className="col-span-12 sm:col-span-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-neutral-200 text-neutral-700 text-xs font-bold font-mono flex items-center justify-center">
                  {idx + 1}
                </span>
                <select
                  value={player.avatar}
                  onChange={(e) => updatePlayerField(idx, "avatar", e.target.value)}
                  className="bg-white border border-neutral-200 rounded-xl px-2.5 py-1.5 text-lg cursor-pointer focus:outline-none focus:border-emerald-500 font-mono shadow-sm"
                >
                  {AVATARS.map(av => (
                    <option key={av} value={av}>{av}</option>
                  ))}
                </select>
                <span className="text-xs text-neutral-400">Token</span>
              </div>

              {/* Name Input */}
              <div className="col-span-12 sm:col-span-5">
                <input
                  type="text"
                  maxLength={15}
                  value={player.name}
                  onChange={(e) => updatePlayerField(idx, "name", e.target.value)}
                  className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-1.5 text-sm font-medium focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 shadow-sm"
                  placeholder={`Player ${idx + 1}`}
                />
              </div>

              {/* AI vs Human toggle */}
              <div className="col-span-12 sm:col-span-3 flex justify-end">
                <div className="inline-flex rounded-xl p-1 bg-neutral-200/60" id={`ai-toggle-group-${idx}`}>
                  <button
                    type="button"
                    onClick={() => updatePlayerField(idx, "type", "human")}
                    className={`px-3 py-1 text-xs rounded-lg font-medium transition-all flex items-center gap-1 ${
                      player.type === "human"
                        ? "bg-white text-neutral-800 shadow-sm font-semibold"
                        : "text-neutral-500 hover:text-neutral-700"
                    }`}
                  >
                    <User size={12} /> Human
                  </button>
                  <button
                    type="button"
                    onClick={() => updatePlayerField(idx, "type", "ai")}
                    className={`px-3 py-1 text-xs rounded-lg font-medium transition-all flex items-center gap-1 ${
                      player.type === "ai"
                        ? "bg-white text-neutral-800 shadow-sm font-semibold"
                        : "text-neutral-500 hover:text-neutral-700"
                    }`}
                  >
                    <Bot size={12} /> Bot
                  </button>
                </div>
              </div>
            </div>

            {/* Color select palette */}
            <div className="flex items-center gap-3">
              <span className="text-xs text-neutral-500 font-medium">Color:</span>
              <div className="flex flex-wrap gap-2">
                {PLAYER_COLORS.map(c => {
                  const isUsed = activePlayersList.some((p, pIdx) => p.color === c.value && pIdx !== idx);
                  const isCurrent = player.color === c.value;
                  return (
                    <button
                      key={c.value}
                      type="button"
                      disabled={isUsed}
                      onClick={() => updatePlayerField(idx, "color", c.value)}
                      style={{ backgroundColor: c.value }}
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                        isCurrent 
                          ? "ring-2 ring-offset-2 ring-neutral-700 scale-110 shadow-md" 
                          : "opacity-80 hover:opacity-100"
                      } ${isUsed ? "opacity-20 cursor-not-allowed scale-75" : ""}`}
                      title={isUsed ? `${c.name} already selected` : c.name}
                    >
                      {isCurrent && (
                        <span className="w-1.5 h-1.5 rounded-full bg-white shadow-sm" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Play Controls / Tips */}
      <div className="pt-2">
        <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-4 flex gap-3 text-xs text-amber-800 leading-normal mb-6">
          <Sparkles className="text-amber-500 shrink-0 mt-0.5" size={16} />
          <div>
            <strong className="font-semibold block mb-0.5">Rule Highlight:</strong>
            Rolling a <strong className="font-bold">6</strong> grants you an extra bonus roll! But beware: rolling <strong className="font-bold">three 6s in a row</strong> restarts your streak tally and your turn ends with no movement for the third roll.
          </div>
        </div>

        <button
          onClick={startNewGame}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 px-6 rounded-2xl shadow-lg shadow-emerald-600/20 active:translate-y-0.5 transition-all text-base flex items-center justify-center gap-2 select-none"
          id="btn-play-game"
        >
          <Sparkles size={18} /> Let's Play Snakes & Ladders!
        </button>
      </div>
    </div>
  );
}
