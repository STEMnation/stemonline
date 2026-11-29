import React from 'react';
import { ArrowRight, Award, Play, RotateCcw, X } from 'lucide-react';
import { GameMode, MonthResult } from '../types/game';
import { formatCurrency } from '../utils/mathEngine';

interface MonthSummaryModalProps {
  result: MonthResult;
  isFinalMonth: boolean;
  onNextMonth: () => void;
}

export const MonthSummaryModal: React.FC<MonthSummaryModalProps> = ({
  result,
  isFinalMonth,
  onNextMonth,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#1a1a1a]/65 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="month-summary-title"
    >
      <div className="w-full max-w-lg industrial-card">
        <div className="bg-[#1a1a1a] text-white px-5 py-3 flex items-center justify-between border-b border-[#1a1a1a]">
          <span className="font-mono text-[11px] uppercase tracking-widest">
            Month {String(result.monthNumber).padStart(2, '0')} Ledger · {result.monthName}
          </span>
          <span className="font-mono text-[11px] uppercase font-bold text-[#fbbf24]">
            {result.grade}
          </span>
        </div>

        <div className="p-6">
          <h2
            id="month-summary-title"
            className="font-display text-2xl font-extrabold uppercase tracking-tight text-[#1a1a1a] mb-4"
          >
            {result.scenarioTitle}
          </h2>

          <div className="border border-[#1a1a1a] bg-[#f2efeb] p-4 space-y-2.5 text-sm mb-4">
            <div className="flex justify-between">
              <span className="industrial-label text-[#1a1a1a]">Batch / Peak</span>
              <span className="font-mono font-bold text-[#1a1a1a] tabular-nums">
                {result.chosenX} / {result.optimalX} cakes
              </span>
            </div>
            <div className="flex justify-between">
              <span className="industrial-label text-[#1a1a1a]">Revenue</span>
              <span className="font-mono font-bold text-[#1a1a1a] tabular-nums">
                {formatCurrency(result.revenue)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="industrial-label text-[#1a1a1a]">Total Cost</span>
              <span className="font-mono font-bold text-[#1a1a1a] tabular-nums">
                -{formatCurrency(result.cost)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#1a1a1a]">
              <span className="font-mono text-xs font-bold uppercase text-[#1a1a1a]">
                Net Profit
              </span>
              <span className="font-mono font-bold text-[#059669] tabular-nums">
                {formatCurrency(result.actualProfit)}
              </span>
            </div>
            {result.reasoningBonus > 0 && (
              <div className="flex justify-between font-mono text-xs text-[#d97706] font-bold">
                <span>PRECISION BONUS</span>
                <span className="tabular-nums">+{formatCurrency(result.reasoningBonus)}</span>
              </div>
            )}
            <div className="flex justify-between font-mono text-[11px] text-[#1a1a1a]/65 pt-1">
              <span>EFFICIENCY</span>
              <span className="tabular-nums">{result.efficiencyPct}% OF PEAK</span>
            </div>
          </div>

          <div className="p-3.5 bg-white border border-dashed border-[#1a1a1a] text-xs text-[#1a1a1a]/80 leading-relaxed mb-5">
            <strong className="font-mono uppercase text-[#1a1a1a]">Takeaway:</strong>{' '}
            {result.takeaway}
          </div>

          <button
            type="button"
            onClick={onNextMonth}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#d97706] hover:bg-[#1a1a1a] text-[#1a1a1a] hover:text-white border border-[#1a1a1a] font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            {isFinalMonth ? 'View 6-Month Fiscal Report' : 'Advance to Next Month'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

interface PauseModalProps {
  mode: GameMode;
  onResume: () => void;
  onRestart: () => void;
  onSwitchMode: () => void;
  onQuitToTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  mode,
  onResume,
  onRestart,
  onSwitchMode,
  onQuitToTitle,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#1a1a1a]/65 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
    >
      <div className="w-full max-w-sm industrial-card">
        <div className="bg-[#1a1a1a] text-white px-5 py-3 border-b border-[#1a1a1a] font-mono text-[11px] uppercase tracking-widest">
          Simulation Menu
        </div>
        <div className="p-6">
          <h2
            id="pause-title"
            className="font-display text-2xl font-extrabold uppercase tracking-tight text-[#1a1a1a] mb-1"
          >
            Paused
          </h2>
          <p className="text-xs text-[#1a1a1a]/65 mb-5">
            {mode === 'CAMPAIGN'
              ? 'Your active month state is preserved.'
              : 'Adjust live sliders or return to the 6-month campaign.'}
          </p>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={onResume}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#d97706] hover:bg-[#1a1a1a] text-[#1a1a1a] hover:text-white border border-[#1a1a1a] font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Resume
            </button>

            {mode === 'CAMPAIGN' && (
              <button
                type="button"
                onClick={onRestart}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-[#1a1a1a] text-[#1a1a1a] hover:text-white border border-[#1a1a1a] font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Restart Season
              </button>
            )}

            <button
              type="button"
              onClick={onSwitchMode}
              className="w-full px-4 py-2.5 bg-white hover:bg-[#1a1a1a] text-[#1a1a1a] hover:text-white border border-[#1a1a1a] font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              {mode === 'CAMPAIGN' ? 'Switch to Open Sandbox' : 'Switch to 6-Month Campaign'}
            </button>

            <button
              type="button"
              onClick={onQuitToTitle}
              className="w-full px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-[#1a1a1a]/60 hover:text-[#1a1a1a] transition-colors cursor-pointer"
            >
              Return to Title Screen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface SeasonFinaleModalProps {
  results: MonthResult[];
  treasury: number;
  bestProfit: number | null;
  onPlayAgain: () => void;
  onOpenSandbox: () => void;
}

export const SeasonFinaleModal: React.FC<SeasonFinaleModalProps> = ({
  results,
  treasury,
  bestProfit,
  onPlayAgain,
  onOpenSandbox,
}) => {
  const avgEfficiency =
    results.length > 0
      ? Math.round(
          results.reduce((acc, r) => acc + r.efficiencyPct, 0) / results.length
        )
      : 0;
  const peakHits = results.filter((r) => r.grade === 'Optimal Peak').length;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1a1a1a]/65 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="finale-title"
    >
      <div className="w-full max-w-2xl industrial-card max-h-[90vh] overflow-y-auto">
        <div className="bg-[#1a1a1a] text-white px-6 py-3 flex items-center justify-between border-b border-[#1a1a1a]">
          <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[#fbbf24]">
            <Award className="w-4 h-4" />
            6-Month Fiscal Report Complete
          </span>
        </div>

        <div className="p-6 md:p-7">
          <h2
            id="finale-title"
            className="font-display text-2xl md:text-3xl font-extrabold uppercase tracking-tight text-[#1a1a1a] mb-4"
          >
            Sweet Treats Season Summary
          </h2>

          <div className="grid grid-cols-3 gap-[1px] bg-[#1a1a1a] border border-[#1a1a1a] mb-5">
            <div className="bg-white p-3.5">
              <div className="industrial-label">Total Treasury</div>
              <div className="font-mono text-xl font-bold text-[#059669] tabular-nums mt-1">
                {formatCurrency(treasury)}
              </div>
            </div>
            <div className="bg-white p-3.5">
              <div className="industrial-label">Mean Accuracy</div>
              <div className="font-mono text-xl font-bold text-[#1a1a1a] tabular-nums mt-1">
                {avgEfficiency}%
              </div>
            </div>
            <div className="bg-white p-3.5">
              <div className="industrial-label">Exact Peaks</div>
              <div className="font-mono text-xl font-bold text-[#d97706] tabular-nums mt-1">
                {peakHits} / {results.length}
              </div>
            </div>
          </div>

          <div className="border border-[#1a1a1a] overflow-hidden mb-5">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f2efeb] border-b border-[#1a1a1a] font-mono uppercase text-[10px] tracking-wider text-[#1a1a1a]">
                <tr>
                  <th className="py-2.5 px-3">Month</th>
                  <th className="py-2.5 px-3">Batch / Peak</th>
                  <th className="py-2.5 px-3 text-right">Net Profit</th>
                  <th className="py-2.5 px-3 text-right">Efficiency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a1a1a]/20 font-mono tabular-nums">
                {results.map((r) => (
                  <tr key={r.monthNumber} className="bg-white">
                    <td className="py-2 px-3 font-sans text-[#1a1a1a] font-semibold">
                      {r.monthName}
                    </td>
                    <td className="py-2 px-3 text-[#1a1a1a]/75">
                      {r.chosenX} / {r.optimalX}
                    </td>
                    <td className="py-2 px-3 text-right text-[#059669] font-bold">
                      {formatCurrency(r.actualProfit + r.reasoningBonus)}
                    </td>
                    <td className="py-2 px-3 text-right text-[#1a1a1a]">
                      {r.efficiencyPct}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {bestProfit !== null && (
            <div className="font-mono text-xs uppercase tracking-wider text-[#1a1a1a]/70 mb-4 tabular-nums">
              Personal Best Season Treasury: {formatCurrency(bestProfit)}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onPlayAgain}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#d97706] hover:bg-[#1a1a1a] text-[#1a1a1a] hover:text-white border border-[#1a1a1a] font-mono text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Play Again
            </button>
            <button
              type="button"
              onClick={onOpenSandbox}
              className="flex-1 px-5 py-3 bg-white hover:bg-[#1a1a1a] text-[#1a1a1a] hover:text-white border border-[#1a1a1a] font-mono text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer"
            >
              Open Sandbox
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ReferenceModalProps {
  onClose: () => void;
}

export const ReferenceModal: React.FC<ReferenceModalProps> = ({ onClose }) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#1a1a1a]/65 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reference-title"
    >
      <div className="w-full max-w-3xl industrial-card max-h-[90vh] overflow-y-auto">
        <div className="bg-[#1a1a1a] text-white px-5 py-3 flex items-center justify-between border-b border-[#1a1a1a]">
          <span className="font-mono text-[11px] uppercase tracking-widest">
            Calculus Profit Model Reference
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="p-1 text-white/80 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <h2
            id="reference-title"
            className="font-display text-xl font-extrabold uppercase tracking-tight text-[#1a1a1a] mb-1"
          >
            4-Stage Sweet Treats Method
          </h2>
          <p className="text-xs text-[#1a1a1a]/65 mb-4">
            How bakery revenue, cost, and derivatives work together to locate maximum profit
          </p>

          <div className="border border-[#1a1a1a] overflow-hidden bg-[#f2efeb] mb-4">
            <img
              src="/assets/aistudio/Gemini_Generated_Image_yd0poryd0poryd0p_3266d0c8.jpeg"
              alt="Baking with Calculus 4-step infographic showing Revenue, Cost, Profit derivative P'(x)=0, and x=40 peak decision"
              referrerPolicy="no-referrer"
              className="w-full h-auto object-contain"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#1a1a1a]/80">
            <div className="p-3.5 bg-[#f2efeb] border border-dashed border-[#1a1a1a]">
              <div className="industrial-label text-[#1a1a1a] mb-1">
                Why P&apos;(x) = 0 Finds the Peak
              </div>
              <p>
                The first derivative <span className="font-mono">P&apos;(x) = MR(x) - MC(x)</span> measures extra profit from one more cake. When zero, marginal revenue matches marginal cost.
              </p>
            </div>
            <div className="p-3.5 bg-[#f2efeb] border border-dashed border-[#1a1a1a]">
              <div className="industrial-label text-[#1a1a1a] mb-1">
                Why Fixed Costs Vanish
              </div>
              <p>
                Because the derivative of constant rent <span className="font-mono">-c</span> is <span className="font-mono">0</span>, fixed overhead shifts profit vertically without moving <span className="font-mono">x*</span>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
