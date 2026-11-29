import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChefHat,
  HelpCircle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  DerivedProfitPoly,
  DifficultyMode,
  EconomyParams,
  GameMode,
  Scenario,
  StageId,
} from '../types/game';
import {
  evaluateAtX,
  formatCoeff,
  formatCostEq,
  formatCurrency,
  formatDerivativeEq,
  formatProfitEq,
  formatRevenueEq,
} from '../utils/mathEngine';
import { soundFx } from '../utils/soundFx';

interface NotebookDeckProps {
  mode: GameMode;
  difficulty: DifficultyMode;
  scenario: Scenario;
  currentStage: StageId;
  onAdvanceStage: (nextStage: StageId) => void;
  onUnlockProfitCurve: () => void;
  onDiscoverPeak: () => void;
  params: EconomyParams;
  onChangeSandboxParams: (next: EconomyParams) => void;
  poly: DerivedProfitPoly;
  selectedX: number;
  onChangeX: (nextX: number) => void;
  onCommitBatch: (usedHints: number) => void;
}

type RoleAnswer = 'REVENUE' | 'VARIABLE_COST' | 'FIXED_COST' | '';

export const NotebookDeck: React.FC<NotebookDeckProps> = ({
  mode,
  difficulty,
  scenario,
  currentStage,
  onAdvanceStage,
  onUnlockProfitCurve,
  onDiscoverPeak,
  params,
  onChangeSandboxParams,
  poly,
  selectedX,
  onChangeX,
  onCommitBatch,
}) => {
  const [roleAnswers, setRoleAnswers] = useState<Record<string, RoleAnswer>>({});
  const [stage1Feedback, setStage1Feedback] = useState<string | null>(null);

  const [coeffA, setCoeffA] = useState('');
  const [coeffB, setCoeffB] = useState('');
  const [coeffC, setCoeffC] = useState('');
  const [stage2Feedback, setStage2Feedback] = useState<string | null>(null);

  const [derivM, setDerivM] = useState('');
  const [derivK, setDerivK] = useState('');
  const [critX, setCritX] = useState('');
  const [concavity, setConcavity] = useState<'MAX' | 'MIN' | ''>('');
  const [stage3Feedback, setStage3Feedback] = useState<string | null>(null);

  const [bakingProgress, setBakingProgress] = useState<number | null>(null);
  const [hintLevel, setHintLevel] = useState(0);
  const [totalHintsUsed, setTotalHintsUsed] = useState(0);
  const [showSandboxSolution, setShowSandboxSolution] = useState(true);

  useEffect(() => {
    setRoleAnswers({});
    setStage1Feedback(null);
    setCoeffA('');
    setCoeffB('');
    setCoeffC('');
    setStage2Feedback(null);
    setDerivM('');
    setDerivK('');
    setCritX('');
    setConcavity('');
    setStage3Feedback(null);
    setBakingProgress(null);
    setHintLevel(0);
    setTotalHintsUsed(0);
  }, [scenario.id]);

  useEffect(() => {
    if (mode !== 'CAMPAIGN') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== ' ') return;
      const activeTag = (document.activeElement as HTMLElement)?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'BUTTON' || activeTag === 'SELECT') return;
      e.preventDefault();
      if (currentStage === 1) handleVerifyStage1();
      else if (currentStage === 2) handleVerifyStage2();
      else if (currentStage === 3) handleVerifyStage3();
      else if (currentStage === 4 && bakingProgress === null) handleBakeBatch();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const handleRevealHint = () => {
    setHintLevel((prev) => prev + 1);
    setTotalHintsUsed((prev) => prev + 1);
    soundFx.playTick(0.5);
  };

  const handleVerifyStage1 = () => {
    const allAnswered = scenario.quizItems.every((item) => roleAnswers[item.id]);
    if (!allAnswered) {
      soundFx.playNudge();
      setStage1Feedback('Assign a role (Revenue, Variable, or Fixed) to all three business factors.');
      return;
    }

    const wrong = scenario.quizItems.find(
      (item) => roleAnswers[item.id] !== item.correctRole
    );
    if (wrong) {
      soundFx.playNudge();
      setStage1Feedback(
        `Check "${wrong.label}" — determine whether it generates cash, scales with cakes, or stays fixed.`
      );
      return;
    }

    soundFx.playSuccess();
    setStage1Feedback(null);
    setHintLevel(0);
    onAdvanceStage(2);
  };

  const handleVerifyStage2 = () => {
    const numA = parseFloat(coeffA);
    const numB = parseFloat(coeffB);
    const numC = parseFloat(coeffC);

    if (Number.isNaN(numA) || Number.isNaN(numB) || Number.isNaN(numC)) {
      soundFx.playNudge();
      setStage2Feedback('Enter numeric values for all three coefficients of P(x) = Ax² + Bx + C.');
      return;
    }

    const aOk = Math.abs(numA - poly.A) < 0.01;
    const bOk = Math.abs(numB - poly.B) < 0.01;
    const cOk = Math.abs(numC - poly.C) < 0.01;

    if (!aOk || !bOk || !cOk) {
      soundFx.playNudge();
      if (Math.abs(numC - params.c) < 0.01) {
        setStage2Feedback(
          `Watch the minus sign when subtracting C(x): fixed cost ${params.c} becomes -${params.c} in P(x).`
        );
      } else if (!aOk) {
        setStage2Feedback(
          `Check the x² term: combine R(x)'s quadratic term (${params.d === 0 ? '0' : `-${params.d}`}) minus C(x)'s (${params.a}).`
        );
      } else if (!bOk) {
        setStage2Feedback(
          `Check the x term: subtract base variable cost (${params.b}) from unit price (${params.p0}).`
        );
      } else {
        setStage2Feedback('Recheck P(x) = R(x) - C(x) by combining like terms carefully.');
      }
      return;
    }

    soundFx.playSuccess();
    setStage2Feedback(null);
    setHintLevel(0);
    onUnlockProfitCurve();
    onAdvanceStage(3);
  };

  const handleVerifyStage3 = () => {
    const m = parseFloat(derivM);
    const k = parseFloat(derivK);
    const xVal = parseFloat(critX);

    if (Number.isNaN(m) || Number.isNaN(k) || Number.isNaN(xVal) || !concavity) {
      soundFx.playNudge();
      setStage3Feedback(
        'Complete P\'(x), solve for critical x*, and verify the second-derivative concavity test.'
      );
      return;
    }

    if (Math.abs(m - poly.dA) > 0.05 || Math.abs(k - poly.dB) > 0.05) {
      soundFx.playNudge();
      setStage3Feedback(
        `Check power rule on P(x) = ${formatProfitEq(poly).replace('P(x) = ', '')}: derivative of Ax² is 2Ax.`
      );
      return;
    }

    if (Math.abs(xVal - poly.optimalX) > 0.25) {
      soundFx.playNudge();
      setStage3Feedback(
        `Set ${formatCoeff(poly.dA)}x + ${formatCoeff(poly.dB)} = 0 and solve for x.`
      );
      return;
    }

    if (concavity !== 'MAX') {
      soundFx.playNudge();
      setStage3Feedback(
        `Since P''(x) = ${formatCoeff(poly.secondDerivative)} < 0, the curve opens downward—confirming a maximum.`
      );
      return;
    }

    soundFx.playSuccess();
    setStage3Feedback(null);
    setHintLevel(0);
    onDiscoverPeak();
    onChangeX(Math.round(poly.optimalX));
    onAdvanceStage(4);
  };

  const handleBakeBatch = () => {
    if (bakingProgress !== null) return;
    setBakingProgress(0);
    const start = performance.now();
    const duration = 600;
    const isOptimal = Math.abs(selectedX - poly.optimalX) <= 1;

    const step = (now: number) => {
      const pct = Math.min(100, ((now - start) / duration) * 100);
      setBakingProgress(pct);
      if (pct < 100) {
        requestAnimationFrame(step);
      } else {
        soundFx.playBakeChime(isOptimal);
        onCommitBatch(totalHintsUsed);
      }
    };
    requestAnimationFrame(step);
  };

  // SANDBOX MODE SIDEBAR
  if (mode === 'SANDBOX') {
    const metrics = evaluateAtX(params, selectedX);
    return (
      <aside className="flex flex-col gap-5 h-full">
        <div className="industrial-card p-5 flex flex-col gap-4 h-full">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#1a1a1a]">
            <div>
              <div className="industrial-label">Sandbox Parameter Deck</div>
              <h2 className="font-display text-xl font-bold text-[#1a1a1a] mt-0.5">
                Live Calculus Model
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
                onChangeSandboxParams({ p0: 100, d: 0, a: 1, b: 20, c: 500 })
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#1a1a1a] bg-white hover:bg-[#1a1a1a] hover:text-white border border-[#1a1a1a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => onChangeSandboxParams({ p0: 100, d: 0, a: 1, b: 20, c: 500 })}
              className="py-1.5 px-2 font-mono text-[10px] uppercase border border-[#1a1a1a] bg-white hover:bg-[#1a1a1a] hover:text-white transition-colors cursor-pointer"
            >
              Baseline
            </button>
            <button
              type="button"
              onClick={() => onChangeSandboxParams({ p0: 170, d: 0.5, a: 0.5, b: 50, c: 700 })}
              className="py-1.5 px-2 font-mono text-[10px] uppercase border border-[#1a1a1a] bg-white hover:bg-[#1a1a1a] hover:text-white transition-colors cursor-pointer"
            >
              Elastic
            </button>
            <button
              type="button"
              onClick={() => onChangeSandboxParams({ p0: 110, d: 0, a: 1.5, b: 20, c: 550 })}
              className="py-1.5 px-2 font-mono text-[10px] uppercase border border-[#1a1a1a] bg-white hover:bg-[#1a1a1a] hover:text-white transition-colors cursor-pointer"
            >
              Shortage
            </button>
          </div>

          <div className="space-y-3.5 text-xs">
            <div>
              <div className="flex justify-between font-medium text-[#1a1a1a] mb-1">
                <span className="industrial-label text-[#1a1a1a]">Base Price (p₀)</span>
                <span className="font-mono font-bold tabular-nums">${params.p0}/cake</span>
              </div>
              <input
                type="range"
                min={60}
                max={220}
                step={5}
                value={params.p0}
                onChange={(e) =>
                  onChangeSandboxParams({ ...params, p0: Number(e.target.value) })
                }
                className="industrial-slider w-full"
              />
            </div>

            <div>
              <div className="flex justify-between font-medium text-[#1a1a1a] mb-1">
                <span className="industrial-label text-[#1a1a1a]">Elasticity (d)</span>
                <span className="font-mono font-bold tabular-nums">
                  ${params.d.toFixed(2)}/cake²
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1.5}
                step={0.1}
                value={params.d}
                onChange={(e) =>
                  onChangeSandboxParams({ ...params, d: Number(e.target.value) })
                }
                className="industrial-slider w-full"
              />
            </div>

            <div>
              <div className="flex justify-between font-medium text-[#1a1a1a] mb-1">
                <span className="industrial-label text-[#1a1a1a]">Overtime Curvature (a)</span>
                <span className="font-mono font-bold tabular-nums">
                  ${params.a.toFixed(2)}/cake²
                </span>
              </div>
              <input
                type="range"
                min={0.25}
                max={2.5}
                step={0.25}
                value={params.a}
                onChange={(e) =>
                  onChangeSandboxParams({ ...params, a: Number(e.target.value) })
                }
                className="industrial-slider w-full"
              />
            </div>

            <div>
              <div className="flex justify-between font-medium text-[#1a1a1a] mb-1">
                <span className="industrial-label text-[#1a1a1a]">Base Labor (b)</span>
                <span className="font-mono font-bold tabular-nums">${params.b}/cake</span>
              </div>
              <input
                type="range"
                min={10}
                max={70}
                step={5}
                value={params.b}
                onChange={(e) =>
                  onChangeSandboxParams({ ...params, b: Number(e.target.value) })
                }
                className="industrial-slider w-full"
              />
            </div>

            <div>
              <div className="flex justify-between font-medium text-[#1a1a1a] mb-1">
                <span className="industrial-label text-[#1a1a1a]">Fixed Overhead (c)</span>
                <span className="font-mono font-bold tabular-nums">${params.c}/mo</span>
              </div>
              <input
                type="range"
                min={200}
                max={1500}
                step={50}
                value={params.c}
                onChange={(e) =>
                  onChangeSandboxParams({ ...params, c: Number(e.target.value) })
                }
                className="industrial-slider w-full"
              />
            </div>
          </div>

          <div className="mt-auto bg-[#f2efeb] p-3.5 border border-dashed border-[#1a1a1a] space-y-1.5 font-mono text-xs">
            <div className="flex items-center justify-between pb-1 border-b border-[#1a1a1a]/20">
              <span className="industrial-label text-[#1a1a1a]">The Models</span>
              <button
                type="button"
                onClick={() => setShowSandboxSolution((s) => !s)}
                className="font-mono text-[10px] uppercase underline text-[#1a1a1a] cursor-pointer"
              >
                {showSandboxSolution ? 'Hide Peak' : 'Show Peak'}
              </button>
            </div>
            <div className="text-[#1a1a1a]">{formatRevenueEq(params)}</div>
            <div className="text-[#1a1a1a]/80">{formatCostEq(params)}</div>
            <div className="text-[#d97706] font-bold">{formatProfitEq(poly)}</div>
            <div className="text-[#1a1a1a]">{formatDerivativeEq(poly)}</div>
            {showSandboxSolution && (
              <div className="pt-2 border-t border-[#1a1a1a]/20 flex items-center justify-between tabular-nums">
                <span>
                  x* = {poly.optimalX} · P&apos;&apos;={formatCoeff(poly.secondDerivative)}
                </span>
                <strong className="text-[#059669]">
                  Max {formatCurrency(poly.optimalProfit)}
                </strong>
              </div>
            )}
            <div className="text-[11px] font-sans text-[#1a1a1a]/65 pt-0.5">
              Batch {selectedX}: slope {metrics.slope > 0 ? `+${metrics.slope}` : metrics.slope} $/cake
            </div>
          </div>
        </div>
      </aside>
    );
  }

  // CAMPAIGN MODE 2-CARD SIDEBAR (MATCHING VARIATION 2)
  return (
    <aside className="flex flex-col gap-5 h-full">
      {/* Top Card: Current Conditions */}
      <div className="industrial-card p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="industrial-label">Current Conditions</span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#d97706] font-bold">
            {scenario.monthName} · {scenario.marketEvent.category}
          </span>
        </div>
        <h2 className="font-display text-xl font-bold text-[#1a1a1a] mt-1.5 mb-2">
          {scenario.title}
        </h2>
        <p className="text-xs sm:text-[13px] text-[#1a1a1a]/65 leading-relaxed mb-3.5">
          {scenario.marketEvent.description}
        </p>
        <div className="bg-[#f2efeb] p-3 border border-dashed border-[#1a1a1a]">
          <p className="industrial-label">The Models</p>
          <code className="block font-mono text-xs text-[#1a1a1a] mt-1 leading-relaxed">
            {formatRevenueEq(params)}
            <br />
            {formatCostEq(params)}
          </code>
        </div>
      </div>

      {/* Bottom Card: Active Stage Deck */}
      <div className="industrial-card p-5 flex-1 flex flex-col">
        {/* STAGE 1 */}
        {currentStage === 1 && (
          <div className="flex flex-col gap-3 flex-1">
            <div>
              <div className="industrial-label mb-1">Stage 1: Business Identification</div>
              <p className="text-xs text-[#1a1a1a]/80 leading-relaxed">
                Profit follows <strong className="font-mono">P = Revenue - Cost</strong>. Classify each factor.
              </p>
            </div>

            <div className="space-y-3 my-1">
              {scenario.quizItems.map((item) => (
                <div key={item.id}>
                  <p className="font-mono text-xs font-bold text-[#1a1a1a]">
                    {item.label}
                  </p>
                  <p className="text-[11px] text-[#1a1a1a]/60 mb-1.5">{item.detail}</p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { key: 'REVENUE', label: 'Revenue' },
                        { key: 'VARIABLE_COST', label: 'Variable' },
                        { key: 'FIXED_COST', label: 'Fixed' },
                      ] as const
                    ).map((opt) => {
                      const selected = roleAnswers[item.id] === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => {
                            soundFx.playTick(0.2);
                            setRoleAnswers((prev) => ({ ...prev, [item.id]: opt.key }));
                          }}
                          className={`py-2 px-2 font-mono text-[11px] uppercase border border-[#1a1a1a] transition-colors cursor-pointer whitespace-nowrap ${
                            selected
                              ? 'bg-[#1a1a1a] text-white font-bold'
                              : 'bg-white text-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {stage1Feedback && (
              <div className="text-xs text-[#dc2626] bg-[#fef2f2] border border-[#dc2626] p-2.5">
                {stage1Feedback}
              </div>
            )}

            <div className="mt-auto pt-4 border-t border-[#1a1a1a] flex items-center justify-between gap-2">
              {difficulty === 'GUIDED' ? (
                <button
                  type="button"
                  onClick={handleRevealHint}
                  className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#1a1a1a]/70 hover:text-[#1a1a1a] cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  {hintLevel > 0 ? 'Rent never scales with x' : 'Hint?'}
                </button>
              ) : (
                <span className="industrial-label">Ready?</span>
              )}

              <button
                type="button"
                onClick={handleVerifyStage1}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#d97706] hover:bg-[#1a1a1a] text-[#1a1a1a] hover:text-white border border-[#1a1a1a] font-mono text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Verify Model
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* STAGE 2 */}
        {currentStage === 2 && (
          <div className="flex flex-col gap-3 flex-1">
            <div>
              <div className="industrial-label mb-1">Stage 2: Build the Math</div>
              <p className="text-xs text-[#1a1a1a]/80 leading-relaxed">
                Subtract Cost from Revenue to assemble{' '}
                <strong className="font-mono">P(x) = R(x) - C(x)</strong>.
              </p>
            </div>

            <div className="p-3.5 bg-[#f2efeb] border border-[#1a1a1a] space-y-3">
              <div className="industrial-label text-[#1a1a1a]">
                Profit Polynomial Coefficients
              </div>
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-sm">
                <span className="font-bold text-[#1a1a1a]">P(x) =</span>
                <input
                  type="number"
                  step="0.5"
                  value={coeffA}
                  onChange={(e) => setCoeffA(e.target.value)}
                  placeholder="A"
                  aria-label="Coefficient A for x squared"
                  className="w-16 px-2 py-1.5 text-center border border-[#1a1a1a] bg-white focus:outline-2 focus:outline-[#d97706] tabular-nums"
                />
                <span>x² +</span>
                <input
                  type="number"
                  step="1"
                  value={coeffB}
                  onChange={(e) => setCoeffB(e.target.value)}
                  placeholder="B"
                  aria-label="Coefficient B for x"
                  className="w-16 px-2 py-1.5 text-center border border-[#1a1a1a] bg-white focus:outline-2 focus:outline-[#d97706] tabular-nums"
                />
                <span>x +</span>
                <input
                  type="number"
                  step="10"
                  value={coeffC}
                  onChange={(e) => setCoeffC(e.target.value)}
                  placeholder="C"
                  aria-label="Constant term C"
                  className="w-20 px-2 py-1.5 text-center border border-[#1a1a1a] bg-white focus:outline-2 focus:outline-[#d97706] tabular-nums"
                />
              </div>
              <div className="text-[11px] text-[#1a1a1a]/65">
                Include minus signs directly (e.g. <span className="font-mono">-500</span>).
              </div>
            </div>

            {difficulty === 'GUIDED' && hintLevel > 0 && (
              <div className="text-xs text-[#1a1a1a] bg-[#fef3c7] border border-[#1a1a1a] p-2.5 font-mono">
                ({params.d === 0 ? '0' : `-${params.d}`} - {params.a})x² + ({params.p0} -{' '}
                {params.b})x - {params.c}
              </div>
            )}

            {stage2Feedback && (
              <div className="text-xs text-[#dc2626] bg-[#fef2f2] border border-[#dc2626] p-2.5">
                {stage2Feedback}
              </div>
            )}

            <div className="mt-auto pt-4 border-t border-[#1a1a1a] flex items-center justify-between gap-2">
              {difficulty === 'GUIDED' ? (
                <button
                  type="button"
                  onClick={handleRevealHint}
                  className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#1a1a1a]/70 hover:text-[#1a1a1a] cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  Subtraction step
                </button>
              ) : (
                <span className="industrial-label">Ready?</span>
              )}

              <button
                type="button"
                onClick={handleVerifyStage2}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#d97706] hover:bg-[#1a1a1a] text-[#1a1a1a] hover:text-white border border-[#1a1a1a] font-mono text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Plot Profit Curve
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* STAGE 3 */}
        {currentStage === 3 && (
          <div className="flex flex-col gap-3 flex-1">
            <div>
              <div className="industrial-label mb-1">Stage 3: Reason with Calculus</div>
              <p className="text-xs text-[#1a1a1a]/80 leading-relaxed">
                Scrub the grid to watch the tangent flatten. Solve{' '}
                <strong className="font-mono">P&apos;(x) = 0</strong> and prove concavity.
              </p>
            </div>

            <div className="p-2.5 bg-[#1a1a1a] text-[#fbbf24] font-mono text-xs font-bold">
              {formatProfitEq(poly)}
            </div>

            <div className="p-3.5 bg-[#f2efeb] border border-[#1a1a1a] space-y-3">
              <div>
                <div className="industrial-label text-[#1a1a1a] mb-1.5">
                  A. First Derivative P&apos;(x)
                </div>
                <div className="flex items-center gap-1.5 font-mono text-sm">
                  <span className="font-bold">P&apos;(x) =</span>
                  <input
                    type="number"
                    step="0.5"
                    value={derivM}
                    onChange={(e) => setDerivM(e.target.value)}
                    placeholder="2A"
                    aria-label="Derivative slope coefficient"
                    className="w-16 px-2 py-1 text-center border border-[#1a1a1a] bg-white tabular-nums"
                  />
                  <span>x +</span>
                  <input
                    type="number"
                    step="1"
                    value={derivK}
                    onChange={(e) => setDerivK(e.target.value)}
                    placeholder="B"
                    aria-label="Derivative constant term"
                    className="w-16 px-2 py-1 text-center border border-[#1a1a1a] bg-white tabular-nums"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-[#1a1a1a]/20">
                <div className="industrial-label text-[#1a1a1a] mb-1.5">
                  B. Critical Peak x* where P&apos;(x) = 0
                </div>
                <div className="flex items-center gap-2 font-mono text-sm">
                  <span className="font-bold">x* =</span>
                  <input
                    type="number"
                    step="1"
                    value={critX}
                    onChange={(e) => setCritX(e.target.value)}
                    placeholder="cakes"
                    aria-label="Critical point optimal cakes"
                    className="w-24 px-2 py-1 text-center border border-[#1a1a1a] bg-white tabular-nums"
                  />
                  <span className="text-xs font-sans text-[#1a1a1a]/70">cakes/mo</span>
                </div>
              </div>

              <div className="pt-2 border-t border-[#1a1a1a]/20">
                <div className="industrial-label text-[#1a1a1a] mb-1.5">
                  C. Second-Derivative Test
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setConcavity('MAX')}
                    className={`py-2 px-2 font-mono text-[10px] uppercase border border-[#1a1a1a] transition-colors cursor-pointer ${
                      concavity === 'MAX'
                        ? 'bg-[#1a1a1a] text-white font-bold'
                        : 'bg-white text-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-white'
                    }`}
                  >
                    P&apos;&apos;(x) &lt; 0 · Max
                  </button>
                  <button
                    type="button"
                    onClick={() => setConcavity('MIN')}
                    className={`py-2 px-2 font-mono text-[10px] uppercase border border-[#1a1a1a] transition-colors cursor-pointer ${
                      concavity === 'MIN'
                        ? 'bg-[#1a1a1a] text-white font-bold'
                        : 'bg-white text-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-white'
                    }`}
                  >
                    P&apos;&apos;(x) &gt; 0 · Min
                  </button>
                </div>
              </div>
            </div>

            {difficulty === 'GUIDED' && hintLevel > 0 && (
              <div className="text-xs text-[#1a1a1a] bg-[#fef3c7] border border-[#1a1a1a] p-2.5 font-mono">
                {formatCoeff(poly.dA)}x + {formatCoeff(poly.dB)} = 0 ⇒ x* ={' '}
                {poly.optimalX}
              </div>
            )}

            {stage3Feedback && (
              <div className="text-xs text-[#dc2626] bg-[#fef2f2] border border-[#dc2626] p-2.5">
                {stage3Feedback}
              </div>
            )}

            <div className="mt-auto pt-4 border-t border-[#1a1a1a] flex items-center justify-between gap-2">
              {difficulty === 'GUIDED' ? (
                <button
                  type="button"
                  onClick={handleRevealHint}
                  className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#1a1a1a]/70 hover:text-[#1a1a1a] cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  Derivative step
                </button>
              ) : (
                <span className="industrial-label">Ready?</span>
              )}

              <button
                type="button"
                onClick={handleVerifyStage3}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#d97706] hover:bg-[#1a1a1a] text-[#1a1a1a] hover:text-white border border-[#1a1a1a] font-mono text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Lock Peak
                <CheckCircle2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* STAGE 4 */}
        {currentStage === 4 && (
          <div className="flex flex-col gap-3 flex-1">
            <div>
              <div className="industrial-label mb-1">Stage 4: Production Decision</div>
              <p className="text-xs text-[#1a1a1a]/80 leading-relaxed">
                Calculus peak confirmed at{' '}
                <strong className="font-mono text-[#059669]">
                  x* = {poly.optimalX} cakes
                </strong>{' '}
                ({formatCurrency(poly.optimalProfit)}). Commit your batch for{' '}
                {scenario.monthName}.
              </p>
            </div>

            <div className="bg-[#f2efeb] border border-[#1a1a1a] p-3.5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="industrial-label">Selected Batch</span>
                <span className="font-mono font-bold text-[#1a1a1a] tabular-nums">
                  {selectedX} cakes
                </span>
              </div>
              <div className="flex justify-between">
                <span className="industrial-label">Projected Profit</span>
                <span
                  className={`font-mono font-bold tabular-nums ${
                    evaluateAtX(params, selectedX).profit >= 0
                      ? 'text-[#059669]'
                      : 'text-[#dc2626]'
                  }`}
                >
                  {formatCurrency(evaluateAtX(params, selectedX).profit)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="industrial-label">Peak Variance</span>
                <span className="font-mono font-bold text-[#1a1a1a] tabular-nums">
                  {selectedX === Math.round(poly.optimalX)
                    ? '100% OPTIMAL'
                    : `${formatCurrency(
                        evaluateAtX(params, selectedX).profit - poly.optimalProfit
                      )}`}
                </span>
              </div>
            </div>

            {selectedX !== Math.round(poly.optimalX) && (
              <button
                type="button"
                onClick={() => {
                  soundFx.playSuccess();
                  onChangeX(Math.round(poly.optimalX));
                }}
                className="w-full py-2 px-3 font-mono text-[11px] font-bold uppercase border border-[#1a1a1a] bg-white hover:bg-[#1a1a1a] hover:text-white transition-colors cursor-pointer"
              >
                Use Optimal Batch ({Math.round(poly.optimalX)} cakes)
              </button>
            )}

            {bakingProgress !== null && (
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between font-mono text-[11px] uppercase font-bold">
                  <span>Baking {selectedX} cakes...</span>
                  <span className="tabular-nums">{Math.round(bakingProgress)}%</span>
                </div>
                <div className="w-full h-2.5 bg-[#f2efeb] border border-[#1a1a1a] overflow-hidden">
                  <div
                    className="h-full bg-[#d97706] transition-transform duration-75 origin-left"
                    style={{ transform: `scaleX(${bakingProgress / 100})` }}
                  />
                </div>
              </div>
            )}

            <div className="mt-auto pt-4 border-t border-[#1a1a1a]">
              <button
                type="button"
                disabled={bakingProgress !== null}
                onClick={handleBakeBatch}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#d97706] hover:bg-[#1a1a1a] disabled:opacity-60 text-[#1a1a1a] hover:text-white border border-[#1a1a1a] font-mono text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer"
              >
                <ChefHat className="w-4 h-4" />
                {bakingProgress !== null ? 'Baking Batch...' : 'Bake Monthly Batch →'}
              </button>
              <div className="mt-2 flex items-center justify-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#1a1a1a]/65">
                <Sparkles className="w-3 h-3 text-[#d97706]" />
                <span>Exact x* = {poly.optimalX} awards +$100 Streak Bonus</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
