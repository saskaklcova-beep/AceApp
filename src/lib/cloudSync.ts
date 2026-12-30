import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
} from 'firebase/firestore';
import type {LanguageCode} from '../i18n';
import {
  FOLDER_COLOR_KEYS,
  OUTCOME_OPTIONS,
  type ActiveWorkStatus,
  type Application,
  type ApplicationLifecycle,
  type ChecklistItem,
  type Folder,
  type FolderColorKey,
  type OutcomeStatus,
} from '../types';
import {auth, db} from './googleAuth';
import type {AppSettings, ThemeMode} from './settings';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Validation constants mirroring firebase-blueprint.json and firestore.rules
const ID_REGEX = /^[a-zA-Z0-9_\-]+$/;
const DATE_REGEX = /^([0-9]{4}-[0-9]{2}-[0-9]{2})?$/;
const VALID_LANGUAGES: readonly LanguageCode[] = [
  'en',
  'es',
  'fr',
  'de',
  'sk',
  'ja',
  'sr',
];

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 128);
  return cleaned.length > 0 && ID_REGEX.test(cleaned) ? cleaned : 'item';
}

function clampString(value: string | undefined, max: number): string {
  return (value ?? '').slice(0, max);
}

function sanitizeDateString(value: string | undefined): string {
  const trimmed = (value ?? '').trim().slice(0, 20);
  return DATE_REGEX.test(trimmed) ? trimmed : '';
}

function sanitizeFolderColor(color: FolderColorKey): FolderColorKey {
  return FOLDER_COLOR_KEYS.includes(color) ? color : 'bordeaux';
}

function sanitizeOutcome(outcome: OutcomeStatus | undefined): OutcomeStatus {
  return outcome && OUTCOME_OPTIONS.includes(outcome)
    ? outcome
    : 'Submitted / Awaiting Reply';
}

function sanitizeChecklist(items: ChecklistItem[]): ChecklistItem[] {
  return items.slice(0, 100).map((item) => ({
    id: sanitizeId(item.id),
    text: clampString(item.text, 500),
    completed: Boolean(item.completed),
  }));
}

function sanitizeDocIds(ids: string[]): string[] {
  return ids
    .slice(0, 50)
    .map((id) => sanitizeId(id))
    .filter((id) => id.length >= 1 && id.length <= 128);
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string' && value.length > 0) {
    return value;
  }
  return new Date().toISOString();
}

function buildFolderCreatePayload(uid: string, folder: Folder) {
  const payload: Record<string, unknown> = {
    ownerId: uid,
    name: clampString(folder.name.trim(), 60) || 'Folder',
    color: sanitizeFolderColor(folder.color),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (typeof folder.isDefault === 'boolean') {
    payload.isDefault = folder.isDefault;
  }
  return payload;
}

function buildApplicationCreatePayload(uid: string, app: Application) {
  const folderId =
    app.folderId && ID_REGEX.test(app.folderId) && app.folderId.length <= 128
      ? app.folderId
      : null;

  const payload: Record<string, unknown> = {
    ownerId: uid,
    organization: clampString(app.organization.trim(), 160) || 'Untitled',
    role: clampString(app.role.trim(), 160) || 'Application',
    folderId,
    url: clampString(app.url.trim(), 1000),
    deadline: sanitizeDateString(app.deadline),
    notes: clampString(app.notes, 4000),
    checklist: sanitizeChecklist(app.checklist),
    lifecycle: (app.lifecycle === 'submitted'
      ? 'submitted'
      : 'active') as ApplicationLifecycle,
    workStatus: (app.workStatus === 'In Progress'
      ? 'In Progress'
      : 'Not Started') as ActiveWorkStatus,
    attachedDocIds: sanitizeDocIds(app.attachedDocIds),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (app.submittedAt !== undefined) {
    payload.submittedAt = sanitizeDateString(app.submittedAt);
  }
  if (app.outcome !== undefined) {
    payload.outcome = sanitizeOutcome(app.outcome);
  }
  if (app.followUpNotes !== undefined) {
    payload.followUpNotes = clampString(app.followUpNotes, 4000);
  }
  if (typeof app.isSample === 'boolean') {
    payload.isSample = app.isSample;
  }
  return payload;
}

function docToFolder(id: string, data: DocumentData): Folder {
  return {
    id,
    name: typeof data.name === 'string' ? data.name : 'Folder',
    color: sanitizeFolderColor(data.color as FolderColorKey),
    createdAt: timestampToIso(data.createdAt),
    ...(typeof data.isDefault === 'boolean' ? {isDefault: data.isDefault} : {}),
  };
}

function docToApplication(id: string, data: DocumentData): Application {
  const checklist: ChecklistItem[] = Array.isArray(data.checklist)
    ? data.checklist
        .filter(
          (item): item is ChecklistItem =>
            Boolean(item) &&
            typeof item === 'object' &&
            typeof item.id === 'string' &&
            typeof item.text === 'string' &&
            typeof item.completed === 'boolean'
        )
        .map((item) => ({
          id: item.id,
          text: item.text,
          completed: item.completed,
        }))
    : [];

  const attachedDocIds: string[] = Array.isArray(data.attachedDocIds)
    ? data.attachedDocIds.filter((v): v is string => typeof v === 'string')
    : [];

  return {
    id,
    organization: typeof data.organization === 'string' ? data.organization : '',
    role: typeof data.role === 'string' ? data.role : '',
    folderId: typeof data.folderId === 'string' ? data.folderId : null,
    url: typeof data.url === 'string' ? data.url : '',
    deadline: typeof data.deadline === 'string' ? data.deadline : '',
    notes: typeof data.notes === 'string' ? data.notes : '',
    checklist,
    lifecycle: data.lifecycle === 'submitted' ? 'submitted' : 'active',
    workStatus:
      data.workStatus === 'In Progress' ? 'In Progress' : 'Not Started',
    attachedDocIds,
    createdAt: timestampToIso(data.createdAt),
    ...(typeof data.submittedAt === 'string'
      ? {submittedAt: data.submittedAt}
      : {}),
    ...(typeof data.outcome === 'string'
      ? {outcome: sanitizeOutcome(data.outcome as OutcomeStatus)}
      : {}),
    ...(typeof data.followUpNotes === 'string'
      ? {followUpNotes: data.followUpNotes}
      : {}),
    ...(typeof data.isSample === 'boolean' ? {isSample: data.isSample} : {}),
  };
}

function foldersPath(uid: string): string {
  return `users/${uid}/folders`;
}

function applicationsPath(uid: string): string {
  return `users/${uid}/applications`;
}

function prefsDocPath(uid: string): string {
  return `users/${uid}/preferences/settings`;
}

/**
 * On the very first sign-in for a user whose cloud workspace is completely empty,
 * upload their current local folders, applications, and preferences once so no
 * existing work is lost when switching on cross-device sync.
 */
export async function seedCloudFromLocalIfEmpty(
  uid: string,
  localFolders: Folder[],
  localApplications: Application[],
  localSettings: AppSettings
): Promise<boolean> {
  const fPath = foldersPath(uid);
  const aPath = applicationsPath(uid);

  try {
    const [fSnap, aSnap] = await Promise.all([
      getDocs(
        query(collection(db, fPath), where('ownerId', '==', uid), limit(1))
      ),
      getDocs(
        query(collection(db, aPath), where('ownerId', '==', uid), limit(1))
      ),
    ]);

    if (!fSnap.empty || !aSnap.empty) {
      return false;
    }

    const batch = writeBatch(db);
    for (const folder of localFolders.slice(0, 50)) {
      const fId = sanitizeId(folder.id);
      batch.set(
        doc(db, fPath, fId),
        buildFolderCreatePayload(uid, {...folder, id: fId})
      );
    }
    for (const app of localApplications.slice(0, 200)) {
      const aId = sanitizeId(app.id);
      batch.set(
        doc(db, aPath, aId),
        buildApplicationCreatePayload(uid, {...app, id: aId})
      );
    }
    batch.set(doc(db, prefsDocPath(uid)), {
      ownerId: uid,
      theme: localSettings.theme === 'dark' ? 'dark' : 'light',
      language: VALID_LANGUAGES.includes(localSettings.language)
        ? localSettings.language
        : 'en',
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
}

export function subscribeFolders(
  uid: string,
  onData: (folders: Folder[]) => void,
  onError: (error: unknown) => void
) {
  const path = foldersPath(uid);
  const q = query(
    collection(db, path),
    where('ownerId', '==', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((snap) => docToFolder(snap.id, snap.data()))
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      onData(list);
    },
    (error) => {
      onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Already logged structured error context
      }
    }
  );
}

export function subscribeApplications(
  uid: string,
  onData: (apps: Application[]) => void,
  onError: (error: unknown) => void
) {
  const path = applicationsPath(uid);
  const q = query(
    collection(db, path),
    where('ownerId', '==', uid),
    limit(200)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((snap) => docToApplication(snap.id, snap.data()))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(list);
    },
    (error) => {
      onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Already logged structured error context
      }
    }
  );
}

export function subscribePreferences(
  uid: string,
  onData: (prefs: AppSettings) => void,
  onError: (error: unknown) => void
) {
  const path = prefsDocPath(uid);
  return onSnapshot(
    doc(db, path),
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data();
      const theme: ThemeMode = data.theme === 'dark' ? 'dark' : 'light';
      const language: LanguageCode = VALID_LANGUAGES.includes(data.language)
        ? data.language
        : 'en';
      onData({theme, language});
    },
    (error) => {
      onError(error);
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch {
        // Already logged structured error context
      }
    }
  );
}

// Folder writes
export async function createFolderCloud(
  uid: string,
  folder: Folder
): Promise<void> {
  const id = sanitizeId(folder.id);
  const path = `${foldersPath(uid)}/${id}`;
  try {
    await setDoc(doc(db, path), buildFolderCreatePayload(uid, {...folder, id}));
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateFolderCloud(
  uid: string,
  folderId: string,
  name: string,
  color: FolderColorKey
): Promise<void> {
  const id = sanitizeId(folderId);
  const path = `${foldersPath(uid)}/${id}`;
  try {
    await updateDoc(doc(db, path), {
      name: clampString(name.trim(), 60) || 'Folder',
      color: sanitizeFolderColor(color),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFolderAndUnassignCloud(
  uid: string,
  folderId: string,
  affectedAppIds: string[]
): Promise<void> {
  const fId = sanitizeId(folderId);
  const fPath = `${foldersPath(uid)}/${fId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, fPath));
    for (const appId of affectedAppIds.slice(0, 200)) {
      const aId = sanitizeId(appId);
      batch.update(doc(db, `${applicationsPath(uid)}/${aId}`), {
        folderId: null,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, fPath);
  }
}

// Application writes
export async function createApplicationCloud(
  uid: string,
  app: Application
): Promise<void> {
  const id = sanitizeId(app.id);
  const path = `${applicationsPath(uid)}/${id}`;
  try {
    await setDoc(
      doc(db, path),
      buildApplicationCreatePayload(uid, {...app, id})
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateApplicationDetailsCloud(
  uid: string,
  appId: string,
  details: {
    organization: string;
    role: string;
    folderId: string | null;
    url: string;
    deadline: string;
    notes: string;
    attachedDocIds: string[];
    isSample?: boolean;
  }
): Promise<void> {
  const id = sanitizeId(appId);
  const path = `${applicationsPath(uid)}/${id}`;
  const folderId =
    details.folderId && ID_REGEX.test(details.folderId) && details.folderId.length <= 128
      ? details.folderId
      : null;
  try {
    await updateDoc(doc(db, path), {
      organization: clampString(details.organization.trim(), 160) || 'Untitled',
      role: clampString(details.role.trim(), 160) || 'Application',
      folderId,
      url: clampString(details.url.trim(), 1000),
      deadline: sanitizeDateString(details.deadline),
      notes: clampString(details.notes, 4000),
      attachedDocIds: sanitizeDocIds(details.attachedDocIds),
      isSample: details.isSample ?? false,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateApplicationChecklistCloud(
  uid: string,
  appId: string,
  checklist: ChecklistItem[],
  workStatus?: ActiveWorkStatus
): Promise<void> {
  const id = sanitizeId(appId);
  const path = `${applicationsPath(uid)}/${id}`;
  const update: Record<string, unknown> = {
    checklist: sanitizeChecklist(checklist),
    updatedAt: serverTimestamp(),
  };
  if (workStatus) {
    update.workStatus =
      workStatus === 'In Progress' ? 'In Progress' : 'Not Started';
  }
  try {
    await updateDoc(doc(db, path), update);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateApplicationDocsCloud(
  uid: string,
  appId: string,
  attachedDocIds: string[]
): Promise<void> {
  const id = sanitizeId(appId);
  const path = `${applicationsPath(uid)}/${id}`;
  try {
    await updateDoc(doc(db, path), {
      attachedDocIds: sanitizeDocIds(attachedDocIds),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateApplicationWorkflowCloud(
  uid: string,
  appId: string,
  patch: {
    lifecycle: ApplicationLifecycle;
    workStatus?: ActiveWorkStatus;
    submittedAt?: string;
    outcome?: OutcomeStatus;
    isSample?: boolean;
  }
): Promise<void> {
  const id = sanitizeId(appId);
  const path = `${applicationsPath(uid)}/${id}`;
  const update: Record<string, unknown> = {
    lifecycle: patch.lifecycle === 'submitted' ? 'submitted' : 'active',
    updatedAt: serverTimestamp(),
  };
  if (patch.workStatus !== undefined) {
    update.workStatus =
      patch.workStatus === 'In Progress' ? 'In Progress' : 'Not Started';
  }
  if (patch.submittedAt !== undefined) {
    update.submittedAt = sanitizeDateString(patch.submittedAt);
  }
  if (patch.outcome !== undefined) {
    update.outcome = sanitizeOutcome(patch.outcome);
  }
  if (patch.isSample !== undefined) {
    update.isSample = Boolean(patch.isSample);
  }
  try {
    await updateDoc(doc(db, path), update);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateApplicationOutcomeCloud(
  uid: string,
  appId: string,
  patch: {outcome?: OutcomeStatus; followUpNotes?: string}
): Promise<void> {
  const id = sanitizeId(appId);
  const path = `${applicationsPath(uid)}/${id}`;
  const update: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (patch.outcome !== undefined) {
    update.outcome = sanitizeOutcome(patch.outcome);
  }
  if (patch.followUpNotes !== undefined) {
    update.followUpNotes = clampString(patch.followUpNotes, 4000);
  }
  try {
    await updateDoc(doc(db, path), update);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteApplicationCloud(
  uid: string,
  appId: string
): Promise<void> {
  const id = sanitizeId(appId);
  const path = `${applicationsPath(uid)}/${id}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteApplicationsBatchCloud(
  uid: string,
  appIds: string[]
): Promise<void> {
  if (appIds.length === 0) return;
  const path = applicationsPath(uid);
  try {
    const batch = writeBatch(db);
    for (const rawId of appIds.slice(0, 200)) {
      batch.delete(doc(db, `${path}/${sanitizeId(rawId)}`));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function savePreferencesCloud(
  uid: string,
  settings: AppSettings
): Promise<void> {
  const path = prefsDocPath(uid);
  try {
    await setDoc(
      doc(db, path),
      {
        ownerId: uid,
        theme: settings.theme === 'dark' ? 'dark' : 'light',
        language: VALID_LANGUAGES.includes(settings.language)
          ? settings.language
          : 'en',
        updatedAt: serverTimestamp(),
      },
      {merge: true}
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
