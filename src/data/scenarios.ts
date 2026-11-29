import { Scenario } from '../types/game';

export const CAMPAIGN_SCENARIOS: Scenario[] = [
  {
    id: 'month-1',
    monthNumber: 1,
    monthName: 'January',
    title: 'Grand Opening Baseline',
    subtitle: 'Sweet Treats opens its doors with steady neighborhood demand.',
    marketEvent: {
      title: 'Opening Month Conditions',
      category: 'Baseline Model',
      description:
        'Customers gladly pay a flat $100 per celebration cake. Kitchen rent and ovens cost $500/month, while extra batches add overtime labor and ingredient waste.',
      mathImpact: 'R(x) = 100x  ·  C(x) = x² + 20x + 500',
    },
    params: {
      p0: 100,
      d: 0,
      a: 1,
      b: 20,
      c: 500,
    },
    maxChartX: 90,
    initialX: 18,
    quizItems: [
      {
        id: 'm1-q1',
        label: '$100 per cake sold',
        detail: 'Incoming cash earned for every cake leaving the counter.',
        correctRole: 'REVENUE',
      },
      {
        id: 'm1-q2',
        label: 'x² + 20x baking & overtime',
        detail: 'Ingredients and labor that scale nonlinearly with larger batches.',
        correctRole: 'VARIABLE_COST',
      },
      {
        id: 'm1-q3',
        label: '$500 monthly shop rent',
        detail: 'Paid every month regardless of how many cakes you bake.',
        correctRole: 'FIXED_COST',
      },
    ],
    reasoningTakeaway:
      'At x = 40 cakes, P\'(40) = 0 and profit peaks at $1,100. Baking fewer misses easy margin; baking more lets rising marginal cost eat profit.',
  },
  {
    id: 'month-2',
    monthNumber: 2,
    monthName: 'February',
    title: 'Winter Gala Demand Surge',
    subtitle: 'Local winter galas boost willingness to pay, alongside steeper staffing.',
    marketEvent: {
      title: 'Seasonal Event: Gala Orders',
      category: 'Demand Shift',
      description:
        'Gala hosts raise your flat cake price to $130 per cake. However, specialized decorating shifts base variable cost to $30x and fixed utilities/rent to $650.',
      mathImpact: 'Price jumps $100 → $130  ·  C(x) = x² + 30x + 650',
    },
    params: {
      p0: 130,
      d: 0,
      a: 1,
      b: 30,
      c: 650,
    },
    maxChartX: 110,
    initialX: 22,
    quizItems: [
      {
        id: 'm2-q1',
        label: '$130 gala cake price',
        detail: 'Higher unit price steepens your marginal revenue line.',
        correctRole: 'REVENUE',
      },
      {
        id: 'm2-q2',
        label: 'x² + 30x artisan prep',
        detail: 'Decorating labor adds $30/cake plus quadratic rush strain.',
        correctRole: 'VARIABLE_COST',
      },
      {
        id: 'm2-q3',
        label: '$650 winter oven & rent',
        detail: 'Winter heating and shop lease stay constant for the month.',
        correctRole: 'FIXED_COST',
      },
    ],
    reasoningTakeaway:
      'Higher revenue per cake shifted the zero-slope peak right to x = 50 cakes ($1,850 profit), proving optimal volume rises when marginal revenue outpaces base labor.',
  },
  {
    id: 'month-3',
    monthNumber: 3,
    monthName: 'March',
    title: 'Vanilla & Butter Crunch',
    subtitle: 'A regional dairy shortage causes waste and rush sourcing costs to spike.',
    marketEvent: {
      title: 'Supply Shock: Dairy & Vanilla Tariff',
      category: 'Cost Curvature Spike',
      description:
        'You adjust price to $110/cake, but scarce butter drives quadratic waste curvature up to 1.5x² while base prep returns to $20x and fixed overhead settles at $550.',
      mathImpact: 'R(x) = 110x  ·  Waste curvature rises a = 1 → 1.5',
    },
    params: {
      p0: 110,
      d: 0,
      a: 1.5,
      b: 20,
      c: 550,
    },
    maxChartX: 70,
    initialX: 48,
    quizItems: [
      {
        id: 'm3-q1',
        label: '$110 adjusted cake price',
        detail: 'Modest price increase cannot fully offset steep ingredient waste.',
        correctRole: 'REVENUE',
      },
      {
        id: 'm3-q2',
        label: '1.5x² + 20x scarce supply',
        detail: 'Steeper 1.5x² curvature makes large batches punishingly expensive.',
        correctRole: 'VARIABLE_COST',
      },
      {
        id: 'm3-q3',
        label: '$550 fixed store overhead',
        detail: 'Baseline rent and cold storage independent of batch count.',
        correctRole: 'FIXED_COST',
      },
    ],
    reasoningTakeaway:
      'When quadratic cost curvature rises to 1.5x², marginal cost MC(x) = 3x + 20 climbs fast—pulling the profit peak back down to just 30 cakes ($800).',
  },
  {
    id: 'month-4',
    monthNumber: 4,
    monthName: 'April',
    title: 'Spring Wedding Elasticity',
    subtitle: 'To sell larger quantities of luxury cakes, you must discount the unit price.',
    marketEvent: {
      title: 'Market Elasticity: Downward Demand',
      category: 'Price Elasticity',
      description:
        'Demand now follows p(x) = 170 - 0.5x (selling more cakes lowers the clearing price), yielding R(x) = -0.5x² + 170x. Upgraded prep yields C(x) = 0.5x² + 50x + 700.',
      mathImpact: 'p(x) = 170 - 0.5x  ⇒  R(x) = -0.5x² + 170x',
    },
    params: {
      p0: 170,
      d: 0.5,
      a: 0.5,
      b: 50,
      c: 700,
    },
    maxChartX: 125,
    initialX: 25,
    quizItems: [
      {
        id: 'm4-q1',
        label: '(170 - 0.5x) · x luxury sales',
        detail: 'Price drops by $0.50 per extra cake, bending Revenue into a curve.',
        correctRole: 'REVENUE',
      },
      {
        id: 'm4-q2',
        label: '0.5x² + 50x tiered assembly',
        detail: 'Each extra wedding cake adds $50 base plus 0.5x² complexity.',
        correctRole: 'VARIABLE_COST',
      },
      {
        id: 'm4-q3',
        label: '$700 tasting room lease',
        detail: 'Fixed showroom overhead regardless of final wedding bookings.',
        correctRole: 'FIXED_COST',
      },
    ],
    reasoningTakeaway:
      'With price elasticity, both Revenue bends downward and Cost bends upward—combining into P(x) = -x² + 120x - 700 with peak profit $2,900 at x = 60.',
  },
  {
    id: 'month-5',
    monthNumber: 5,
    monthName: 'May',
    title: 'Convection Oven Upgrade',
    subtitle: 'Leasing a commercial oven slashes labor per cake while raising fixed rent.',
    marketEvent: {
      title: 'Equipment Upgrade: High Fixed, Low Variable',
      category: 'Operating Leverage',
      description:
        'Monthly fixed lease rises to $850, but batch efficiency cuts base labor to $20/cake with C(x) = 0.5x² + 20x + 850. Demand is p(x) = 150 - 0.5x.',
      mathImpact: 'Fixed overhead $850  ·  Labor drops $50 → $20/cake',
    },
    params: {
      p0: 150,
      d: 0.5,
      a: 0.5,
      b: 20,
      c: 850,
    },
    maxChartX: 135,
    initialX: 30,
    quizItems: [
      {
        id: 'm5-q1',
        label: '-0.5x² + 150x seasonal demand',
        detail: 'Revenue curve driven by spring storefront demand elasticity.',
        correctRole: 'REVENUE',
      },
      {
        id: 'm5-q2',
        label: '0.5x² + 20x automated baking',
        detail: 'Lower per-cake labor lets you profitably scale batch size higher.',
        correctRole: 'VARIABLE_COST',
      },
      {
        id: 'm5-q3',
        label: '$850 oven lease + rent',
        detail: 'Notice that fixed costs disappear from P\'(x)—only shifting profit vertically!',
        correctRole: 'FIXED_COST',
      },
    ],
    reasoningTakeaway:
      'Crucial calculus insight: fixed overhead (-850) drops out when taking P\'(x), so it never shifts the optimal batch x* = 65 ($3,375 profit)—it only shifts vertical profit.',
  },
  {
    id: 'month-6',
    monthNumber: 6,
    monthName: 'June',
    title: 'City Patisserie Championship',
    subtitle: 'Rival bakeries tighten demand elasticity in the season finale.',
    marketEvent: {
      title: 'Championship Competition',
      category: 'High-Curvature Finale',
      description:
        'Steep rival competition forces p(x) = 184 - x (R(x) = -x² + 184x), while championship plating pushes cost to C(x) = x² + 40x + 900.',
      mathImpact: 'R(x) = -x² + 184x  ·  C(x) = x² + 40x + 900',
    },
    params: {
      p0: 184,
      d: 1,
      a: 1,
      b: 40,
      c: 900,
    },
    maxChartX: 80,
    initialX: 55,
    quizItems: [
      {
        id: 'm6-q1',
        label: '-x² + 184x boutique demand',
        detail: 'Steep -$1 price drop per additional cake creates strong curvature.',
        correctRole: 'REVENUE',
      },
      {
        id: 'm6-q2',
        label: 'x² + 40x competition plating',
        detail: 'Artisan finishing doubles variable cost curvature when combined with R(x).',
        correctRole: 'VARIABLE_COST',
      },
      {
        id: 'm6-q3',
        label: '$900 festival booth & rent',
        detail: 'High entry overhead requires hitting close to the true peak to maximize net return.',
        correctRole: 'FIXED_COST',
      },
    ],
    reasoningTakeaway:
      'Combining -x² from revenue and -x² from cost creates P(x) = -2x² + 144x - 900. Its steeper concavity P\'\'(x) = -4 means straying from x* = 36 ($1,692) costs twice as fast!',
  },
];
