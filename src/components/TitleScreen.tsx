import React, { useEffect, useRef } from 'react';
import { BookOpen, Calculator, Play, SlidersHorizontal } from 'lucide-react';
import { DifficultyMode, GameMode } from '../types/game';

interface TitleScreenProps {
  selectedMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  difficulty: DifficultyMode;
  onSelectDifficulty: (diff: DifficultyMode) => void;
  onStartGame: () => void;
  onOpenReference: () => void;
  bestProfit: number | null;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  selectedMode,
  onSelectMode,
  difficulty,
  onSelectDifficulty,
  onStartGame,
  onOpenReference,
  bestProfit,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animId = 0;
    const startTime = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = (now: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      if (w >= 900) {
        const plotX0 = w * 0.52;
        const plotW = w * 0.43;
        const plotY0 = h * 0.16;
        const plotH = h * 0.68;

        const toPx = (xVal: number) => plotX0 + (xVal / 85) * plotW;
        const toPy = (yVal: number) =>
          plotY0 + plotH - ((yVal + 600) / 2000) * plotH;

        // Sharp Industrial Axes
        ctx.strokeStyle = 'rgba(26, 26, 26, 0.35)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(plotX0, plotY0);
        ctx.lineTo(plotX0, toPy(0));
        ctx.lineTo(plotX0 + plotW, toPy(0));
        ctx.stroke();

        // Parabola curve in Amber #d97706
        ctx.strokeStyle = 'rgba(217, 119, 6, 0.45)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let x = 0; x <= 80; x += 1) {
          const y = -x * x + 80 * x - 500;
          const px = toPx(x);
          const py = toPy(y);
          if (x === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        const elapsed = prefersReduced ? 1.5 : (now - startTime) / 1000;
        const activeX = 40 + Math.sin(elapsed * 0.85) * 24;
        const activeY = -activeX * activeX + 80 * activeX - 500;
        const slope = -2 * activeX + 80;

        const span = 14;
        const tx1 = activeX - span;
        const ty1 = activeY - slope * span;
        const tx2 = activeX + span;
        const ty2 = activeY + slope * span;

        // Tangent line
        ctx.strokeStyle = Math.abs(slope) < 3 ? '#059669' : '#1a1a1a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(toPx(tx1), toPy(ty1));
        ctx.lineTo(toPx(tx2), toPy(ty2));
        ctx.stroke();

        // Drop dashed line
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(26, 26, 26, 0.35)';
        ctx.beginPath();
        ctx.moveTo(toPx(activeX), toPy(activeY));
        ctx.lineTo(toPx(activeX), toPy(0));
        ctx.stroke();
        ctx.setLineDash([]);

        // Peak marker
        ctx.fillStyle = '#d97706';
        ctx.fillRect(toPx(40) - 4, toPy(1100) - 4, 8, 8);

        // Active dot
        ctx.fillStyle = '#1a1a1a';
        ctx.beginPath();
        ctx.arc(toPx(activeX), toPy(activeY), 6, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        animId = requestAnimationFrame(draw);
      }
    };

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === 'BUTTON') return;
        e.preventDefault();
        onStartGame();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onStartGame]);

  return (
    <div className="relative min-h-screen w-full bg-stone-canvas flex items-center justify-center overflow-y-auto p-6 md:p-10">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 h-full w-full"
      />

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Main Industrial Card */}
        <div className="lg:col-span-7 industrial-card p-7 md:p-10">
          <div className="flex items-center gap-3 pb-4 mb-5 border-b border-[#1a1a1a]">
            <svg
              width="36"
              height="36"
              viewBox="0 0 40 40"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect
                x="1"
                y="1"
                width="38"
                height="38"
                fill="#f2efeb"
                stroke="#1a1a1a"
                strokeWidth="2"
              />
              <path
                d="M8 29C14 13 26 13 32 29"
                stroke="#d97706"
                strokeWidth="2.5"
              />
              <line
                x1="10"
                y1="15"
                x2="30"
                y2="15"
                stroke="#1a1a1a"
                strokeWidth="1.75"
                strokeDasharray="3 2"
              />
              <rect x="17" y="12" width="6" height="6" fill="#1a1a1a" />
            </svg>
            <div>
              <div className="industrial-label">
                Sweet Treats · Calculus Simulation
              </div>
              <div className="text-xs text-[#1a1a1a]/70 mt-0.5">
                Monthly Profit Optimization &amp; Mathematical Reasoning
              </div>
            </div>
          </div>

          <h1
            className="font-display text-4xl md:text-5xl font-extrabold uppercase tracking-tight leading-[0.9] text-[#1a1a1a] mb-4"
            style={{ textWrap: 'balance' }}
          >
            Sweet Treats: Calculus Bakery
          </h1>

          <p className="text-sm md:text-base text-[#1a1a1a]/75 leading-relaxed max-w-xl mb-6">
            Predict monthly cake profits, assemble revenue and cost equations, and locate the zero-slope summit where{' '}
            <span className="font-mono text-[#1a1a1a] font-bold">P&apos;(x) = 0</span> before seasonal market shifts hit your kitchen.
          </p>

          {/* Mode Selector */}
          <div className="mb-5">
            <div className="industrial-label mb-2">Simulation Mode</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onSelectMode('CAMPAIGN')}
                className={`flex items-start gap-3 text-left p-4 border border-[#1a1a1a] transition-colors cursor-pointer ${
                  selectedMode === 'CAMPAIGN'
                    ? 'bg-[#1a1a1a] text-white'
                    : 'bg-white hover:bg-[#f2efeb] text-[#1a1a1a]'
                }`}
              >
                <Calculator
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    selectedMode === 'CAMPAIGN' ? 'text-[#fbbf24]' : 'text-[#d97706]'
                  }`}
                />
                <div>
                  <div className="font-mono text-xs font-bold uppercase tracking-wider">
                    6-Month Bakery Season
                  </div>
                  <div
                    className={`text-xs mt-1 ${
                      selectedMode === 'CAMPAIGN' ? 'text-white/75' : 'text-[#1a1a1a]/65'
                    }`}
                  >
                    4 reasoning stages per month + seasonal surprises
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onSelectMode('SANDBOX')}
                className={`flex items-start gap-3 text-left p-4 border border-[#1a1a1a] transition-colors cursor-pointer ${
                  selectedMode === 'SANDBOX'
                    ? 'bg-[#1a1a1a] text-white'
                    : 'bg-white hover:bg-[#f2efeb] text-[#1a1a1a]'
                }`}
              >
                <SlidersHorizontal
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    selectedMode === 'SANDBOX' ? 'text-[#fbbf24]' : 'text-[#d97706]'
                  }`}
                />
                <div>
                  <div className="font-mono text-xs font-bold uppercase tracking-wider">
                    Open Calculus Sandbox
                  </div>
                  <div
                    className={`text-xs mt-1 ${
                      selectedMode === 'SANDBOX' ? 'text-white/75' : 'text-[#1a1a1a]/65'
                    }`}
                  >
                    Adjust price, elasticity &amp; costs live on the grid
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Reasoning Difficulty Toggle */}
          {selectedMode === 'CAMPAIGN' && (
            <div className="mb-6">
              <div className="industrial-label mb-2">Notebook Support</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onSelectDifficulty('GUIDED')}
                  className={`px-3 py-2.5 font-mono text-xs uppercase border border-[#1a1a1a] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    difficulty === 'GUIDED'
                      ? 'bg-[#1a1a1a] text-white font-bold'
                      : 'bg-white text-[#1a1a1a] hover:bg-[#f2efeb]'
                  }`}
                >
                  Guided Reasoning (Hints On)
                </button>
                <button
                  type="button"
                  onClick={() => onSelectDifficulty('EXAM')}
                  className={`px-3 py-2.5 font-mono text-xs uppercase border border-[#1a1a1a] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    difficulty === 'EXAM'
                      ? 'bg-[#1a1a1a] text-white font-bold'
                      : 'bg-white text-[#1a1a1a] hover:bg-[#f2efeb]'
                  }`}
                >
                  Exam Challenge (No Hints)
                </button>
              </div>
            </div>
          )}

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartGame}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#d97706] hover:bg-[#b45309] text-[#1a1a1a] hover:text-white border border-[#1a1a1a] font-mono font-bold text-xs uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a1a1a]"
            >
              <Play className="w-4 h-4 fill-current" />
              {selectedMode === 'CAMPAIGN' ? 'Start Bakery Season' : 'Open Sandbox Lab'}
            </button>

            <button
              type="button"
              onClick={onOpenReference}
              className="inline-flex items-center gap-2 px-4 py-3 bg-white hover:bg-[#1a1a1a] text-[#1a1a1a] hover:text-white border border-[#1a1a1a] font-mono text-xs uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              View Concept Sheet
            </button>
          </div>

          <div className="mt-6 pt-4 border-t border-[#1a1a1a] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-[#1a1a1a]/65">
            <span>Drag Grid / Sliders · Space Next Stage · Esc Pause</span>
            {bestProfit !== null && (
              <span className="tabular-nums text-[#1a1a1a] font-bold">
                Best Treasury: ${bestProfit.toLocaleString('en-US')}
              </span>
            )}
          </div>
        </div>

        {/* Right Side Model Preview Card */}
        <div className="lg:col-span-5 hidden lg:block">
          <div className="industrial-card">
            <div className="bg-[#1a1a1a] text-white px-5 py-3 flex items-center justify-between border-b border-[#1a1a1a]">
              <span className="font-mono text-[11px] uppercase tracking-widest">
                Baseline Specification
              </span>
              <span className="font-mono text-[11px] text-[#fbbf24]">
                Month 01
              </span>
            </div>
            <div className="p-6 space-y-3.5 text-sm">
              <div className="flex items-baseline justify-between border-b border-[#1a1a1a]/20 pb-2.5">
                <span className="font-semibold text-[#1a1a1a]">01. Business</span>
                <span className="font-mono text-xs text-[#1a1a1a]/70">P = R - C</span>
              </div>
              <div className="flex items-baseline justify-between border-b border-[#1a1a1a]/20 pb-2.5">
                <span className="font-semibold text-[#1a1a1a]">02. Build Math</span>
                <span className="font-mono text-xs text-[#1a1a1a]">P(x) = -x² + 80x - 500</span>
              </div>
              <div className="flex items-baseline justify-between border-b border-[#1a1a1a]/20 pb-2.5">
                <span className="font-semibold text-[#1a1a1a]">03. Calculus</span>
                <span className="font-mono text-xs text-[#d97706] font-bold">P&apos;(x) = -2x + 80 = 0</span>
              </div>
              <div className="flex items-baseline justify-between pt-1">
                <span className="font-semibold text-[#1a1a1a]">04. Decision</span>
                <span className="font-mono text-xs font-bold text-[#059669] tabular-nums">
                  x* = 40 · $1,100
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
