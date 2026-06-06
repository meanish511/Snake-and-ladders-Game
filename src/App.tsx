import React, { useState, useEffect, useCallback, useRef } from "react";
import { Player, GameState, GameLog, GamePhase } from "./types";
import { BOARD_SNAKES_LADDERS, playSound, PLAYER_COLORS } from "./constants";
import SetupScreen from "./components/SetupScreen";
import GameBoard from "./components/GameBoard";
import GameControls from "./components/GameControls";
import Dice from "./components/Dice";
import HistoryLog from "./components/HistoryLog";
import { Sparkles, Trophy, RotateCcw, Home, Swords, UserPlus, Info, Compass, HelpCircle } from "lucide-react";

export default function App() {
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [phase, setPhase] = useState<GamePhase>("setup");
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState<number>(0);
  const [logs, setLogs] = useState<GameLog[]>([]);
  const [diceValue, setDiceValue] = useState<number>(1);
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [isMoving, setIsMoving] = useState<boolean>(false);
  const [consecutiveSixes, setConsecutiveSixes] = useState<number>(0);
  const [showWinnerModal, setShowWinnerModal] = useState<boolean>(false);
  
  // Ref to prevent multiple triggers
  const lockRef = useRef<boolean>(false);

  // Helper to add logs to log list
  const addLog = useCallback((
    playerName: string,
    playerColor: string,
    message: string,
    type: GameLog["type"]
  ) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLogs((prev) => [
      ...prev,
      {
        id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        timestamp,
        playerName,
        playerColor,
        message,
        type,
      },
    ]);
  }, []);

  // Set up a game with customized players
  const handleStartGame = (configuredPlayers: Player[]) => {
    setPlayers(configuredPlayers);
    setCurrentPlayerIndex(0);
    setLogs([]);
    setDiceValue(1);
    setIsRolling(false);
    setIsMoving(false);
    setConsecutiveSixes(0);
    setShowWinnerModal(false);
    setPhase("playing");
    lockRef.current = false;

    addLog(
      "Game Host",
      "#4b5563",
      `The match starts! Good luck, ${configuredPlayers.map((p) => p.name).join(", ")}.`,
      "roll"
    );
  };

  // Reset the active play match (keep identical players, zero progress)
  const handleRestartGame = () => {
    playSound("extra", soundEnabled);
    const resetList = players.map((p) => ({
      ...p,
      position: 0,
      isWinner: false,
    }));
    setPlayers(resetList);
    setCurrentPlayerIndex(0);
    setLogs([]);
    setDiceValue(1);
    setIsRolling(false);
    setIsMoving(false);
    setConsecutiveSixes(0);
    setShowWinnerModal(false);
    lockRef.current = false;

    addLog(
      "Game Host",
      "#4b5563",
      "The game has been restarted! Roll to start your journey.",
      "roll"
    );
  };

  // Return to the setup launcher screen
  const handleExitToSetup = () => {
    playSound("extra", soundEnabled);
    setPhase("setup");
    setPlayers([]);
    setCurrentPlayerIndex(0);
    setLogs([]);
    setDiceValue(1);
    setIsRolling(false);
    setIsMoving(false);
    setConsecutiveSixes(0);
    setShowWinnerModal(false);
    lockRef.current = false;
  };

  // Cycle index to next player, taking special turns/sixes into account
  const advanceToNextPlayer = (lastRollVal: number, list: Player[], idx: number) => {
    if (phase !== "playing") return;

    const currentP = list[idx];
    
    // Check if the roll was a 6 and they didn't hit consecutive rules
    if (lastRollVal === 6) {
      if (consecutiveSixes + 1 >= 3) {
        addLog(
          currentP.name,
          currentP.color,
          `Rolled a 6... but that is 3 consecutive sixes! Turn ends immediately.`,
          "extra_turn"
        );
        setConsecutiveSixes(0);
        // Move to next player
        setCurrentPlayerIndex((idx + 1) % list.length);
      } else {
        addLog(
          currentP.name,
          currentP.color,
          `Rolled a 6! Receives a free bonus roll.`,
          "extra_turn"
        );
        playSound("extra", soundEnabled);
        setConsecutiveSixes((prev) => prev + 1);
        // Keep currentPlayerIndex the same
      }
    } else {
      // Normal roll, clear sixes streak, cycle turn
      setConsecutiveSixes(0);
      setCurrentPlayerIndex((idx + 1) % list.length);
    }
  };

  // Step-by-Step interactive token movement
  const movePlayerStepByStep = async (playerIdx: number, steps: number) => {
    setIsMoving(true);
    let currentPos = players[playerIdx].position;
    let target = currentPos + steps;

    // Bounce-back calculation:
    // If target > 100, they bounce back from the surplus remainder.
    let isBouncing = false;
    let finalTarget = target;
    if (target > 100) {
      isBouncing = true;
      finalTarget = 100 - (target - 100);
    }

    addLog(
      players[playerIdx].name,
      players[playerIdx].color,
      `Rolled a ${steps} and moves from cell ${currentPos === 0 ? "Start" : currentPos} to ${finalTarget}.`,
      "roll"
    );

    // 1. Move forward cell-by-cell (up to 100 or final steps)
    const forwardSteps = target > 100 ? (100 - currentPos) : steps;
    const listCopy = [...players];

    for (let i = 0; i < forwardSteps; i++) {
      currentPos += 1;
      // update state
      listCopy[playerIdx] = { ...listCopy[playerIdx], position: currentPos };
      setPlayers([...listCopy]);
      playSound("step", soundEnabled);
      await new Promise((resolve) => setTimeout(resolve, 200));
    }

    // 2. If bounced, move backward cell-by-cell
    if (isBouncing) {
      const backwardSteps = target - 100;
      for (let i = 0; i < backwardSteps; i++) {
        currentPos -= 1;
        listCopy[playerIdx] = { ...listCopy[playerIdx], position: currentPos };
        setPlayers([...listCopy]);
        playSound("step", soundEnabled);
        await new Promise((resolve) => setTimeout(resolve, 200));
      }
    }

    // Give it a brief pause
    await new Promise((resolve) => setTimeout(resolve, 300));

    // 3. Check for Snakes and Ladders
    const landedOnSpecial = BOARD_SNAKES_LADDERS.find((item) => item.start === currentPos);
    
    if (landedOnSpecial) {
      if (landedOnSpecial.type === "ladder") {
        playSound("ladder", soundEnabled);
        addLog(
          players[playerIdx].name,
          players[playerIdx].color,
          `✦ Fantastic! Lands on a LADDER and climbs from ${currentPos} up to ${landedOnSpecial.end}!`,
          "ladder"
        );
        
        currentPos = landedOnSpecial.end;
        listCopy[playerIdx] = { ...listCopy[playerIdx], position: currentPos };
        setPlayers([...listCopy]);
      } else if (landedOnSpecial.type === "snake") {
        playSound("snake", soundEnabled);
        addLog(
          players[playerIdx].name,
          players[playerIdx].color,
          `🐍 Oh no, warning! Bitten by a SNAKE and slides down from ${currentPos} to ${landedOnSpecial.end}...`,
          "snake"
        );
        
        currentPos = landedOnSpecial.end;
        listCopy[playerIdx] = { ...listCopy[playerIdx], position: currentPos };
        setPlayers([...listCopy]);
      }
      
      // Let special movement resolve visually
      await new Promise((resolve) => setTimeout(resolve, 400));
    }

    // 4. Check for Winner
    if (currentPos === 100) {
      playSound("win", soundEnabled);
      addLog(
        players[playerIdx].name,
        players[playerIdx].color,
        `👑 CHAMPION! Reached cell 100. ${players[playerIdx].name} Wins the Game!`,
        "win"
      );
      
      const finishedList = listCopy.map((p, idx) => ({
        ...p,
        isWinner: idx === playerIdx,
      }));
      setPlayers(finishedList);
      setPhase("gameover");
      setShowWinnerModal(true);
      setIsMoving(false);
      return;
    }

    // Turn wraps up
    setIsMoving(false);
    advanceToNextPlayer(steps, listCopy, playerIdx);
  };

  // Primary Action roll wrapper
  const rollDice = async () => {
    if (isRolling || isMoving || phase !== "playing") return;

    playSound("roll", soundEnabled);
    setIsRolling(true);

    // Roll duration simulation
    await new Promise((resolve) => setTimeout(resolve, 800));

    const finalRoll = Math.floor(Math.random() * 6) + 1;
    setDiceValue(finalRoll);
    setIsRolling(false);

    // Proceed to movement
    movePlayerStepByStep(currentPlayerIndex, finalRoll);
  };

  // Bot automator trigger
  useEffect(() => {
    if (phase !== "playing" || isRolling || isMoving || showWinnerModal) return;

    const currentPlayer = players[currentPlayerIndex];
    if (currentPlayer && currentPlayer.type === "ai") {
      // Trigger automatic bot roll after brief realistic thinking delay
      const botTimer = setTimeout(() => {
        rollDice();
      }, 1400);

      return () => clearTimeout(botTimer);
    }
  }, [currentPlayerIndex, phase, isRolling, isMoving, showWinnerModal, players]);

  return (
    <div className="min-h-screen bg-stone-50 text-neutral-800 p-4 font-sans flex flex-col justify-between" id="app-root-view">
      {/* Universal Header Area */}
      <header className="w-full max-w-6xl mx-auto flex items-center justify-between py-2.5 border-b border-stone-200 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-extrabold shadow-sm">
            🎲
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-neutral-800">
              Snakes & Ladders
            </h1>
            <p className="text-[10px] text-neutral-400 font-mono">
              v1.1 • Pass & Play Mode
            </p>
          </div>
        </div>

        {phase === "playing" && (
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-xs text-stone-500 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Match in Progress
            </div>
            
            <button
              onClick={handleRestartGame}
              className="p-1 px-3 border border-neutral-200 rounded-lg text-xs font-semibold hover:bg-white text-neutral-600 hover:text-neutral-800 bg-neutral-100 flex items-center gap-1 cursor-pointer transition-colors"
              title="Reset match positions"
              id="header-restart"
            >
              <RotateCcw size={12} />
              Reset Game
            </button>
          </div>
        )}
      </header>

      {/* Main Core View Area */}
      <main className="flex-1 w-full max-w-6xl mx-auto flex items-center justify-center py-4 md:py-6 overflow-x-hidden">
        {phase === "setup" ? (
          <SetupScreen
            onStartGame={handleStartGame}
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled(!soundEnabled)}
          />
        ) : (
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch justify-center">
            
            {/* LEFT COLUMN: Player Status & Leaderboards (3 cols on desktop) */}
            <div className="col-span-12 lg:col-span-3 flex flex-col gap-4 order-2 lg:order-1">
              <GameControls
                players={players}
                currentPlayerIndex={currentPlayerIndex}
                onRestart={handleRestartGame}
                onExitToSetup={handleExitToSetup}
                soundEnabled={soundEnabled}
                onToggleSound={() => setSoundEnabled(!soundEnabled)}
              />
            </div>

            {/* CENTER COLUMN: Centered Core Visual Game Board & Interactive Dice Roller (6 cols on desktop) */}
            <div className="col-span-12 lg:col-span-6 flex flex-col items-center gap-5 order-1 lg:order-2">
              <div className="w-full flex justify-center">
                <GameBoard players={players} activePlayerId={players[currentPlayerIndex]?.id} />
              </div>

              {/* Centered Dice Roller and Legend Section */}
              <div className="w-full max-w-[550px] bg-white rounded-2xl border border-neutral-200 p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm relative overflow-hidden">
                {/* Visual back glow reflecting the active player */}
                <div 
                  className="absolute inset-0 opacity-5 pointer-events-none transition-all duration-500" 
                  style={{ backgroundColor: players[currentPlayerIndex]?.color }} 
                />

                <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-1 shrink-0">
                  <span className="text-[10px] font-bold tracking-wider font-mono text-neutral-400 uppercase">
                    Your Turn Action
                  </span>
                  <p className="text-xs text-neutral-500">
                    {players[currentPlayerIndex]?.type === "ai" 
                      ? "AI opponent is calculating..." 
                      : "Roll the dice to proceed!"}
                  </p>
                  
                  {/* Brief Legend guide integrated into the centered action container */}
                  <div className="hidden sm:flex gap-3 text-[10px] text-neutral-400 font-mono mt-2" id="legend-strip">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-red-400 inline-block" />
                      Snakes
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                      Ladders
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center shrink-0">
                  <Dice
                    value={diceValue}
                    isRolling={isRolling}
                    onRoll={rollDice}
                    disabled={isMoving || players[currentPlayerIndex]?.type === "ai" || phase !== "playing"}
                    playerColor={players[currentPlayerIndex]?.color || "#ef4444"}
                  />

                  {players[currentPlayerIndex]?.type === "ai" && (
                    <p className="text-[10px] text-neutral-400 font-mono mt-1.5 animate-pulse">
                      Bot is playing...
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Live Logging Feeds (3 cols on desktop) */}
            <div className="col-span-12 lg:col-span-3 flex flex-col justify-between gap-4 order-3 lg:order-3">
              <div className="h-full">
                <HistoryLog logs={logs} />
              </div>
            </div>

          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="w-full text-center py-2.5 border-t border-stone-200 text-[10px] text-neutral-400 font-mono shrink-0">
        <div>Classic Board Game. Enjoy locally with family or computer AI!</div>
      </footer>

      {/* WINNER OVERLAY FANFARE MODAL */}
      {showWinnerModal && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in" id="winner-modal-view">
          <div className="bg-white rounded-3xl border border-amber-200 w-full max-w-md p-6 text-center shadow-2xl relative overflow-hidden">
            {/* Visual background confetti colors */}
            <div className="absolute top-0 inset-x-0 h-2" style={{ backgroundColor: players.find(p => p.isWinner)?.color }} />

            <span className="text-5xl mt-2 block animate-bounce">🏆</span>
            <span className="text-[10px] font-bold tracking-wider font-mono uppercase text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full inline-block mt-3">
              Victory Complete!
            </span>

            <h2 className="text-2xl font-extrabold text-neutral-800 mt-2 font-sans">
              Matches Finished!
            </h2>
            
            <div className="my-5 p-4 rounded-2xl bg-neutral-50 border border-neutral-100 flex flex-col items-center gap-2">
              <div 
                className="w-14 h-14 rounded-full flex items-center justify-center text-3xl shadow-md text-white border-4 border-white"
                style={{ backgroundColor: players.find(p => p.isWinner)?.color }}
              >
                {players.find(p => p.isWinner)?.avatar}
              </div>
              <h3 className="text-lg font-extrabold text-neutral-800">
                {players.find(p => p.isWinner)?.name}
              </h3>
              <p className="text-xs text-neutral-500 font-mono">
                Successfully crowned at position 100!
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-4" id="winner-actions">
              <button
                onClick={handleRestartGame}
                className="py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-colors shadow-sm cursor-pointer flex items-center justify-center gap-1"
                id="winner-rematch"
              >
                <RotateCcw size={14} /> Play Again
              </button>
              <button
                onClick={handleExitToSetup}
                className="py-3 px-4 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center gap-1"
                id="winner-new-setup"
              >
                <Home size={14} /> Main Setup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
