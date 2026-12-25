// ---------------------------------------------------------------------------
// Momentum showcase file. Copied from the private Momentum codebase so readers
// can see real implementation style. Original path: frontend/interviewer/src/components/PanelMembers.jsx
// Supporting code only: interview orchestration, prompts, repository analysis,
// challenge generation and evaluation live in the private repository.
// ---------------------------------------------------------------------------
import React from 'react';
import { personaColors, personaStyle, initials } from './persona';

// Video-call style tiles, one per AI panel member. The active speaker's tile
// lights up in that interviewer's accent colour.
export default function PanelMembers({ panel, currentSpeaker, isSpeaking }) {
  const members = panel ? Object.values(panel).filter(Boolean) : [];

  return members.map((member, idx) => {
    const isActive = member.name === currentSpeaker;
    const colors = personaColors(member.name);
    const talking = isActive && isSpeaking;

    return (
      <div
        key={member.name || idx}
        className={`tile ${isActive ? 'active' : ''}`}
        style={{
          '--tile-accent': `${colors.a}99`,
          '--tile-accent-solid': colors.a,
          '--tile-glow': isActive ? colors.glow : 'rgba(255,255,255,0.03)',
        }}
      >
        <div className={`orb orb--sm ${talking ? 'speaking' : ''}`} style={personaStyle(member.name)}>
          {initials(member.name)}
        </div>

        {isActive && (
          <div className="tile__corner">
            <span className="tile__badge" style={{ color: talking ? colors.a : undefined }}>
              {talking ? 'Speaking' : 'Asking'}
            </span>
          </div>
        )}

        <div className="tile__label">
          <div className="tile__name">
            <strong>{member.name}</strong>
            <span>{member.role}{member.seniority ? ` · ${member.seniority}` : ''}</span>
          </div>
          {talking && (
            <div className="mini-bars" aria-hidden="true">
              <i /><i /><i /><i />
            </div>
          )}
        </div>
      </div>
    );
  });
}
