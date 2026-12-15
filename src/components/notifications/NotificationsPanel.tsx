import React from 'react';
import { useApp } from '../../context/AppContext';
import { formatDateTime } from '../../services/featureService';
import { updateState } from '../../services/storage';
import { ReferencePill } from '../common/StatusBadges';

export const NotificationsPanel: React.FC = () => {
  const { user, state, refreshState } = useApp();
  if (!user) return null;

  const items = state.notifications
    .filter((n) => n.recipientId === user.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const unreadCount = items.filter((n) => !n.isRead).length;

  const markRead = (nid: string) => {
    updateState((s) => {
      const item = s.notifications.find((n) => n.id === nid && n.recipientId === user.id);
      if (item) {
        item.isRead = true;
        item.readAt = new Date().toISOString();
      }
    });
    refreshState();
  };

  const markAllRead = () => {
    updateState((s) => {
      const now = new Date().toISOString();
      s.notifications.forEach((n) => {
        if (n.recipientId === user.id && !n.isRead) {
          n.isRead = true;
          n.readAt = now;
        }
      });
    });
    refreshState();
  };

  return (
    <div style={{ maxWidth: 880, width: '100%' }}>
      <div className="tv-page-header">
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>
          Notifications (<span>{unreadCount}</span> unread)
        </h1>
        {unreadCount > 0 && (
          <button type="button" className="tv-btn tv-btn-secondary tv-btn-sm" onClick={markAllRead}>
            Mark all as read
          </button>
        )}
      </div>

      <div className="tv-sheet">
        {items.length === 0 ? (
          <div className="tv-empty-state">
            <h4 style={{ color: 'var(--ink-navy)' }}>No notifications yet.</h4>
            <p style={{ margin: 0, fontSize: '0.9rem' }}>
              Updates on complaints, evidence verifications, visits, and SLA alerts will appear here.
            </p>
          </div>
        ) : (
          items.map((n, idx) => (
            <div
              key={n.id}
              style={{
                padding: '0.95rem 1.15rem',
                borderBottom: idx < items.length - 1 ? 'var(--border-hairline)' : 'none',
                background: n.isRead ? 'var(--white)' : '#F2F7F7',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '0.85rem',
                flexWrap: 'wrap'
              }}
            >
              <div style={{ flex: 1, minWidth: 240 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                  <strong style={{ color: 'var(--ink-navy)', fontSize: '0.92rem' }}>{n.title}</strong>
                  {n.relatedReference && <ReferencePill reference={n.relatedReference} />}
                </div>
                <p style={{ margin: '0.25rem 0', fontSize: '0.87rem', color: 'var(--body-text)' }}>
                  {n.message}
                </p>
                <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--secondary-text)' }}>
                  {formatDateTime(n.createdAt)}
                </span>
              </div>
              {!n.isRead ? (
                <button
                  type="button"
                  className="tv-btn tv-btn-secondary tv-btn-sm"
                  onClick={() => markRead(n.id)}
                >
                  Mark read
                </button>
              ) : (
                <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--secondary-text)' }}>
                  Read
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
