import React, { useState } from 'react';
import { EvidenceTable } from '../../components/tables/EvidenceTable';
import { useApp } from '../../context/AppContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PoliceLayout } from '../../layouts/PoliceLayout';
import { listAuthorizedCases, listAuthorizedComplaints } from '../../services/featureService';

export const PoliceEvidence: React.FC = () => {
  const { user, state } = useApp();
  useDocumentTitle('Evidence Vault — truVOX');
  const [search, setSearch] = useState('');

  if (!user) return null;

  const authCaseIds = new Set(listAuthorizedCases(user).map((c) => c.id));
  const authCompIds = new Set(listAuthorizedComplaints(user).map((c) => c.id));
  let items = state.evidence.filter(
    (ev) => (ev.caseId && authCaseIds.has(ev.caseId)) || (ev.complaintId && authCompIds.has(ev.complaintId))
  );
  const q = search.trim().toLowerCase();
  if (q) {
    items = items.filter(
      (ev) =>
        ev.evidenceReferenceId.toLowerCase().includes(q) ||
        ev.originalFilename.toLowerCase().includes(q) ||
        ev.sha256Hash.toLowerCase().includes(q)
    );
  }

  return (
    <PoliceLayout>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '0.35rem' }}>
        Evidence Integrity Vault (Web Crypto SHA-256)
      </h1>
      <p style={{ color: 'var(--secondary-text)', fontSize: '0.88rem', marginBottom: '1rem' }}>
        Digital evidence metadata register with browser Web Crypto API SHA-256 comparison. Select a local file on any record to verify whether its bytes match the stored digest.
      </p>

      <div className="tv-sheet-padded" style={{ marginBottom: '1rem' }}>
        <input
          type="search"
          className="tv-input"
          placeholder="Search by evidence ID, filename, or SHA-256 hash..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <EvidenceTable items={items} canVerify />

      <div className="tv-notice" style={{ fontSize: '0.8rem', marginTop: '0.85rem' }}>
        <strong>Evidence Integrity Scope:</strong> Matching SHA-256 hashes indicate identical file bytes. A hash does not independently prove original authenticity, and a frontend-only application cannot provide immutable server-side evidence storage.
      </div>
    </PoliceLayout>
  );
};
