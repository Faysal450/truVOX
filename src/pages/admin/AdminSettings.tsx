import React, { useEffect, useState } from 'react';
import { Modal } from '../../components/modals/Modal';
import { useApp } from '../../context/AppContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminLayout } from '../../layouts/AdminLayout';
import { formatDateTime } from '../../services/featureService';
import { appendAudit, updateState } from '../../services/storage';

export const AdminSettings: React.FC = () => {
  const { user, state, refreshState, resetAllData, showToast, t } = useApp();
  useDocumentTitle('System Settings — truVOX');

  const [draftValues, setDraftValues] = useState<Record<string, string>>({});
  const [resetModalOpen, setResetModalOpen] = useState(false);

  useEffect(() => {
    const initial: Record<string, string> = {};
    state.systemSettings.forEach((item) => {
      initial[item.key] = JSON.stringify(item.value);
    });
    setDraftValues(initial);
  }, [state.systemSettings]);

  if (!user) return null;

  const handleSaveSetting = (key: string) => {
    const raw = draftValues[key] ?? '';
    let parsed: unknown = raw;
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = raw;
    }
    updateState((s) => {
      const item = s.systemSettings.find((x) => x.key === key);
      if (item) {
        item.value = parsed;
        item.updatedAt = new Date().toISOString();
        appendAudit(s, {
          actor: user,
          action: 'SYSTEM_SETTING_UPDATED',
          entityType: 'SystemSetting',
          entityId: item.id,
          entityReference: key
        });
      }
    });
    showToast('Setting Saved', `Updated ${key}`, 'success');
    refreshState();
  };

  const handleReset = () => {
    resetAllData();
    setResetModalOpen(false);
    showToast('Sample Data Reset', 'Initial sample state restored.', 'success');
  };

  return (
    <AdminLayout>
      <div className="tv-page-header">
        <div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.2rem' }}>System Settings</h1>
          <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.9rem' }}>
            Modify JSON configuration parameters persisted in browser localStorage or reset to defaults.
          </p>
        </div>
        <button
          type="button"
          className="tv-btn tv-btn-danger tv-btn-sm"
          onClick={() => setResetModalOpen(true)}
        >
          {t('resetDemoData')}
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
        {state.systemSettings.map((item) => (
          <div key={item.id} className="tv-sheet-padded">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <strong className="mono">{item.key}</strong>
              <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--secondary-text)' }}>
                Updated: {formatDateTime(item.updatedAt)}
              </span>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--secondary-text)', marginBottom: '0.6rem' }}>
              {item.description}
            </p>
            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
              <input
                type="text"
                className="tv-input mono"
                value={draftValues[item.key] ?? JSON.stringify(item.value)}
                onChange={(e) => setDraftValues((prev) => ({ ...prev, [item.key]: e.target.value }))}
              />
              <button
                type="button"
                className="tv-btn tv-btn-primary tv-btn-sm"
                onClick={() => handleSaveSetting(item.key)}
              >
                Save
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={resetModalOpen} title="Restore Default Sample Data?" onClose={() => setResetModalOpen(false)}>
        <p style={{ fontSize: '0.9rem', color: 'var(--secondary-text)' }}>
          This resets all records, settings, notifications, and audit logs stored in this browser back to their initial state.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
          <button type="button" className="tv-btn tv-btn-secondary" onClick={() => setResetModalOpen(false)}>
            Cancel
          </button>
          <button type="button" className="tv-btn tv-btn-danger" onClick={handleReset}>
            Reset Sample Data
          </button>
        </div>
      </Modal>
    </AdminLayout>
  );
};
