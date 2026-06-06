import React, { useState, useEffect } from "react";
import { Play } from "lucide-react";

interface DiceProps {
  value: number;
  isRolling: boolean;
  onRoll: () => void;
  disabled: boolean;
  playerColor: string;
}

export default function Dice({ value, isRolling, onRoll, disabled, playerColor }: DiceProps) {
  const [internalValue, setInternalValue] = useState<number>(value);
  const [shake, setShake] = useState(false);

  useEffect(() => {
    if (isRolling) {
      setShake(true);
      const interval = setInterval(() => {
        setInternalValue(Math.floor(Math.random() * 6) + 1);
      }, 70);

      return () => {
        clearInterval(interval);
      };
    } else {
      setShake(false);
      setInternalValue(value);
    }
  }, [isRolling, value]);

  // Render the dot elements based on dice face values.
  const getDots = (num: number) => {
    const dotClasses = "w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-neutral-800 transition-colors duration-300";
    
    // Grid coordinate spots for standard 3x3 dice design:
    // row-1: col-1 (tl), col-2, col-3 (tr)
    // row-2: col-1,      col-2 (c), col-3
    // row-3: col-1 (bl), col-2, col-3 (br)
    
    switch (num) {
      case 1:
        return (
          <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-2 items-center justify-items-center">
            <div className="col-start-2 row-start-2 text-center">
              <div className={`${dotClasses} !bg-red-500 !w-3.5 !h-3.5 shadow-sm`} />
            </div>
          </div>
        );
      case 2:
        return (
          <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-2 items-center justify-items-center">
            <div className="col-start-3 row-start-1"><div className={dotClasses} /></div>
            <div className="col-start-1 row-start-3"><div className={dotClasses} /></div>
          </div>
        );
      case 3:
        return (
          <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-2 items-center justify-items-center">
            <div className="col-start-3 row-start-1"><div className={dotClasses} /></div>
            <div className="col-start-2 row-start-2"><div className={dotClasses} /></div>
            <div className="col-start-1 row-start-3"><div className={dotClasses} /></div>
          </div>
        );
      case 4:
        return (
          <div className="grid grid-cols-2 grid-rows-2 w-full h-full p-3 items-center justify-items-center">
            <div><div className={dotClasses} /></div>
            <div><div className={dotClasses} /></div>
            <div><div className={dotClasses} /></div>
            <div><div className={dotClasses} /></div>
          </div>
        );
      case 5:
        return (
          <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-3.5 items-center justify-items-center">
            <div className="col-start-1 row-start-1"><div className={dotClasses} /></div>
            <div className="col-start-3 row-start-1"><div className={dotClasses} /></div>
            <div className="col-start-2 row-start-2"><div className={dotClasses} /></div>
            <div className="col-start-1 row-start-3"><div className={dotClasses} /></div>
            <div className="col-start-3 row-start-3"><div className={dotClasses} /></div>
          </div>
        );
      case 6:
        return (
          <div className="grid grid-cols-2 grid-rows-3 w-full h-full p-2.5 items-center justify-items-center gap-y-1">
            <div><div className={dotClasses} /></div>
            <div><div className={dotClasses} /></div>
            <div><div className={dotClasses} /></div>
            <div><div className={dotClasses} /></div>
            <div><div className={dotClasses} /></div>
            <div><div className={dotClasses} /></div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Visual Dice Container */}
      <button
        onClick={onRoll}
        type="button"
        disabled={disabled || isRolling}
        id="physical-die-btn"
        className={`w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-2xl border-4 text-neutral-800 transition-all duration-150 flex items-center justify-center cursor-pointer relative shadow-md select-none touch-manipulation ${
          shake ? "animate-bounce scale-105 rotate-12" : "hover:scale-105 active:scale-95"
        } ${
          disabled 
            ? "opacity-50 cursor-not-allowed grayscale-[30%] pointer-events-none" 
            : "hover:shadow-lg"
        }`}
        style={{ borderColor: playerColor }}
      >
        <div className="w-full h-full flex items-center justify-center">
          {getDots(internalValue)}
        </div>
      </button>

      {/* Button to Trigger Roll if desired */}
      <button
        onClick={onRoll}
        disabled={disabled || isRolling}
        id="roll-text-button"
        className={`px-6 py-2.5 rounded-xl font-bold tracking-wide transition-all shadow-md select-none text-sm uppercase flex items-center gap-2 ${
          disabled || isRolling
            ? "bg-neutral-100 text-neutral-400 border border-neutral-200 cursor-not-allowed shadow-none"
            : "text-white hover:translate-y-[-1px] active:translate-y-[1px] cursor-pointer"
        }`}
        style={{ backgroundColor: disabled || isRolling ? undefined : playerColor }}
      >
        <Play size={14} className="fill-current" />
        {isRolling ? "Rolling..." : "Roll Dice"}
      </button>
    </div>
  );
}
