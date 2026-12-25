// ---------------------------------------------------------------------------
// Momentum showcase file. Copied from the private Momentum codebase so readers
// can see real implementation style. Original path: frontend/interviewer/src/components/persona.js
// Supporting code only: interview orchestration, prompts, repository analysis,
// challenge generation and evaluation live in the private repository.
// ---------------------------------------------------------------------------
// Stable per-interviewer accent colours so each panel member keeps the same
// identity across the spotlight, gallery tiles and transcript.
const PALETTE = [
  { a: '#3b82f6', b: '#6366f1', glow: 'rgba(59, 130, 246, 0.22)' },
  { a: '#8b5cf6', b: '#d946ef', glow: 'rgba(139, 92, 246, 0.22)' },
  { a: '#14b8a6', b: '#3b82f6', glow: 'rgba(20, 184, 166, 0.2)' },
  { a: '#f59e0b', b: '#ef4444', glow: 'rgba(245, 158, 11, 0.18)' },
  { a: '#ec4899', b: '#8b5cf6', glow: 'rgba(236, 72, 153, 0.18)' },
];

export function personaColors(name = '') {
  let hash = 0;
  for (const ch of String(name)) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTE[hash % PALETTE.length];
}

export function personaStyle(name) {
  const c = personaColors(name);
  return { '--orb-a': c.a, '--orb-b': c.b };
}

export function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'AI';
  return (parts[0][0] + (parts[1]?.[0] || '')).toUpperCase();
}
