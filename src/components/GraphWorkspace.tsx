import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Minus, Plus, Target } from 'lucide-react';
import {
  DerivedProfitPoly,
  EconomyParams,
  GameMode,
  OverlayToggles,
  PointMetrics,
  StageId,
} from '../types/game';
import { evaluateAtX, formatCurrency } from '../utils/mathEngine';
import { soundFx } from '../utils/soundFx';

interface GraphWorkspaceProps {
  mode: GameMode;
  currentStage: StageId;
  params: EconomyParams;
  poly: DerivedProfitPoly;
  selectedX: number;
  onChangeX: (nextX: number) => void;
  maxChartX: number;
  overlays: OverlayToggles;
  onToggleOverlay: (key: keyof OverlayToggles) => void;
  peakDiscovered: boolean;
  profitEqUnlocked: boolean;
  monthLabel: string;
}

const SVG_W = 740;
const SVG_H = 380;
const PAD_L = 64;
const PAD_R = 26;
const PAD_T = 26;
const PAD_B = 46;
const PLOT_W = SVG_W - PAD_L - PAD_R;
const PLOT_H = SVG_H - PAD_T - PAD_B;

export const GraphWorkspace: React.FC<GraphWorkspaceProps> = ({
  mode,
  currentStage,
  params,
  poly,
  selectedX,
  onChangeX,
  maxChartX,
  overlays,
  onToggleOverlay,
  peakDiscovered,
  profitEqUnlocked,
  monthLabel,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const metrics: PointMetrics = useMemo(
    () => evaluateAtX(params, selectedX),
    [params, selectedX]
  );

  const { yMin, yMax } = useMemo(() => {
    let minVal = -params.c - 150;
    let maxVal = Math.max(poly.optimalProfit * 1.25, 1200);

    if (overlays.showRevenueCost) {
      const revAtMax = evaluateAtX(params, maxChartX * 0.78).revenue;
      const costAtMax = evaluateAtX(params, maxChartX * 0.78).cost;
      maxVal = Math.max(maxVal, revAtMax * 1.05, costAtMax * 1.05);
    }

    const niceMax = Math.ceil(maxVal / 500) * 500;
    const niceMin = Math.floor(minVal / 500) * 500;
    return {
      yMin: Math.min(-500, niceMin),
      yMax: Math.max(1500, niceMax),
    };
  }, [params, poly.optimalProfit, overlays.showRevenueCost, maxChartX]);

  const toSvgX = useCallback(
    (x: number) => PAD_L + (x / maxChartX) * PLOT_W,
    [maxChartX]
  );

  const toSvgY = useCallback(
    (y: number) => {
      const clamped = Math.max(yMin, Math.min(yMax, y));
      const ratio = (clamped - yMin) / (yMax - yMin);
      return PAD_T + PLOT_H - ratio * PLOT_H;
    },
    [yMin, yMax]
  );

  const toSvgYUnclamped = useCallback(
    (y: number) => {
      const ratio = (y - yMin) / (yMax - yMin);
      return PAD_T + PLOT_H - ratio * PLOT_H;
    },
    [yMin, yMax]
  );

  const updateXFromPointer = useCallback(
    (clientX: number) => {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const relX = ((clientX - rect.left) / rect.width) * SVG_W;
      const clampedPlotX = Math.max(PAD_L, Math.min(SVG_W - PAD_R, relX));
      const rawCakeX = ((clampedPlotX - PAD_L) / PLOT_W) * maxChartX;
      const nextX = Math.max(0, Math.min(maxChartX, Math.round(rawCakeX)));
      if (nextX !== selectedX) {
        soundFx.playTick(nextX / maxChartX);
        onChangeX(nextX);
      }
    },
    [maxChartX, onChangeX, selectedX]
  );

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    updateXFromPointer(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging) return;
    updateXFromPointer(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dragging) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      setDragging(false);
    }
  };

  const { profitPath, revenuePath, costPath, mrPath, mcPath } = useMemo(() => {
    const steps = 90;
    const pPts: string[] = [];
    const rPts: string[] = [];
    const cPts: string[] = [];
    const mrPts: string[] = [];
    const mcPts: string[] = [];

    const maxMarginal = Math.max(params.p0 * 1.2, 200);
    const toMarginalSvgY = (mVal: number) => {
      const ratio = Math.max(-0.15, Math.min(1.05, mVal / maxMarginal));
      return PAD_T + PLOT_H - ratio * PLOT_H;
    };

    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * maxChartX;
      const m = evaluateAtX(params, x);
      const sx = toSvgX(x).toFixed(1);
      pPts.push(`${sx},${toSvgYUnclamped(m.profit).toFixed(1)}`);
      rPts.push(`${sx},${toSvgYUnclamped(m.revenue).toFixed(1)}`);
      cPts.push(`${sx},${toSvgYUnclamped(m.cost).toFixed(1)}`);
      mrPts.push(`${sx},${toMarginalSvgY(m.marginalRevenue).toFixed(1)}`);
      mcPts.push(`${sx},${toMarginalSvgY(m.marginalCost).toFixed(1)}`);
    }

    return {
      profitPath: pPts.join(' '),
      revenuePath: rPts.join(' '),
      costPath: cPts.join(' '),
      mrPath: mrPts.join(' '),
      mcPath: mcPts.join(' '),
    };
  }, [params, maxChartX, toSvgX, toSvgYUnclamped]);

  const yTicks = useMemo(() => {
    const span = yMax - yMin;
    const step = span <= 3000 ? 500 : span <= 6000 ? 1000 : 2000;
    const ticks: number[] = [];
    for (let y = Math.ceil(yMin / step) * step; y <= yMax; y += step) {
      ticks.push(y);
    }
    return ticks;
  }, [yMin, yMax]);

  const xTicks = useMemo(() => {
    const step = maxChartX <= 85 ? 10 : 20;
    const ticks: number[] = [];
    for (let x = 0; x <= maxChartX; x += step) {
      ticks.push(x);
    }
    return ticks;
  }, [maxChartX]);

  const tangentCoords = useMemo(() => {
    const span = Math.max(10, maxChartX * 0.14);
    const x1 = Math.max(0, selectedX - span);
    const x2 = Math.min(maxChartX, selectedX + span);
    const y1 = metrics.profit + metrics.slope * (x1 - selectedX);
    const y2 = metrics.profit + metrics.slope * (x2 - selectedX);
    return {
      x1: toSvgX(x1),
      y1: toSvgYUnclamped(y1),
      x2: toSvgX(x2),
      y2: toSvgYUnclamped(y2),
      cx: toSvgX(selectedX),
      cy: toSvgY(metrics.profit),
    };
  }, [maxChartX, selectedX, metrics.profit, metrics.slope, toSvgX, toSvgY, toSvgYUnclamped]);

  const showProfitCurve = mode === 'SANDBOX' || profitEqUnlocked || currentStage >= 2;
  const showTangentTools =
    overlays.showTangent && (mode === 'SANDBOX' || currentStage >= 3 || profitEqUnlocked);
  const showPeakPin =
    (mode === 'SANDBOX' || peakDiscovered) &&
    poly.optimalX >= 0 &&
    poly.optimalX <= maxChartX;

  const zeroY = toSvgYUnclamped(0);
  const batchGroups = Math.floor(selectedX / 10);
  const singleCakes = selectedX % 10;

  return (
    <section className="flex flex-col gap-4 min-w-0">
      {/* Main Viewport Panel */}
      <div className="bg-white border border-[#1a1a1a] flex flex-col overflow-hidden">
        {/* Dark #1a1a1a Panel Header */}
        <div className="bg-[#1a1a1a] text-white px-4 py-2.5 border-b border-[#1a1a1a] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-[11px] uppercase tracking-widest text-white font-bold">
              {monthLabel}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onToggleOverlay('showRevenueCost')}
                className={`px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider border transition-colors whitespace-nowrap cursor-pointer ${
                  overlays.showRevenueCost
                    ? 'bg-white text-[#1a1a1a] border-white font-bold'
                    : 'bg-transparent text-white/75 border-white/30 hover:border-white'
                }`}
              >
                R(x) &amp; C(x)
              </button>
              <button
                type="button"
                onClick={() => onToggleOverlay('showTangent')}
                className={`px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider border transition-colors whitespace-nowrap cursor-pointer ${
                  overlays.showTangent
                    ? 'bg-white text-[#1a1a1a] border-white font-bold'
                    : 'bg-transparent text-white/75 border-white/30 hover:border-white'
                }`}
              >
                Tangent
              </button>
              <button
                type="button"
                onClick={() => onToggleOverlay('showMarginal')}
                className={`px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider border transition-colors whitespace-nowrap cursor-pointer ${
                  overlays.showMarginal
                    ? 'bg-white text-[#1a1a1a] border-white font-bold'
                    : 'bg-transparent text-white/75 border-white/30 hover:border-white'
                }`}
              >
                MR/MC
              </button>
            </div>
          </div>

          <div className="font-mono text-[11px] uppercase tracking-wider tabular-nums flex items-center gap-2">
            <span className="text-white/80">Slope P&apos;({selectedX}) =</span>
            <span
              className={`font-bold ${
                metrics.slopeState === 'PEAK' ? 'text-[#34d399]' : 'text-[#fbbf24]'
              }`}
            >
              {metrics.slope > 0 ? `+${metrics.slope}` : metrics.slope} $/cake
            </span>
            <span className="text-white/40" aria-hidden="true">
              ·
            </span>
            <span
              className={`font-bold ${
                metrics.slopeState === 'PEAK'
                  ? 'text-[#34d399]'
                  : metrics.slopeState === 'CLIMBING'
                  ? 'text-[#fbbf24]'
                  : 'text-[#f87171]'
              }`}
            >
              {metrics.slopeState === 'CLIMBING' && '▲ CLIMBING'}
              {metrics.slopeState === 'PEAK' && '★ ZERO PEAK'}
              {metrics.slopeState === 'OVERBAKING' && '▼ OVERBAKING'}
            </span>
          </div>
        </div>

        {/* Dotted Drafting Grid Graph Area */}
        <div className="bg-drafting-grid p-3 sm:p-5 select-none">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="w-full h-auto max-h-[370px] cursor-crosshair touch-none"
            role="img"
            aria-label="Interactive profit, revenue, and cost calculus coordinate graph"
          >
            <defs>
              <clipPath id="plot-clip">
                <rect x={PAD_L} y={PAD_T} width={PLOT_W} height={PLOT_H} />
              </clipPath>
            </defs>

            {/* Y-Axis Grid & Ticks */}
            {yTicks.map((tick) => {
              const py = toSvgYUnclamped(tick);
              if (py < PAD_T || py > PAD_T + PLOT_H) return null;
              const isZero = tick === 0;
              return (
                <g key={`y-${tick}`}>
                  <line
                    x1={PAD_L}
                    y1={py}
                    x2={SVG_W - PAD_R}
                    y2={py}
                    stroke={isZero ? '#1a1a1a' : 'rgba(26, 26, 26, 0.14)'}
                    strokeWidth={isZero ? 1.25 : 0.8}
                    strokeDasharray={isZero ? 'none' : '3 3'}
                  />
                  <text
                    x={PAD_L - 8}
                    y={py + 4}
                    textAnchor="end"
                    className="fill-[#1a1a1a]/70 text-[10px] font-mono tabular-nums"
                  >
                    {formatCurrency(tick)}
                  </text>
                </g>
              );
            })}

            {/* X-Axis Grid & Ticks */}
            {xTicks.map((tick) => {
              const px = toSvgX(tick);
              return (
                <g key={`x-${tick}`}>
                  <line
                    x1={px}
                    y1={PAD_T}
                    x2={px}
                    y2={PAD_T + PLOT_H}
                    stroke="rgba(26, 26, 26, 0.09)"
                    strokeWidth={0.8}
                  />
                  <text
                    x={px}
                    y={SVG_H - 18}
                    textAnchor="middle"
                    className="fill-[#1a1a1a]/70 text-[10px] font-mono tabular-nums"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Axis Borders */}
            <line
              x1={PAD_L}
              y1={PAD_T}
              x2={PAD_L}
              y2={PAD_T + PLOT_H}
              stroke="#1a1a1a"
              strokeWidth={1.5}
            />
            <line
              x1={PAD_L}
              y1={PAD_T + PLOT_H}
              x2={SVG_W - PAD_R}
              y2={PAD_T + PLOT_H}
              stroke="#1a1a1a"
              strokeWidth={1.5}
            />
            <text
              x={PAD_L + PLOT_W / 2}
              y={SVG_H - 3}
              textAnchor="middle"
              className="fill-[#1a1a1a]/70 text-[10px] font-mono uppercase tracking-widest"
            >
              Monthly Cakes Baked &amp; Sold (x)
            </text>

            {/* Curves Layer */}
            <g clipPath="url(#plot-clip)">
              {overlays.showRevenueCost && (
                <>
                  <polyline
                    fill="none"
                    stroke="#0284c7"
                    strokeWidth={2}
                    strokeDasharray="6 4"
                    points={revenuePath}
                  />
                  <polyline
                    fill="none"
                    stroke="#64748b"
                    strokeWidth={2}
                    strokeDasharray="3 3"
                    points={costPath}
                  />
                </>
              )}

              {overlays.showMarginal && (
                <>
                  <polyline
                    fill="none"
                    stroke="#0369a1"
                    strokeWidth={1.8}
                    opacity={0.75}
                    points={mrPath}
                  />
                  <polyline
                    fill="none"
                    stroke="#dc2626"
                    strokeWidth={1.8}
                    opacity={0.75}
                    points={mcPath}
                  />
                </>
              )}

              {showProfitCurve && (
                <polyline
                  fill="none"
                  stroke="#d97706"
                  strokeWidth={3.2}
                  points={profitPath}
                />
              )}

              {/* Vertical Drop Guideline */}
              <line
                x1={tangentCoords.cx}
                y1={PAD_T}
                x2={tangentCoords.cx}
                y2={PAD_T + PLOT_H}
                stroke="#1a1a1a"
                strokeWidth={1}
                strokeDasharray="4 4"
              />

              {/* Peak Marker */}
              {showPeakPin && showProfitCurve && (
                <g>
                  <line
                    x1={toSvgX(poly.optimalX)}
                    y1={toSvgY(poly.optimalProfit)}
                    x2={toSvgX(poly.optimalX)}
                    y2={zeroY <= PAD_T + PLOT_H ? zeroY : PAD_T + PLOT_H}
                    stroke="#059669"
                    strokeWidth={1.5}
                    strokeDasharray="3 3"
                  />
                  <rect
                    x={toSvgX(poly.optimalX) - 5}
                    y={toSvgY(poly.optimalProfit) - 5}
                    width={10}
                    height={10}
                    fill="#059669"
                    stroke="#ffffff"
                    strokeWidth={1.5}
                  />
                  <text
                    x={toSvgX(poly.optimalX)}
                    y={Math.max(PAD_T + 14, toSvgY(poly.optimalProfit) - 14)}
                    textAnchor="middle"
                    className="fill-[#059669] text-[11px] font-mono font-bold"
                  >
                    PEAK ({poly.optimalX}, {formatCurrency(poly.optimalProfit)})
                  </text>
                </g>
              )}

              {/* Live Tangent & Lens */}
              {showTangentTools && showProfitCurve && (
                <g>
                  <line
                    x1={tangentCoords.x1}
                    y1={tangentCoords.y1}
                    x2={tangentCoords.x2}
                    y2={tangentCoords.y2}
                    stroke={
                      metrics.slopeState === 'PEAK'
                        ? '#059669'
                        : metrics.slopeState === 'CLIMBING'
                        ? '#1a1a1a'
                        : '#dc2626'
                    }
                    strokeWidth={2.2}
                  />
                  <circle
                    cx={tangentCoords.cx}
                    cy={tangentCoords.cy}
                    r={16}
                    fill="#ffffff"
                    fillOpacity={0.25}
                    stroke="#1a1a1a"
                    strokeWidth={1.5}
                  />
                </g>
              )}

              {/* Active Point */}
              {showProfitCurve && (
                <circle
                  cx={tangentCoords.cx}
                  cy={tangentCoords.cy}
                  r={6}
                  fill="#1a1a1a"
                  stroke="#ffffff"
                  strokeWidth={2}
                />
              )}
            </g>

            {/* Legend */}
            <g transform={`translate(${SVG_W - PAD_R - 172}, ${PAD_T + 6})`}>
              <rect
                x={0}
                y={0}
                width={168}
                height={overlays.showRevenueCost || overlays.showMarginal ? 64 : 26}
                fill="#FFFFFF"
                stroke="#1a1a1a"
                strokeWidth={1}
              />
              <line x1={10} y1={13} x2={26} y2={13} stroke="#d97706" strokeWidth={3} />
              <text x={32} y={17} className="fill-[#1a1a1a] text-[10px] font-mono font-bold">
                P(x) PROFIT
              </text>

              {overlays.showRevenueCost && (
                <>
                  <line
                    x1={10}
                    y1={32}
                    x2={26}
                    y2={32}
                    stroke="#0284c7"
                    strokeWidth={2}
                    strokeDasharray="4 3"
                  />
                  <text x={32} y={36} className="fill-[#1a1a1a] text-[10px] font-mono">
                    R(x) REVENUE
                  </text>
                  <line
                    x1={10}
                    y1={50}
                    x2={26}
                    y2={50}
                    stroke="#64748b"
                    strokeWidth={2}
                    strokeDasharray="3 2"
                  />
                  <text x={32} y={54} className="fill-[#1a1a1a] text-[10px] font-mono">
                    C(x) COST
                  </text>
                </>
              )}

              {!overlays.showRevenueCost && overlays.showMarginal && (
                <>
                  <line x1={10} y1={32} x2={26} y2={32} stroke="#0369a1" strokeWidth={2} />
                  <text x={32} y={36} className="fill-[#1a1a1a] text-[10px] font-mono">
                    MR(x) MARGINAL REV
                  </text>
                  <line x1={10} y1={50} x2={26} y2={50} stroke="#dc2626" strokeWidth={2} />
                  <text x={32} y={54} className="fill-[#1a1a1a] text-[10px] font-mono">
                    MC(x) MARGINAL COST
                  </text>
                </>
              )}
            </g>
          </svg>
        </div>
      </div>

      {/* 4-Cell Hairline Data Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-[1px] bg-[#1a1a1a] border border-[#1a1a1a]">
        <div className="bg-white p-3.5">
          <p className="industrial-label">Revenue R({selectedX})</p>
          <p className="font-mono text-xl font-bold text-[#1a1a1a] tabular-nums mt-1">
            {formatCurrency(metrics.revenue)}
          </p>
          <p className="font-mono text-[11px] text-[#1a1a1a]/60 tabular-nums mt-0.5">
            ${metrics.unitPrice}/cake
          </p>
        </div>

        <div className="bg-white p-3.5">
          <p className="industrial-label">Total Cost C({selectedX})</p>
          <p className="font-mono text-xl font-bold text-[#1a1a1a] tabular-nums mt-1">
            {formatCurrency(metrics.cost)}
          </p>
          <p className="font-mono text-[11px] text-[#1a1a1a]/60 tabular-nums mt-0.5">
            Fixed ${params.c}
          </p>
        </div>

        <div className="bg-white p-3.5">
          <p className="industrial-label">Net Profit P({selectedX})</p>
          <p
            className={`font-mono text-xl font-bold tabular-nums mt-1 ${
              metrics.profit >= 0 ? 'text-[#059669]' : 'text-[#dc2626]'
            }`}
          >
            {formatCurrency(metrics.profit)}
          </p>
          <p className="font-mono text-[11px] text-[#1a1a1a]/60 tabular-nums mt-0.5">
            {metrics.profit >= 0 ? 'NET GAIN' : 'NET LOSS'}
          </p>
        </div>

        <div className="bg-white p-3.5">
          <p className="industrial-label">Marginal Balance</p>
          <p className="font-mono text-xl font-bold text-[#1a1a1a] tabular-nums mt-1">
            MR ${metrics.marginalRevenue}
          </p>
          <p className="font-mono text-[11px] text-[#1a1a1a]/60 tabular-nums mt-0.5">
            MC ${metrics.marginalCost}
          </p>
        </div>
      </div>

      {/* Slider Control & Production Batch Tray */}
      <div className="bg-white border border-[#1a1a1a]">
        <div className="p-3.5 flex flex-wrap items-center gap-3">
          <label
            htmlFor="cake-volume-slider"
            className="industrial-label whitespace-nowrap shrink-0 text-[#1a1a1a]"
          >
            Inspect Batch (x)
          </label>

          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
            <button
              type="button"
              onClick={() => {
                const nx = Math.max(0, selectedX - 1);
                soundFx.playTick(nx / maxChartX);
                onChangeX(nx);
              }}
              aria-label="Decrease cakes by 1"
              className="w-9 h-9 flex items-center justify-center border border-[#1a1a1a] bg-white hover:bg-[#1a1a1a] hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <Minus className="w-4 h-4" />
            </button>

            <input
              id="cake-volume-slider"
              type="range"
              min={0}
              max={maxChartX}
              step={1}
              value={selectedX}
              onChange={(e) => {
                const nx = Number(e.target.value);
                soundFx.playTick(nx / maxChartX);
                onChangeX(nx);
              }}
              className="industrial-slider flex-1"
            />

            <button
              type="button"
              onClick={() => {
                const nx = Math.min(maxChartX, selectedX + 1);
                soundFx.playTick(nx / maxChartX);
                onChangeX(nx);
              }}
              aria-label="Increase cakes by 1"
              className="w-9 h-9 flex items-center justify-center border border-[#1a1a1a] bg-white hover:bg-[#1a1a1a] hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="font-mono text-lg font-bold text-[#1a1a1a] tabular-nums">
              {selectedX}
            </span>
            {showPeakPin && (
              <button
                type="button"
                onClick={() => {
                  const snap = Math.round(poly.optimalX);
                  soundFx.playSuccess();
                  onChangeX(snap);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase bg-[#d97706] hover:bg-[#1a1a1a] text-[#1a1a1a] hover:text-white border border-[#1a1a1a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Target className="w-3.5 h-3.5" />
                Snap x*={Math.round(poly.optimalX)}
              </button>
            )}
          </div>
        </div>

        {/* Batch Production Tray Strip */}
        <div className="px-3.5 py-2.5 border-t border-[#1a1a1a]/15 bg-[#f2efeb]/50 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 min-h-[24px]">
            {selectedX === 0 ? (
              <span className="font-mono text-[11px] text-[#1a1a1a]/60">
                0 cakes baked · Fixed overhead remains ${params.c}
              </span>
            ) : (
              <>
                {Array.from({ length: Math.min(batchGroups, 12) }).map((_, idx) => (
                  <span
                    key={`tray-${idx}`}
                    title="Tray of 10 cakes"
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-[#1a1a1a] bg-white text-[10px] font-mono font-bold text-[#1a1a1a] tabular-nums"
                  >
                    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <rect x="2" y="8" width="12" height="5" fill="#FDE68A" stroke="#1a1a1a" strokeWidth="1.2" />
                      <path d="M2 8C2 6.5 4 5.5 8 5.5C12 5.5 14 6.5 14 8" fill="#d97706" stroke="#1a1a1a" strokeWidth="1.2" />
                    </svg>
                    ×10
                  </span>
                ))}
                {Array.from({ length: Math.min(singleCakes, 9) }).map((_, idx) => (
                  <svg
                    key={`cake-${idx}`}
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <rect x="2" y="8" width="12" height="5" fill="#FDE68A" stroke="#1a1a1a" strokeWidth="1.2" />
                    <path d="M2 8C2 6.5 4 5.5 8 5.5C12 5.5 14 6.5 14 8" fill="#d97706" stroke="#1a1a1a" strokeWidth="1.2" />
                  </svg>
                ))}
              </>
            )}
          </div>
          <span className="font-mono text-[11px] text-[#1a1a1a]/65">
            {metrics.slopeState === 'OVERBAKING'
              ? 'Overtime & waste exceed marginal revenue'
              : metrics.slopeState === 'CLIMBING'
              ? 'Each extra cake adds positive net profit'
              : 'Marginal revenue equals marginal cost'}
          </span>
        </div>
      </div>
    </section>
  );
};
