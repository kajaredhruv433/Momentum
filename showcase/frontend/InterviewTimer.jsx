// ---------------------------------------------------------------------------
// Momentum showcase file. Copied from the private Momentum codebase so readers
// can see real implementation style. Original path: frontend/interviewer/src/components/InterviewTimer.jsx
// Supporting code only: interview orchestration, prompts, repository analysis,
// challenge generation and evaluation live in the private repository.
// ---------------------------------------------------------------------------
import React from 'react';
import { Clock } from 'lucide-react';

const formatTime = (totalSeconds) => {
  const s = Math.max(0, Math.floor(totalSeconds || 0));
  const mins = String(Math.floor(s / 60)).padStart(2, '0');
  const secs = String(s % 60).padStart(2, '0');
  return `${mins}:${secs}`;
};

const stageVariant = (stage) => {
  const st = (stage || 'NORMAL').toUpperCase();
  if (st.includes('EXTENDED')) return 'extended';
  if (st.includes('FINAL') || st.includes('CONCLUD')) return 'final';
  return 'normal';
};

export default function InterviewTimer({ elapsedSeconds, stage, timerStarted }) {
  return (
    <div className="timer">
      <span className={`stage-pill stage-pill--${stageVariant(stage)}`}>
        {(stage || 'NORMAL').replace(/_/g, ' ')}
      </span>
      <span className={`timer__clock ${timerStarted ? '' : 'idle'}`} title={timerStarted ? 'Interview time elapsed' : 'Timer starts after the first question'}>
        <Clock size={14} color={timerStarted ? '#93b4ff' : '#6b7286'} />
        {formatTime(elapsedSeconds)}
      </span>
    </div>
  );
}
