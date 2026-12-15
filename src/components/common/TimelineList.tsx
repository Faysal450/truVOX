import React from 'react';
import { useApp } from '../../context/AppContext';
import { filterEventsForViewer, formatDateTime } from '../../services/featureService';
import { getUserById } from '../../services/storage';
import type { RoleName, TimelineEvent } from '../../types/truvox';

interface TimelineListProps {
  events: TimelineEvent[];
  viewerRole: RoleName | 'PUBLIC' | 'CITIZEN';
  showVisibilityBadge?: boolean;
}

export const TimelineList: React.FC<TimelineListProps> = ({
  events,
  viewerRole,
  showVisibilityBadge = false
}) => {
  const { state } = useApp();
  const visible = filterEventsForViewer(events, viewerRole);

  if (visible.length === 0) {
    return (
      <ol className="tv-timeline">
        <li className="tv-notice">No timeline events recorded yet.</li>
      </ol>
    );
  }

  return (
    <ol className="tv-timeline">
      {visible.map((ev) => {
        const isInternal = ev.visibility === 'INTERNAL_ONLY';
        const actor = getUserById(state, ev.actorId);
        return (
          <li key={ev.id} className="tv-timeline-item">
            <span className="tv-timeline-dot" aria-hidden="true" />
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
              <strong style={{ color: 'var(--ink-navy)', fontSize: '0.93rem' }}>{ev.title}</strong>
              {showVisibilityBadge && (
                <span className={`tv-visibility-tag ${isInternal ? 'internal' : 'public'}`}>
                  {isInternal ? 'INTERNAL ONLY' : 'CITIZEN VISIBLE'}
                </span>
              )}
            </div>
            <p style={{ margin: '0 0 0.35rem 0', fontSize: '0.88rem', color: 'var(--body-text)' }}>
              {ev.description}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', fontSize: '0.77rem', color: 'var(--secondary-text)' }}>
              <span className="mono">{formatDateTime(ev.occurredAt)}</span>
              {actor && (
                <span>
                  Recorded by: <strong>{actor.fullName}</strong>
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
};
