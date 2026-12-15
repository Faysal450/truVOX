import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  computeFileSha256,
  type EvidenceVerifyResult,
  formatBytes,
  formatDate,
  formatDateTime,
  verifyEvidenceHashAgainstFile
} from '../../services/featureService';
import { getUserById } from '../../services/storage';
import type { EvidenceRecord } from '../../types/truvox';
import { EvidenceIntegrityBadge, ReferencePill } from '../common/StatusBadges';
import { Modal } from '../modals/Modal';

interface EvidenceTableProps {
  items: EvidenceRecord[];
  canVerify?: boolean;
}

export const EvidenceTable: React.FC<EvidenceTableProps> = ({ items, canVerify = true }) => {
  const { user, state, refreshState, showToast } = useApp();
  const [resultBanner, setResultBanner] = useState<EvidenceVerifyResult | null>(null);
  const [historyEvidence, setHistoryEvidence] = useState<EvidenceRecord | null>(null);

  const handleCompareFile = async (evId: string, file: File) => {
    if (!user) return;
    try {
      const computed = await computeFileSha256(file);
      const res = verifyEvidenceHashAgainstFile({
        user,
        evidenceId: evId,
        computedHash: computed,
        comparedFilename: file.name
      });
      setResultBanner(res);
      showToast(
        `Integrity Verification: ${res.result}`,
        res.result === 'MATCH'
          ? 'Selected file SHA-256 matches recorded upload hash.'
          : 'Selected file bytes differ from stored hash!',
        res.result === 'MATCH' ? 'success' : 'error'
      );
      refreshState();
    } catch (err) {
      showToast('Verification Failed', err instanceof Error ? err.message : 'Web Crypto error', 'error');
    }
  };

  const handleCopyHash = async (hash: string) => {
    try {
      await navigator.clipboard.writeText(hash);
      showToast('Copied', 'SHA-256 digest copied to clipboard.', 'success');
    } catch {
      showToast('SHA-256', hash, 'info');
    }
  };

  return (
    <>
      {resultBanner && (
        <div
          className={`tv-notice ${resultBanner.result === 'MATCH' ? 'tv-notice-success' : 'tv-notice-danger'}`}
          style={{ marginBottom: '0.75rem' }}
        >
          <div style={{ fontWeight: 700, marginBottom: 4 }}>
            Latest Verification Result ({resultBanner.evidenceReferenceId}): {resultBanner.result}
          </div>
          <div className="mono" style={{ fontSize: '0.77rem', wordBreak: 'break-all' }}>
            <div>Selected File: {resultBanner.comparedFilename}</div>
            <div>Recorded Hash: {resultBanner.recordedHash}</div>
            <div>Computed Hash: {resultBanner.computedHash}</div>
            <div>Verified At: {formatDateTime(resultBanner.verifiedAt)}</div>
          </div>
        </div>
      )}

      <div className="tv-table-wrap">
        <table className="tv-table">
          <thead>
            <tr>
              <th>Evidence ID &amp; File</th>
              <th>Type / Size</th>
              <th>SHA-256 Fingerprint</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', color: 'var(--secondary-text)' }}>
                  No digital evidence files attached yet.
                </td>
              </tr>
            ) : (
              items.map((ev) => {
                const uploader = getUserById(state, ev.uploaderId);
                return (
                  <tr key={ev.id}>
                    <td>
                      <div style={{ marginBottom: 4 }}>
                        <ReferencePill reference={ev.evidenceReferenceId} />
                      </div>
                      <div style={{ fontWeight: 600, color: 'var(--ink-navy)' }}>{ev.originalFilename}</div>
                      {ev.description && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--secondary-text)' }}>{ev.description}</div>
                      )}
                      <div style={{ fontSize: '0.75rem', color: 'var(--secondary-text)', marginTop: 2 }}>
                        Recorded {formatDate(ev.createdAt)}
                        {uploader ? ` by ${uploader.fullName}` : ''}
                      </div>
                    </td>
                    <td>
                      <div className="mono">{(ev.fileExtension || '').toUpperCase()}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--secondary-text)' }}>
                        {formatBytes(ev.fileSizeBytes)}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--secondary-text)' }}>{ev.mimeType}</div>
                    </td>
                    <td style={{ maxWidth: 260 }}>
                      <div className="tv-hash-box">{ev.sha256Hash}</div>
                      <button
                        type="button"
                        className="tv-btn tv-btn-ghost tv-btn-sm"
                        style={{ padding: '0.2rem 0.4rem', marginTop: 3 }}
                        onClick={() => handleCopyHash(ev.sha256Hash)}
                      >
                        Copy SHA-256
                      </button>
                    </td>
                    <td>
                      <EvidenceIntegrityBadge status={ev.status} lastResult={ev.lastVerificationResult} />
                      {ev.lastVerifiedAt && (
                        <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--secondary-text)', marginTop: 4 }}>
                          {formatDateTime(ev.lastVerifiedAt)}
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        {canVerify && (
                          <label className="tv-btn tv-btn-secondary tv-btn-sm" style={{ cursor: 'pointer' }}>
                            Compare Local File
                            <input
                              type="file"
                              style={{ display: 'none' }}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                e.target.value = '';
                                if (file) handleCompareFile(ev.id, file);
                              }}
                            />
                          </label>
                        )}
                        <button
                          type="button"
                          className="tv-btn tv-btn-ghost tv-btn-sm"
                          onClick={() => setHistoryEvidence(ev)}
                        >
                          History ({(ev.verificationLogs || []).length})
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={Boolean(historyEvidence)}
        title={`Verification History (${historyEvidence?.evidenceReferenceId || ''})`}
        onClose={() => setHistoryEvidence(null)}
        ariaLabel="Verification History"
      >
        {historyEvidence && (historyEvidence.verificationLogs || []).length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {historyEvidence.verificationLogs.map((log) => {
              const actor = getUserById(state, log.verifiedById);
              return (
                <div
                  key={log.id}
                  style={{
                    border: 'var(--border-hairline)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.65rem',
                    fontSize: '0.82rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <strong style={{ color: log.result === 'MATCH' ? 'var(--success)' : 'var(--danger)' }}>
                      {log.result}
                    </strong>
                    <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--secondary-text)' }}>
                      {formatDateTime(log.verifiedAt)}
                    </span>
                  </div>
                  <div>Actor: {actor?.fullName || 'Authorized User'}</div>
                  {log.comparedFilename && <div>File Compared: {log.comparedFilename}</div>}
                  <div className="mono" style={{ fontSize: '0.72rem', wordBreak: 'break-all', marginTop: 3 }}>
                    Computed: {log.computedHash}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p style={{ margin: 0, color: 'var(--secondary-text)' }}>
            No verification checks have been run on this record yet.
          </p>
        )}
      </Modal>
    </>
  );
};
