/**
 * Lightweight on-device "AI" coach — swap for OpenAI / Claude API when keys are configured.
 * Parses natural goals into a structured roadmap without network calls.
 */

export type RoadmapPhase = {
  title: string;
  durationWeeks: number;
  bullets: string[];
};

export type Roadmap = {
  summary: string;
  phases: RoadmapPhase[];
  weeklyMilestones: string[];
  dailyHabits: string[];
  estimatedWeeks: number;
};

const KEYWORDS: Record<string, string[]> = {
  ml: ['tensorflow', 'pytorch', 'numpy', 'pandas', 'scikit', 'model', 'neural', 'deep learning'],
  money: ['save', '$', 'dollar', 'fund', 'invest', 'budget'],
  fitness: ['kg', 'lb', 'weight', 'run', 'gym', 'muscle', 'cardio', 'fit'],
  startup: ['startup', 'mvp', 'pitch', 'users', 'revenue'],
  read: ['read', 'book', 'pages'],
};

function detectLane(text: string): keyof typeof KEYWORDS | 'general' {
  const lower = text.toLowerCase();
  for (const lane of Object.keys(KEYWORDS) as (keyof typeof KEYWORDS)[]) {
    if (KEYWORDS[lane].some((k) => lower.includes(k))) return lane;
  }
  return 'general';
}

function weeksFromText(text: string): number {
  const y = text.match(/(\d+)\s*year/);
  if (y) return Math.min(104, Math.max(4, parseInt(y[1], 10) * 48));
  const m = text.match(/(\d+)\s*month/);
  if (m) return Math.min(52, Math.max(2, parseInt(m[1], 10) * 4));
  const w = text.match(/(\d+)\s*week/);
  if (w) return Math.min(52, Math.max(1, parseInt(w[1], 10)));
  return 12;
}

export function generateRoadmap(goal: string): Roadmap {
  const lane = detectLane(goal);
  const estimatedWeeks = weeksFromText(goal);

  const phases: RoadmapPhase[] = [];
  if (lane === 'ml') {
    phases.push(
      {
        title: 'Foundations',
        durationWeeks: Math.max(2, Math.round(estimatedWeeks * 0.25)),
        bullets: ['Python data structures refresh', 'Linear algebra intuition (2h/week)', 'NumPy & Pandas fluency'],
      },
      {
        title: 'Core ML',
        durationWeeks: Math.max(3, Math.round(estimatedWeeks * 0.35)),
        bullets: ['Supervised learning + evaluation', 'Feature engineering patterns', 'Classic models → ensembles'],
      },
      {
        title: 'Deep learning & shipping',
        durationWeeks: Math.max(3, Math.round(estimatedWeeks * 0.4)),
        bullets: ['Neural nets with a modern framework', 'One portfolio project end-to-end', 'Deployment story'],
      }
    );
  } else if (lane === 'money') {
    phases.push(
      {
        title: 'Stabilize cashflow',
        durationWeeks: 3,
        bullets: ['Expense map', 'Automate savings first %', 'High-yield home for runway'],
      },
      {
        title: 'Accelerate',
        durationWeeks: Math.max(4, estimatedWeeks - 3),
        bullets: ['Weekly net-worth check-in', 'Trim recurring leaks', 'Celebrate milestones'],
      }
    );
  } else if (lane === 'fitness') {
    phases.push(
      {
        title: 'Baseline',
        durationWeeks: 4,
        bullets: ['Consistent sleep', 'Steps + hydration', '2–3 strength sessions / week'],
      },
      {
        title: 'Progression',
        durationWeeks: Math.max(4, estimatedWeeks - 4),
        bullets: ['Progressive overload', 'Deload weeks', 'Delightful metrics'],
      }
    );
  } else {
    phases.push(
      {
        title: 'Clarify outcomes',
        durationWeeks: 2,
        bullets: ['Define measurable north star', 'List risks & assumptions', 'Pick one flagship metric'],
      },
      {
        title: 'Execution cadence',
        durationWeeks: Math.max(4, estimatedWeeks - 2),
        bullets: ['Weekly review', 'Ship in slices', 'Protect deep-work blocks'],
      }
    );
  }

  const weeklyMilestones = phases.flatMap((p, i) => [
    `Week ${i * 3 + 1}: ${p.title} — ${p.bullets[0]}`,
    `Week ${i * 3 + 2}: ${p.title} — ${p.bullets[1] ?? 'Practice block'}`,
  ]);

  const dailyHabits = [
    '25m focus on the next smallest step',
    'Log one win + one friction',
    'Preview tomorrow in 60 seconds',
  ];

  return {
    summary: `Orbit Coach mapped “${goal.trim()}” into a ${estimatedWeeks}-week arc with ${phases.length} phases.`,
    phases,
    weeklyMilestones: weeklyMilestones.slice(0, 8),
    dailyHabits,
    estimatedWeeks,
  };
}

export function overloadHeuristic(openTasks: number, dueToday: number): string | null {
  if (openTasks > 25 && dueToday > 6) {
    return 'Heavy load detected — snooze non-critical items or split into smaller orbits.';
  }
  if (dueToday > 8) {
    return 'Many items due today — pick three wins and reschedule the rest.';
  }
  return null;
}
