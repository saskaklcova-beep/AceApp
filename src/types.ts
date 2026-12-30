export type FolderColorKey =
  | 'bordeaux'
  | 'rose'
  | 'emerald'
  | 'amber'
  | 'cobalt'
  | 'plum'
  | 'terracotta'
  | 'slate';

export interface Folder {
  id: string;
  name: string;
  color: FolderColorKey;
  createdAt: string;
  isDefault?: boolean;
}

export const FOLDER_COLOR_KEYS: FolderColorKey[] = [
  'bordeaux',
  'rose',
  'emerald',
  'amber',
  'cobalt',
  'plum',
  'terracotta',
  'slate',
];

export type ActiveWorkStatus = 'Not Started' | 'In Progress';

export type ApplicationLifecycle = 'active' | 'submitted';

export type OutcomeStatus =
  | 'Submitted / Awaiting Reply'
  | 'Interview'
  | 'Accepted'
  | 'Waitlisted'
  | 'Rejected';

export type DocumentTag =
  | 'CV'
  | 'Cover Letter'
  | 'Transcript'
  | 'Portfolio'
  | 'Reference'
  | 'Other';

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface Application {
  id: string;
  organization: string;
  role: string;
  folderId: string | null;
  url: string;
  deadline: string; // YYYY-MM-DD or empty string
  notes: string;
  checklist: ChecklistItem[];
  lifecycle: ApplicationLifecycle;
  workStatus: ActiveWorkStatus;
  attachedDocIds: string[];
  createdAt: string; // ISO string
  submittedAt?: string; // YYYY-MM-DD local date
  outcome?: OutcomeStatus;
  followUpNotes?: string;
  isSample?: boolean;
}

export interface LibraryDocumentMeta {
  id: string;
  name: string;
  tag: DocumentTag;
  mimeType: string;
  size: number;
  uploadedAt: string; // ISO string
}

export interface LibraryDocumentRecord extends LibraryDocumentMeta {
  blob: Blob;
}

export type ViewTab = 'active' | 'library' | 'progress';

export const DOCUMENT_TAGS: DocumentTag[] = [
  'CV',
  'Cover Letter',
  'Transcript',
  'Portfolio',
  'Reference',
  'Other',
];

export const OUTCOME_OPTIONS: OutcomeStatus[] = [
  'Submitted / Awaiting Reply',
  'Interview',
  'Accepted',
  'Waitlisted',
  'Rejected',
];

export const DEFAULT_CHECKLIST_PRESET: string[] = [
  'Tailor CV to role or program',
  'Draft cover letter or statement',
  'Gather required supporting files',
  'Proofread before submitting',
];
