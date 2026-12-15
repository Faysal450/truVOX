/* ==========================================================================
   truVOX — LocalStorage State & Helpers
   ========================================================================== */

import { buildInitialDemoState } from '../data/seedData';
import type { PoliceStation, TruvoxState, UserAccount } from '../types/truvox';

const STORAGE_KEY = 'truvox_demo_state_v1';

export function getState(): TruvoxState {
  let state: TruvoxState | null = null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as TruvoxState;
      if (parsed && parsed.version >= 2 && Array.isArray(parsed.users) && Array.isArray(parsed.complaints)) {
        if (!Array.isArray(parsed.gdRecords)) parsed.gdRecords = [];
        state = parsed;
      }
    }
  } catch {
    state = null;
  }

  if (!state) {
    state = buildInitialDemoState();
    saveState(state);
  }
  return state;
}

export function saveState(state: TruvoxState): TruvoxState {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode errors
  }
  return state;
}

export function updateState<T>(mutator: (state: TruvoxState) => T): T {
  const state = getState();
  const result = mutator(state);
  saveState(state);
  return result;
}

export function resetDemoData(): TruvoxState {
  const fresh = buildInitialDemoState();
  saveState(fresh);
  return fresh;
}

export function generateId(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function nextFormattedReference(prefix: string, existingRefs: string[]): string {
  const year = new Date().getFullYear();
  const yearPrefix = `${prefix}-${year}-`;
  let maxNum = 0;
  for (const ref of existingRefs) {
    if (typeof ref === 'string' && ref.startsWith(yearPrefix)) {
      const tail = Number.parseInt(ref.slice(yearPrefix.length), 10);
      if (!Number.isNaN(tail) && tail > maxNum) {
        maxNum = tail;
      }
    }
  }
  return `${yearPrefix}${String(maxNum + 1).padStart(6, '0')}`;
}

export function appendAudit(
  state: TruvoxState,
  {
    actor,
    action,
    entityType,
    entityId,
    entityReference = null,
    metadata = null
  }: {
    actor: Pick<UserAccount, 'id' | 'primaryRole'> | null;
    action: string;
    entityType: string;
    entityId: string;
    entityReference?: string | null;
    metadata?: Record<string, unknown> | null;
  }
): void {
  state.auditLogs.unshift({
    id: generateId('aud'),
    actorId: actor?.id || null,
    actorRole: actor?.primaryRole || 'SYSTEM',
    action,
    entityType,
    entityId,
    entityReference,
    metadata,
    createdAt: new Date().toISOString()
  });
}

export function pushNotification(
  state: TruvoxState,
  {
    recipientId,
    title,
    message,
    category,
    relatedType = null,
    relatedId = null,
    relatedReference = null
  }: {
    recipientId: string;
    title: string;
    message: string;
    category: string;
    relatedType?: string | null;
    relatedId?: string | null;
    relatedReference?: string | null;
  }
): void {
  if (!recipientId) return;
  state.notifications.unshift({
    id: generateId('notif'),
    recipientId,
    title,
    message,
    category,
    relatedType,
    relatedId,
    relatedReference,
    isRead: false,
    readAt: null,
    createdAt: new Date().toISOString()
  });
}

export function getUserById(state: TruvoxState, id: string | null | undefined): UserAccount | null {
  if (!id) return null;
  return state.users.find((u) => u.id === id) || null;
}

export function getStationById(state: TruvoxState, id: string | null | undefined): PoliceStation | null {
  if (!id) return null;
  return state.stations.find((s) => s.id === id) || null;
}
