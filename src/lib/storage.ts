import type {Application, Folder} from '../types';
import {offsetLocalDateKey} from './dateUtils';
import {generateId} from './db';

const APPS_STORAGE_KEY = 'ace_apply_applications_v1';
const FOLDERS_STORAGE_KEY = 'ace_apply_folders_v1';

export function createStarterFolders(): Folder[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'folder-college',
      name: 'College',
      color: 'emerald',
      createdAt: now,
      isDefault: true,
    },
    {
      id: 'folder-internship',
      name: 'Internships',
      color: 'amber',
      createdAt: now,
      isDefault: true,
    },
    {
      id: 'folder-job',
      name: 'Full-Time Jobs',
      color: 'rose',
      createdAt: now,
      isDefault: true,
    },
  ];
}

export function loadFolders(): Folder[] {
  try {
    const raw = localStorage.getItem(FOLDERS_STORAGE_KEY);
    if (raw === null) {
      const starters = createStarterFolders();
      saveFolders(starters);
      return starters;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as Folder[];
    }
  } catch {
    // Fallback to empty if unreadable
  }
  return createStarterFolders();
}

export function saveFolders(folders: Folder[]): void {
  try {
    localStorage.setItem(FOLDERS_STORAGE_KEY, JSON.stringify(folders));
  } catch {
    // Ignore storage errors
  }
}

export function createStarterApplications(folders: Folder[]): Application[] {
  const now = new Date();
  const collegeId =
    folders.find((f) => f.id === 'folder-college')?.id ?? folders[0]?.id ?? null;
  const internshipId =
    folders.find((f) => f.id === 'folder-internship')?.id ??
    folders[1]?.id ??
    folders[0]?.id ??
    null;
  const jobId =
    folders.find((f) => f.id === 'folder-job')?.id ??
    folders[2]?.id ??
    folders[0]?.id ??
    null;

  return [
    {
      id: generateId(),
      organization: 'University of Edinburgh',
      role: 'MSc Design Informatics',
      folderId: collegeId,
      url: 'https://www.ed.ac.uk/studying/postgraduate',
      deadline: offsetLocalDateKey(6),
      notes:
        'Highlight the interactive typography thesis and ask Dr. Patel to emphasize collaborative studio research.',
      checklist: [
        {id: generateId(), text: 'Draft personal statement', completed: true},
        {id: generateId(), text: 'Request two academic references', completed: true},
        {id: generateId(), text: 'Upload certified transcripts', completed: false},
        {id: generateId(), text: 'Final proofread of portfolio PDF', completed: false},
      ],
      lifecycle: 'active',
      workStatus: 'In Progress',
      attachedDocIds: [],
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 6).toISOString(),
      isSample: true,
    },
    {
      id: generateId(),
      organization: 'Atelier Nord Studio',
      role: 'Product Design Intern',
      folderId: internshipId,
      url: 'https://www.notion.so',
      deadline: offsetLocalDateKey(14),
      notes:
        'Summer fellowship focused on calm editorial interfaces and design systems. Small team of 12 designers.',
      checklist: [
        {id: generateId(), text: 'Tailor CV to product design role', completed: false},
        {id: generateId(), text: 'Select 3 strongest case studies', completed: false},
        {id: generateId(), text: 'Write short note to design lead', completed: false},
      ],
      lifecycle: 'active',
      workStatus: 'Not Started',
      attachedDocIds: [],
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 3).toISOString(),
      isSample: true,
    },
    {
      id: generateId(),
      organization: 'Monocle Publishing',
      role: 'Junior Editorial Designer',
      folderId: jobId,
      url: 'https://monocle.com/careers/',
      deadline: offsetLocalDateKey(21),
      notes:
        'Everything in the checklist is complete — give the cover letter one last quiet read, then mark as Submitted when sent.',
      checklist: [
        {id: generateId(), text: 'Tailor print & digital CV', completed: true},
        {id: generateId(), text: 'Draft tailored cover letter', completed: true},
        {id: generateId(), text: 'Export high-resolution portfolio link', completed: true},
        {id: generateId(), text: 'Proofread application responses', completed: true},
      ],
      lifecycle: 'active',
      workStatus: 'In Progress',
      attachedDocIds: [],
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 8).toISOString(),
      isSample: true,
    },
    {
      id: generateId(),
      organization: 'Aesop Creative Studio',
      role: 'Brand Experience Associate',
      folderId: jobId,
      url: 'https://www.aesop.com',
      deadline: offsetLocalDateKey(-2),
      notes:
        'Loved writing the reflection on tactile retail packaging and spatial storytelling.',
      checklist: [
        {id: generateId(), text: 'Update CV and references', completed: true},
        {id: generateId(), text: 'Write brand reflection essay', completed: true},
        {id: generateId(), text: 'Submit online form', completed: true},
      ],
      lifecycle: 'submitted',
      workStatus: 'In Progress',
      attachedDocIds: [],
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 12).toISOString(),
      submittedAt: offsetLocalDateKey(-1),
      outcome: 'Interview',
      followUpNotes:
        'First conversation scheduled for next Tuesday morning — prepare two packaging case studies.',
      isSample: true,
    },
    {
      id: generateId(),
      organization: 'Penguin Random House',
      role: 'Editorial Design Fellowship',
      folderId: internshipId,
      url: 'https://www.penguinrandomhouse.com/careers/',
      deadline: offsetLocalDateKey(-4),
      notes: 'Focused on book cover typography and illustrated nonfiction series.',
      checklist: [
        {id: generateId(), text: 'Prepare cover redesign samples', completed: true},
        {id: generateId(), text: 'Draft cover letter', completed: true},
        {id: generateId(), text: 'Proofread submission packet', completed: true},
      ],
      lifecycle: 'submitted',
      workStatus: 'In Progress',
      attachedDocIds: [],
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 14).toISOString(),
      submittedAt: offsetLocalDateKey(-2),
      outcome: 'Submitted / Awaiting Reply',
      followUpNotes:
        'Confirmation email received. Plan a gentle check-in if no reply after two weeks.',
      isSample: true,
    },
  ];
}

type LegacyApp = Partial<Application> & {category?: string};

/**
 * Loads applications from localStorage and smoothly migrates any older
 * records that used a hardcoded `category` field onto `folderId`.
 */
export function loadApplications(folders: Folder[]): Application[] {
  try {
    const raw = localStorage.getItem(APPS_STORAGE_KEY);
    if (raw === null) {
      const starters = createStarterApplications(folders);
      saveApplications(starters);
      return starters;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const byName = new Map(
        folders.map((f) => [f.name.toLowerCase(), f.id])
      );
      const migrated = (parsed as LegacyApp[]).map((app) => {
        let folderId: string | null = app.folderId ?? null;
        if (!folderId && app.category) {
          const cat = app.category.toLowerCase();
          if (cat === 'college') {
            folderId =
              folders.find((f) => f.id === 'folder-college')?.id ??
              byName.get('college') ??
              null;
          } else if (cat === 'internship') {
            folderId =
              folders.find((f) => f.id === 'folder-internship')?.id ??
              byName.get('internships') ??
              null;
          } else if (cat === 'job') {
            folderId =
              folders.find((f) => f.id === 'folder-job')?.id ??
              byName.get('full-time jobs') ??
              null;
          }
        }
        const {category: _oldCategory, ...rest} = app;
        return {
          ...rest,
          folderId,
        } as Application;
      });
      return migrated;
    }
  } catch {
    // Fallback to empty if unreadable
  }
  return [];
}

export function saveApplications(apps: Application[]): void {
  try {
    localStorage.setItem(APPS_STORAGE_KEY, JSON.stringify(apps));
  } catch {
    // Ignore quota errors
  }
}
