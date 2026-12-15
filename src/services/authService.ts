/* ==========================================================================
   truVOX — Authentication, Session & Role-Based Access Control
   ========================================================================== */

import type {
  CaseRecord,
  ComplaintRecord,
  RoleName,
  SessionUser,
  TruvoxState,
  UserAccount
} from '../types/truvox';
import { appendAudit, generateId, getState, updateState } from './storage';

const SESSION_KEY = 'truvox_session_v1';

const EMAIL_ALIASES: Record<string, string> = {
  'citizen@truvox.local': 'citizen@truvox.demo',
  'officer@truvox.local': 'officer@truvox.demo',
  'oc@truvox.local': 'oc@truvox.demo',
  'senior@truvox.local': 'sp@truvox.demo',
  'dcgulshan@truvox.demo': 'sp@truvox.demo',
  'admin@truvox.local': 'admin@truvox.demo'
};

export function getHomeRouteForRole(role: RoleName): string {
  switch (role) {
    case 'POLICE_OFFICER':
      return '/police/dashboard';
    case 'OC':
      return '/oc/dashboard';
    case 'SENIOR_AUTHORITY':
      return '/senior-authority/dashboard';
    case 'SYSTEM_ADMIN':
      return '/admin/dashboard';
    case 'CITIZEN':
    default:
      return '/citizen/dashboard';
  }
}

export function getSessionUser(): SessionUser | null {
  let session: { userId?: string } | null = null;
  try {
    session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
  } catch {
    session = null;
  }
  if (!session || !session.userId) return null;

  const state = getState();
  const user = state.users.find((u) => u.id === session?.userId);
  if (!user || !user.isActive) {
    clearSession();
    return null;
  }

  const station = user.stationId ? state.stations.find((s) => s.id === user.stationId) || null : null;
  const permissionSet = new Set<string>();
  for (const rName of user.roles) {
    const roleDef = state.roles.find((r) => r.name === rName);
    if (roleDef) {
      roleDef.permissionKeys.forEach((k) => permissionSet.add(k));
    }
  }

  return {
    ...user,
    station,
    permissions: Array.from(permissionSet)
  };
}

export function setSessionUser(userId: string): void {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ userId, signedInAt: new Date().toISOString() }));
  } catch {
    // Ignore storage errors
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
}

export function loginWithCredentials(email: string, password: string): SessionUser {
  const cleaned = (email || '').trim().toLowerCase();
  const normalized = EMAIL_ALIASES[cleaned] || cleaned;
  const state = getState();
  const user = state.users.find((u) => u.email.toLowerCase() === normalized);

  if (!user || user.password !== password) {
    throw new Error('Invalid email or password.');
  }
  if (!user.isActive) {
    throw new Error('This account has been deactivated by an administrator.');
  }

  setSessionUser(user.id);
  updateState((s) => {
    appendAudit(s, {
      actor: user,
      action: 'USER_LOGIN_DEMO',
      entityType: 'User',
      entityId: user.id,
      entityReference: user.email
    });
  });

  const sessionUser = getSessionUser();
  if (!sessionUser) throw new Error('Failed to start session.');
  return sessionUser;
}

export function registerCitizenAccount({
  fullName,
  email,
  mobile,
  address,
  password
}: {
  fullName: string;
  email: string;
  mobile: string;
  address?: string;
  password: string;
}): SessionUser {
  const cleanEmail = (email || '').trim().toLowerCase();
  const state = getState();
  if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    throw new Error('An account with this email already exists.');
  }
  if (state.users.some((u) => u.mobile === mobile.trim())) {
    throw new Error('An account with this mobile number already exists.');
  }

  const created = updateState((s) => {
    const newUser: UserAccount = {
      id: generateId('usr'),
      fullName: fullName.trim(),
      email: cleanEmail,
      mobile: mobile.trim(),
      password,
      address: (address || '').trim() || null,
      badgeNumber: null,
      designation: 'Citizen Complainant',
      stationId: null,
      profileType: 'FICTIONAL_DEMO',
      roles: ['CITIZEN'],
      primaryRole: 'CITIZEN',
      isActive: true,
      createdAt: new Date().toISOString()
    };
    s.users.push(newUser);
    appendAudit(s, {
      actor: newUser,
      action: 'CITIZEN_REGISTERED',
      entityType: 'User',
      entityId: newUser.id,
      entityReference: newUser.email
    });
    return newUser;
  });

  setSessionUser(created.id);
  const sessionUser = getSessionUser();
  if (!sessionUser) throw new Error('Registration failed.');
  return sessionUser;
}

export function logoutSession(): void {
  const user = getSessionUser();
  if (user) {
    updateState((s) => {
      appendAudit(s, {
        actor: user,
        action: 'USER_LOGOUT_DEMO',
        entityType: 'User',
        entityId: user.id,
        entityReference: user.email
      });
    });
  }
  clearSession();
}

export function hasRole(user: Pick<UserAccount, 'roles'> | null | undefined, ...roles: RoleName[]): boolean {
  if (!user || !Array.isArray(user.roles)) return false;
  return user.roles.some((r) => roles.includes(r));
}

export function hasPermission(user: Pick<SessionUser, 'permissions'> | null | undefined, perm: string): boolean {
  if (!user || !Array.isArray(user.permissions)) return false;
  return user.permissions.includes(perm);
}

// Record-level permission: who can view a given complaint
export function canAccessComplaint(
  user: SessionUser | null | undefined,
  complaint: ComplaintRecord | null | undefined,
  state: TruvoxState
): boolean {
  if (!user || !complaint) return false;
  if (hasRole(user, 'SYSTEM_ADMIN') && !hasRole(user, 'SENIOR_AUTHORITY', 'OC', 'POLICE_OFFICER', 'CITIZEN')) {
    return false;
  }
  if (hasRole(user, 'SENIOR_AUTHORITY')) return true;
  if (hasRole(user, 'CITIZEN') && complaint.citizenId === user.id) return true;
  if (hasRole(user, 'OC')) {
    if (!user.stationId || !complaint.stationId) return true;
    return complaint.stationId === user.stationId;
  }
  if (hasRole(user, 'POLICE_OFFICER')) {
    if (complaint.assignedOfficerId === user.id) return true;
    const linkedCase = complaint.caseId ? state.cases.find((c) => c.id === complaint.caseId) : null;
    if (linkedCase && (linkedCase.assignedOfficerId === user.id || linkedCase.supervisingOfficerId === user.id)) {
      return true;
    }
    if (!complaint.assignedOfficerId) {
      if (!complaint.stationId || !user.stationId || complaint.stationId === user.stationId) return true;
    }
    return false;
  }
  return false;
}

// Record-level permission: who can view a given case
export function canAccessCase(
  user: SessionUser | null | undefined,
  caseRecord: CaseRecord | null | undefined,
  state: TruvoxState
): boolean {
  if (!user || !caseRecord) return false;
  if (hasRole(user, 'SYSTEM_ADMIN') && !hasRole(user, 'SENIOR_AUTHORITY', 'OC', 'POLICE_OFFICER', 'CITIZEN')) {
    return false;
  }
  if (hasRole(user, 'SENIOR_AUTHORITY')) return true;
  if (hasRole(user, 'OC')) {
    if (!user.stationId) return true;
    return caseRecord.stationId === user.stationId;
  }
  if (hasRole(user, 'POLICE_OFFICER')) {
    if (caseRecord.assignedOfficerId === user.id) return true;
    if (caseRecord.supervisingOfficerId === user.id) return true;
    return false;
  }
  if (hasRole(user, 'CITIZEN')) {
    return state.complaints.some((c) => c.caseId === caseRecord.id && c.citizenId === user.id);
  }
  return false;
}

export function canReviewConfidential(user: SessionUser | null | undefined): boolean {
  if (!user) return false;
  if (hasRole(user, 'SYSTEM_ADMIN') && !hasRole(user, 'SENIOR_AUTHORITY')) {
    return false;
  }
  if (hasRole(user, 'SENIOR_AUTHORITY')) return true;
  return hasPermission(user, 'confidential:review');
}
