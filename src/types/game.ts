export type GameState =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'MONTH_SUMMARY'
  | 'GAME_OVER';

export type GameMode = 'CAMPAIGN' | 'SANDBOX';
export type DifficultyMode = 'GUIDED' | 'EXAM';
export type StageId = 1 | 2 | 3 | 4;

export interface EconomyParams {
  /** Base selling price per cake p0 ($/cake) */
  p0: number;
  /** Demand elasticity slope d ($/cake per cake produced, 0 for fixed price) */
  d: number;
  /** Quadratic cost curvature a ($/cake^2 for overtime & ingredient waste) */
  a: number;
  /** Base ingredient & labor cost b ($/cake) */
  b: number;
  /** Fixed monthly overhead c ($/month) */
  c: number;
}

export interface BusinessQuizItem {
  id: string;
  label: string;
  detail: string;
  correctRole: 'REVENUE' | 'VARIABLE_COST' | 'FIXED_COST';
}

export interface MarketEvent {
  title: string;
  category: string;
  description: string;
  mathImpact: string;
}

export interface Scenario {
  id: string;
  monthNumber: number;
  monthName: string;
  title: string;
  subtitle: string;
  marketEvent: MarketEvent;
  params: EconomyParams;
  maxChartX: number;
  initialX: number;
  quizItems: BusinessQuizItem[];
  reasoningTakeaway: string;
}

export interface DerivedProfitPoly {
  /** Coefficient of x^2 in P(x) = A x^2 + B x + C */
  A: number;
  /** Coefficient of x in P(x) = A x^2 + B x + C */
  B: number;
  /** Constant term in P(x) = A x^2 + B x + C */
  C: number;
  /** Coefficient of x in P'(x) = dA x + dB */
  dA: number;
  /** Constant in P'(x) = dA x + dB */
  dB: number;
  /** Second derivative P''(x) */
  secondDerivative: number;
  /** Optimal cake count x* where P'(x) = 0 */
  optimalX: number;
  /** Profit at x* */
  optimalProfit: number;
  /** Break-even points [low, high] where P(x) = 0 if real */
  breakEven: [number, number] | null;
}

export interface PointMetrics {
  x: number;
  unitPrice: number;
  revenue: number;
  cost: number;
  profit: number;
  marginalRevenue: number;
  marginalCost: number;
  slope: number;
  slopeState: 'CLIMBING' | 'PEAK' | 'OVERBAKING';
}

export interface MonthResult {
  monthNumber: number;
  monthName: string;
  scenarioTitle: string;
  chosenX: number;
  optimalX: number;
  actualProfit: number;
  optimalProfit: number;
  revenue: number;
  cost: number;
  efficiencyPct: number;
  reasoningBonus: number;
  grade: 'Optimal Peak' | 'Near Peak' | 'Suboptimal';
  takeaway: string;
}

export interface OverlayToggles {
  showRevenueCost: boolean;
  showMarginal: boolean;
  showTangent: boolean;
}
