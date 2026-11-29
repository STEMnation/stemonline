import React from 'react';
import { BookOpen, Pause, Volume2, VolumeX } from 'lucide-react';
import { GameMode, StageId } from '../types/game';

interface GameHudProps {
  mode: GameMode;
  monthNumber: number;
  totalMonths: number;
  monthTitle: string;
  currentStage: StageId;
  treasury: number;
  streak: number;
  muted: boolean;
  onToggleMute: () => void;
  onOpenReference: () => void;
  onPause: () => void;
}

const STAGE_LABELS: { id: StageId; label: string }[] = [
  { id: 1, label: '01 Business' },
  { id: 2, label: '02 Math' },
  { id: 3, label: '03 Calculus' },
  { id: 4, label: '04 Decision' },
];

export const GameHud: React.FC<GameHudProps> = ({
  mode,
  monthNumber,
  totalMonths,
  monthTitle,
  currentStage,
  treasury,
  streak,
  muted,
  onToggleMute,
  onOpenReference,
  onPause,
}) => {
  return (
    <header className="w-full px-4 lg:px-6 pt-4 pb-3 border-b-2 border-[#1a1a1a] flex flex-wrap items-end justify-between gap-4 shrink-0 bg-[#f2efeb]">
      {/* Left: Brand Lockup & Active Month */}
      <div className="min-w-0">
        <div className="industrial-label truncate">
          {mode === 'CAMPAIGN'
            ? `Month ${String(monthNumber).padStart(2, '0')}/${String(totalMonths).padStart(2, '0')} · ${monthTitle}`
            : 'Open Calculus Sandbox · Live Model'}
        </div>
        <div className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight leading-none text-[#1a1a1a] mt-1 whitespace-nowrap">
          Sweet Treats
        </div>
      </div>

      {/* Center: 4-Stage Progress Tracker */}
      {mode === 'CAMPAIGN' && (
        <nav
          aria-label="Reasoning stages"
          className="hidden lg:flex items-center gap-4 font-mono text-[11px] uppercase tracking-wider"
        >
          {STAGE_LABELS.map((stage) => {
            const isActive = stage.id === currentStage;
            const isDone = stage.id < currentStage;
            return (
              <div
                key={stage.id}
                className={`px-2 py-1 border transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#1a1a1a] text-white border-[#1a1a1a] font-bold'
                    : isDone
                    ? 'bg-white text-[#059669] border-[#059669] font-bold'
                    : 'bg-transparent text-[#1a1a1a]/45 border-transparent'
                }`}
              >
                {stage.label}
              </div>
            );
          })}
        </nav>
      )}

      {/* Right: Stats Strip & Action Controls */}
      <div className="flex items-center gap-5 shrink-0">
        {mode === 'CAMPAIGN' && (
          <div className="hidden sm:flex items-center gap-5">
            <div>
              <p className="industrial-label">Treasury</p>
              <p className="font-mono text-lg font-bold text-[#1a1a1a] tabular-nums leading-tight">
                ${treasury.toLocaleString('en-US')}
              </p>
            </div>
            <div>
              <p className="industrial-label">Peak Streak</p>
              <p className="font-mono text-lg font-bold text-[#d97706] tabular-nums leading-tight">
                {streak}
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenReference}
            title="View Calculus Concept Sheet"
            className="inline-flex items-center gap-1.5 px-3 py-2 font-mono text-[11px] uppercase tracking-wider bg-white text-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-white border border-[#1a1a1a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Guide</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            title={muted ? 'Unmute audio' : 'Mute audio'}
            className="p-2 bg-white text-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-white border border-[#1a1a1a] transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onPause}
            aria-label="Pause or return to menu"
            className="inline-flex items-center gap-1.5 px-3 py-2 font-mono text-[11px] uppercase tracking-wider bg-white text-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-white border border-[#1a1a1a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Pause className="w-3.5 h-3.5" />
            <span>Menu</span>
          </button>
        </div>
      </div>
    </header>
  );
};
