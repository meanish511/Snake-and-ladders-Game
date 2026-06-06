import React, { useEffect, useRef } from "react";
import { GameLog } from "../types";
import { ListCollapse, Flame, CornerDownRight, TrendingUp, Trophy, ArrowUpRight } from "lucide-react";

interface HistoryLogProps {
  logs: GameLog[];
}

export default function HistoryLog({ logs }: HistoryLogProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll automatically to the bottom when new logs are added
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs]);

  const getLogStyle = (type: GameLog["type"]) => {
    switch (type) {
      case "snake":
        return {
          icon: <Flame size={14} className="text-red-500 animate-pulse" />,
          bgColor: "bg-red-50 border-red-100",
          textColor: "text-red-700",
        };
      case "ladder":
        return {
          icon: <TrendingUp size={14} className="text-emerald-500" />,
          bgColor: "bg-emerald-50 border-emerald-100",
          textColor: "text-emerald-700",
        };
      case "win":
        return {
          icon: <Trophy size={14} className="text-amber-500" />,
          bgColor: "bg-amber-100 border-amber-200 animate-bounce",
          textColor: "text-amber-800 font-extrabold",
        };
      case "extra_turn":
        return {
          icon: <ArrowUpRight size={14} className="text-purple-500" />,
          bgColor: "bg-purple-50 border-purple-100",
          textColor: "text-purple-700",
        };
      case "roll":
      default:
        return {
          icon: <CornerDownRight size={14} className="text-neutral-400" />,
          bgColor: "bg-white border-neutral-100",
          textColor: "text-neutral-700",
        };
    }
  };

  return (
    <div className="w-full flex flex-col h-full rounded-2xl border border-neutral-200 bg-white/80 backdrop-blur-sm shadow-sm overflow-hidden" id="history-log-card">
      {/* Header */}
      <div className="bg-neutral-50 px-4 py-3 flex items-center gap-2 border-b border-neutral-200 shrink-0">
        <ListCollapse size={16} className="text-neutral-500" />
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-600">
          Live Play-by-Play Log
        </h3>
        <span className="ml-auto text-[10px] font-mono px-1.5 py-0.5 rounded bg-neutral-200 text-neutral-600">
          {logs.length} moves
        </span>
      </div>

      {/* Log list container */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto p-3 space-y-2 max-h-[160px] sm:max-h-[220px]"
        id="logs-scroll-viewport"
      >
        {logs.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs font-mono text-neutral-400 italic py-6">
            No actions logged yet. Let's roll!
          </div>
        ) : (
          logs.map((log) => {
            const style = getLogStyle(log.type);
            return (
              <div
                key={log.id}
                className={`p-2.5 rounded-xl border text-xs leading-relaxed flex gap-2.5 transition-all duration-300 transform translate-x-0 ${style.bgColor}`}
                id={`log-item-${log.id}`}
              >
                {/* Visual Icon Badge */}
                <div className="p-1 rounded-lg bg-white shadow-sm border border-neutral-100 shrink-0 self-start">
                  {style.icon}
                </div>

                <div className="flex-1 space-y-0.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className="font-extrabold text-[11px] px-1.5 py-0.2 rounded"
                      style={{ color: log.playerColor, backgroundColor: `${log.playerColor}20` }}
                    >
                      {log.playerName}
                    </span>
                    <span className="text-[10px] text-neutral-400 font-mono">
                      {log.timestamp}
                    </span>
                  </div>
                  <p className={`font-mono text-[11px] md:text-xs ${style.textColor}`}>
                    {log.message}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
