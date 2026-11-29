import { DerivedProfitPoly, EconomyParams, PointMetrics } from '../types/game';

export function deriveProfitPoly(params: EconomyParams): DerivedProfitPoly {
  const A = -(params.a + params.d);
  const B = params.p0 - params.b;
  const C = -params.c;

  const dA = 2 * A;
  const dB = B;
  const secondDerivative = 2 * A;

  const rawOptimalX = A < 0 ? -B / (2 * A) : 0;
  const optimalX = Math.max(0, Math.round(rawOptimalX * 100) / 100);
  const optimalProfit = A * optimalX * optimalX + B * optimalX + C;

  const discriminant = B * B - 4 * A * C;
  let breakEven: [number, number] | null = null;
  if (A !== 0 && discriminant >= 0) {
    const sqrtD = Math.sqrt(discriminant);
    const r1 = (-B + sqrtD) / (2 * A);
    const r2 = (-B - sqrtD) / (2 * A);
    const low = Math.min(r1, r2);
    const high = Math.max(r1, r2);
    breakEven = [low, high];
  }

  return {
    A: roundTo(A, 4),
    B: roundTo(B, 4),
    C: roundTo(C, 4),
    dA: roundTo(dA, 4),
    dB: roundTo(dB, 4),
    secondDerivative: roundTo(secondDerivative, 4),
    optimalX,
    optimalProfit: roundTo(optimalProfit, 2),
    breakEven,
  };
}

export function evaluateAtX(params: EconomyParams, x: number): PointMetrics {
  const unitPrice = Math.max(0, params.p0 - params.d * x);
  const revenue = params.p0 * x - params.d * x * x;
  const cost = params.a * x * x + params.b * x + params.c;
  const profit = revenue - cost;

  const marginalRevenue = params.p0 - 2 * params.d * x;
  const marginalCost = 2 * params.a * x + params.b;
  const slope = marginalRevenue - marginalCost;

  let slopeState: PointMetrics['slopeState'] = 'PEAK';
  if (slope > 0.75) {
    slopeState = 'CLIMBING';
  } else if (slope < -0.75) {
    slopeState = 'OVERBAKING';
  }

  return {
    x,
    unitPrice: roundTo(unitPrice, 2),
    revenue: roundTo(revenue, 2),
    cost: roundTo(cost, 2),
    profit: roundTo(profit, 2),
    marginalRevenue: roundTo(marginalRevenue, 2),
    marginalCost: roundTo(marginalCost, 2),
    slope: roundTo(slope, 2),
    slopeState,
  };
}

export function roundTo(value: number, decimals = 2): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function formatCurrency(amount: number): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = abs.toLocaleString('en-US');
  return amount < 0 ? `-$${formatted}` : `$${formatted}`;
}

export function formatCoeff(num: number): string {
  if (Number.isInteger(num)) return String(num);
  return num.toFixed(2).replace(/\.?0+$/, '');
}

export function formatRevenueEq(params: EconomyParams): string {
  if (params.d === 0) {
    return `R(x) = ${formatCoeff(params.p0)}x`;
  }
  return `R(x) = -${formatCoeff(params.d)}x² + ${formatCoeff(params.p0)}x`;
}

export function formatCostEq(params: EconomyParams): string {
  const aStr = params.a === 1 ? 'x²' : `${formatCoeff(params.a)}x²`;
  return `C(x) = ${aStr} + ${formatCoeff(params.b)}x + ${formatCoeff(params.c)}`;
}

export function formatProfitEq(poly: DerivedProfitPoly): string {
  const aAbs = Math.abs(poly.A);
  const aStr = poly.A < 0 ? (aAbs === 1 ? '-x²' : `-${formatCoeff(aAbs)}x²`) : `${formatCoeff(aAbs)}x²`;
  const bSign = poly.B >= 0 ? ' + ' : ' - ';
  const bStr = `${bSign}${formatCoeff(Math.abs(poly.B))}x`;
  const cSign = poly.C >= 0 ? ' + ' : ' - ';
  const cStr = `${cSign}${formatCoeff(Math.abs(poly.C))}`;
  return `P(x) = ${aStr}${bStr}${cStr}`;
}

export function formatDerivativeEq(poly: DerivedProfitPoly): string {
  const bSign = poly.dB >= 0 ? ' + ' : ' - ';
  return `P'(x) = ${formatCoeff(poly.dA)}x${bSign}${formatCoeff(Math.abs(poly.dB))}`;
}
