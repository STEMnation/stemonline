/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameHud } from './components/GameHud';
import { GraphWorkspace } from './components/GraphWorkspace';
import {
  MonthSummaryModal,
  PauseModal,
  ReferenceModal,
  SeasonFinaleModal,
} from './components/Modals';
import { NotebookDeck } from './components/NotebookDeck';
import { TitleScreen } from './components/TitleScreen';
import { CAMPAIGN_SCENARIOS } from './data/scenarios';
import {
  DifficultyMode,
  EconomyParams,
  GameMode,
  GameState,
  MonthResult,
  OverlayToggles,
  StageId,
} from './types/game';
import { deriveProfitPoly, evaluateAtX } from './utils/mathEngine';
import { soundFx } from './utils/soundFx';

const BEST_PROFIT_KEY = 'sweet_treats_best_profit_v1';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [mode, setMode] = useState<GameMode>('CAMPAIGN');
  const [difficulty, setDifficulty] = useState<DifficultyMode>('GUIDED');

  const [monthIdx, setMonthIdx] = useState(0);
  const [currentStage, setCurrentStage] = useState<StageId>(1);
  const [profitEqUnlocked, setProfitEqUnlocked] = useState(false);
  const [peakDiscovered, setPeakDiscovered] = useState(false);
  const [treasury, setTreasury] = useState(0);
  const [streak, setStreak] = useState(0);
  const [results, setResults] = useState<MonthResult[]>([]);
  const [latestResult, setLatestResult] = useState<MonthResult | null>(null);

  const [selectedX, setSelectedX] = useState(CAMPAIGN_SCENARIOS[0].initialX);
  const [sandboxParams, setSandboxParams] = useState<EconomyParams>({
    p0: 100,
    d: 0,
    a: 1,
    b: 20,
    c: 500,
  });

  const [overlays, setOverlays] = useState<OverlayToggles>({
    showRevenueCost: true,
    showMarginal: false,
    showTangent: true,
  });
  const [showReference, setShowReference] = useState(false);
  const [muted, setMuted] = useState(() => soundFx.isMuted());
  const [bestProfit, setBestProfit] = useState<number | null>(() => {
    try {
      const saved = localStorage.getItem(BEST_PROFIT_KEY);
      return saved !== null ? Number(saved) : null;
    } catch {
      return null;
    }
  });

  const activeScenario = CAMPAIGN_SCENARIOS[monthIdx];
  const activeParams = mode === 'CAMPAIGN' ? activeScenario.params : sandboxParams;

  const poly = useMemo(() => deriveProfitPoly(activeParams), [activeParams]);

  const maxChartX = useMemo(() => {
    if (mode === 'CAMPAIGN') return activeScenario.maxChartX;
    const approxRoot = Math.max(80, Math.ceil((poly.optimalX * 2.1) / 10) * 10);
    return Math.min(200, approxRoot);
  }, [mode, activeScenario.maxChartX, poly.optimalX]);

  useEffect(() => {
    if (selectedX > maxChartX) {
      setSelectedX(maxChartX);
    }
  }, [maxChartX, selectedX]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (showReference) {
        setShowReference(false);
        return;
      }
      if (gameState === 'PLAYING') {
        setGameState('PAUSED');
      } else if (gameState === 'PAUSED') {
        setGameState('PLAYING');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, showReference]);

  const startFreshCampaign = useCallback(() => {
    setMode('CAMPAIGN');
    setMonthIdx(0);
    setCurrentStage(1);
    setProfitEqUnlocked(false);
    setPeakDiscovered(false);
    setTreasury(0);
    setStreak(0);
    setResults([]);
    setLatestResult(null);
    setSelectedX(CAMPAIGN_SCENARIOS[0].initialX);
    setGameState('PLAYING');
  }, []);

  const handleStartFromTitle = useCallback(() => {
    soundFx.playSuccess();
    if (mode === 'CAMPAIGN') {
      startFreshCampaign();
    } else {
      setSelectedX(40);
      setGameState('PLAYING');
    }
  }, [mode, startFreshCampaign]);

  const handleToggleMute = () => {
    setMuted(soundFx.toggleMute());
  };

  const handleToggleOverlay = (key: keyof OverlayToggles) => {
    soundFx.playTick(0.4);
    setOverlays((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleCommitBatch = (usedHints: number) => {
    const point = evaluateAtX(activeParams, selectedX);
    const optX = Math.round(poly.optimalX);
    const optProfit = poly.optimalProfit;
    const isExactPeak = Math.abs(selectedX - optX) <= 1;

    const efficiencyPct =
      optProfit > 0
        ? Math.max(0, Math.min(100, Math.round((point.profit / optProfit) * 100)))
        : 100;

    const reasoningBonus = isExactPeak && usedHints === 0 ? 100 : isExactPeak ? 50 : 0;

    const grade: MonthResult['grade'] = isExactPeak
      ? 'Optimal Peak'
      : efficiencyPct >= 88
      ? 'Near Peak'
      : 'Suboptimal';

    const monthResult: MonthResult = {
      monthNumber: activeScenario.monthNumber,
      monthName: activeScenario.monthName,
      scenarioTitle: activeScenario.title,
      chosenX: selectedX,
      optimalX: optX,
      actualProfit: Math.round(point.profit),
      optimalProfit: Math.round(optProfit),
      revenue: Math.round(point.revenue),
      cost: Math.round(point.cost),
      efficiencyPct,
      reasoningBonus,
      grade,
      takeaway: activeScenario.reasoningTakeaway,
    };

    const nextTreasury = treasury + monthResult.actualProfit + reasoningBonus;
    setTreasury(nextTreasury);
    setStreak((prev) => (isExactPeak ? prev + 1 : 0));
    setResults((prev) => [...prev, monthResult]);
    setLatestResult(monthResult);

    if (monthIdx === CAMPAIGN_SCENARIOS.length - 1) {
      if (bestProfit === null || nextTreasury > bestProfit) {
        setBestProfit(nextTreasury);
        try {
          localStorage.setItem(BEST_PROFIT_KEY, String(nextTreasury));
        } catch {
          // Ignore storage failures
        }
      }
    }

    setGameState('MONTH_SUMMARY');
  };

  const handleNextMonth = () => {
    if (monthIdx >= CAMPAIGN_SCENARIOS.length - 1) {
      setGameState('GAME_OVER');
      return;
    }
    const nextIdx = monthIdx + 1;
    setMonthIdx(nextIdx);
    setCurrentStage(1);
    setProfitEqUnlocked(false);
    setPeakDiscovered(false);
    setSelectedX(CAMPAIGN_SCENARIOS[nextIdx].initialX);
    setLatestResult(null);
    setGameState('PLAYING');
  };

  const handleSwitchModeFromPause = () => {
    if (mode === 'CAMPAIGN') {
      setMode('SANDBOX');
      setSelectedX(40);
      setGameState('PLAYING');
    } else {
      startFreshCampaign();
    }
  };

  const monthHeaderLabel =
    mode === 'CAMPAIGN'
      ? `Month ${String(activeScenario.monthNumber).padStart(2, '0')} / ${activeScenario.title}`
      : 'Sandbox Calculus Grid';

  return (
    <div className="min-h-screen w-full bg-[#f2efeb] text-[#1a1a1a] flex flex-col">
      {gameState === 'TITLE_MENU' ? (
        <TitleScreen
          selectedMode={mode}
          onSelectMode={setMode}
          difficulty={difficulty}
          onSelectDifficulty={setDifficulty}
          onStartGame={handleStartFromTitle}
          onOpenReference={() => setShowReference(true)}
          bestProfit={bestProfit}
        />
      ) : (
        <>
          <GameHud
            mode={mode}
            monthNumber={activeScenario.monthNumber}
            totalMonths={CAMPAIGN_SCENARIOS.length}
            monthTitle={activeScenario.title}
            currentStage={currentStage}
            treasury={treasury}
            streak={streak}
            muted={muted}
            onToggleMute={handleToggleMute}
            onOpenReference={() => setShowReference(true)}
            onPause={() => setGameState('PAUSED')}
          />

          <main className="flex-1 w-full max-w-[1440px] mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-[1fr_390px] xl:grid-cols-[1fr_420px] gap-6 items-start">
            <GraphWorkspace
              mode={mode}
              currentStage={currentStage}
              params={activeParams}
              poly={poly}
              selectedX={selectedX}
              onChangeX={setSelectedX}
              maxChartX={maxChartX}
              overlays={overlays}
              onToggleOverlay={handleToggleOverlay}
              peakDiscovered={peakDiscovered}
              profitEqUnlocked={profitEqUnlocked}
              monthLabel={monthHeaderLabel}
            />

            <NotebookDeck
              mode={mode}
              difficulty={difficulty}
              scenario={activeScenario}
              currentStage={currentStage}
              onAdvanceStage={setCurrentStage}
              onUnlockProfitCurve={() => setProfitEqUnlocked(true)}
              onDiscoverPeak={() => setPeakDiscovered(true)}
              params={activeParams}
              onChangeSandboxParams={setSandboxParams}
              poly={poly}
              selectedX={selectedX}
              onChangeX={setSelectedX}
              onCommitBatch={handleCommitBatch}
            />
          </main>
        </>
      )}

      {gameState === 'MONTH_SUMMARY' && latestResult && (
        <MonthSummaryModal
          result={latestResult}
          isFinalMonth={monthIdx >= CAMPAIGN_SCENARIOS.length - 1}
          onNextMonth={handleNextMonth}
        />
      )}

      {gameState === 'PAUSED' && (
        <PauseModal
          mode={mode}
          onResume={() => setGameState('PLAYING')}
          onRestart={startFreshCampaign}
          onSwitchMode={handleSwitchModeFromPause}
          onQuitToTitle={() => setGameState('TITLE_MENU')}
        />
      )}

      {gameState === 'GAME_OVER' && (
        <SeasonFinaleModal
          results={results}
          treasury={treasury}
          bestProfit={bestProfit}
          onPlayAgain={startFreshCampaign}
          onOpenSandbox={() => {
            setMode('SANDBOX');
            setSelectedX(40);
            setGameState('PLAYING');
          }}
        />
      )}

      {showReference && (
        <ReferenceModal onClose={() => setShowReference(false)} />
      )}
    </div>
  );
}
