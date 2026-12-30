import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import type {User} from 'firebase/auth';
import {ActiveView} from './components/ActiveView';
import {ApplicationModal} from './components/ApplicationModal';
import {ConfirmDialog} from './components/ConfirmDialog';
import {DocumentPreviewModal} from './components/DocumentPreviewModal';
import {FolderModal} from './components/FolderModal';
import {LibraryView} from './components/LibraryView';
import {ProgressView} from './components/ProgressView';
import {SettingsModal, type CloudSyncStatus} from './components/SettingsModal';
import {Toast, type ToastMessage} from './components/Toast';
import {TopBar} from './components/TopBar';
import {
  getLocaleForLanguage,
  TRANSLATIONS,
  type LanguageCode,
} from './i18n';
import {triggerSubmissionConfetti} from './lib/confetti';
import {toLocalDateKey} from './lib/dateUtils';
import {
  deleteDocumentFile,
  generateId,
  listDocuments,
  saveDocumentFile,
  updateDocumentMeta,
} from './lib/db';
import {
  createApplicationCloud,
  createFolderCloud,
  deleteApplicationCloud,
  deleteApplicationsBatchCloud,
  deleteFolderAndUnassignCloud,
  savePreferencesCloud,
  seedCloudFromLocalIfEmpty,
  subscribeApplications,
  subscribeFolders,
  subscribePreferences,
  updateApplicationChecklistCloud,
  updateApplicationDetailsCloud,
  updateApplicationDocsCloud,
  updateApplicationOutcomeCloud,
  updateApplicationWorkflowCloud,
  updateFolderCloud,
} from './lib/cloudSync';
import {initAuth} from './lib/googleAuth';
import {
  applyThemeToDocument,
  loadSettings,
  saveSettings,
  type AppSettings,
  type ThemeMode,
} from './lib/settings';
import {
  loadApplications,
  loadFolders,
  saveApplications,
  saveFolders,
} from './lib/storage';
import type {
  Application,
  ChecklistItem,
  DocumentTag,
  Folder,
  FolderColorKey,
  LibraryDocumentMeta,
  OutcomeStatus,
  ViewTab,
} from './types';

interface ConfirmState {
  title: string;
  description: string;
  confirmLabel: string;
  tone: 'danger' | 'neutral';
  onConfirm: () => void;
}

export default function App() {
  const [activeView, setActiveView] = useState<ViewTab>('active');
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [folders, setFolders] = useState<Folder[]>(() => loadFolders());
  const [applications, setApplications] = useState<Application[]>(() =>
    loadApplications(loadFolders())
  );
  const [documents, setDocuments] = useState<LibraryDocumentMeta[]>([]);
  const [docsLoading, setDocsLoading] = useState(true);

  const [appModalOpen, setAppModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<Application | null>(null);
  const [defaultModalFolderId, setDefaultModalFolderId] = useState<
    string | null
  >(null);

  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState<Folder | null>(null);

  const [previewDocId, setPreviewDocId] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>('idle');

  const foldersRef = useRef<Folder[]>(folders);
  const applicationsRef = useRef<Application[]>(applications);
  const settingsRef = useRef<AppSettings>(settings);
  const followUpTimersRef = useRef<Map<string, number>>(new Map());
  const skipPrefsCloudRef = useRef(false);

  useEffect(() => {
    foldersRef.current = folders;
  }, [folders]);

  useEffect(() => {
    applicationsRef.current = applications;
  }, [applications]);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  const t = TRANSLATIONS[settings.language];
  const locale = getLocaleForLanguage(settings.language);
  const activeUid = googleUser?.uid ?? null;

  useEffect(() => {
    const unsubscribe = initAuth((user, driveToken) => {
      setGoogleUser(user);
      setGoogleToken(driveToken);
      setAuthReady(true);
      if (!user) {
        setSyncStatus('idle');
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const timers = followUpTimersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  useEffect(() => {
    applyThemeToDocument(settings.theme);
    document.documentElement.lang = settings.language;
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveFolders(folders);
  }, [folders]);

  useEffect(() => {
    saveApplications(applications);
  }, [applications]);

  const anyOverlayOpen =
    appModalOpen ||
    folderModalOpen ||
    settingsOpen ||
    previewDocId !== null ||
    confirmState !== null;

  useEffect(() => {
    if (!anyOverlayOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [anyOverlayOpen]);

  const showToast = useCallback(
    (message: string, actionLabel?: string, onAction?: () => void) => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({id: generateId(), message, actionLabel, onAction});
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 4600);
    },
    []
  );

  useEffect(() => {
    let cancelled = false;
    listDocuments()
      .then((docs) => {
        if (!cancelled) {
          setDocuments(docs);
          setDocsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDocsLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Live Firestore cross-device sync when signed in with Google
  useEffect(() => {
    if (!authReady || !activeUid) return;

    let cancelled = false;
    let unsubFolders: (() => void) | null = null;
    let unsubApps: (() => void) | null = null;
    let unsubPrefs: (() => void) | null = null;
    let loadedFolders = false;
    let loadedApps = false;

    setSyncStatus('syncing');

    const markReady = () => {
      if (!cancelled && loadedFolders && loadedApps) {
        setSyncStatus('synced');
      }
    };

    const handleSyncError = () => {
      if (!cancelled) {
        setSyncStatus('error');
      }
    };

    seedCloudFromLocalIfEmpty(
      activeUid,
      foldersRef.current,
      applicationsRef.current,
      settingsRef.current
    )
      .then((didSeed) => {
        if (cancelled) return;
        if (didSeed) {
          showToast(TRANSLATIONS[settingsRef.current.language].settings.syncMergedToast);
        }
      })
      .catch(() => {
        // Continue subscribing so existing cloud data still loads cleanly
      })
      .finally(() => {
        if (cancelled) return;
        unsubFolders = subscribeFolders(
          activeUid,
          (remoteFolders) => {
            if (cancelled) return;
            loadedFolders = true;
            setFolders(remoteFolders);
            markReady();
          },
          handleSyncError
        );

        unsubApps = subscribeApplications(
          activeUid,
          (remoteApps) => {
            if (cancelled) return;
            loadedApps = true;
            setApplications(remoteApps);
            markReady();
          },
          handleSyncError
        );

        unsubPrefs = subscribePreferences(
          activeUid,
          (remotePrefs) => {
            if (cancelled) return;
            skipPrefsCloudRef.current = true;
            setSettings(remotePrefs);
            window.setTimeout(() => {
              skipPrefsCloudRef.current = false;
            }, 0);
          },
          handleSyncError
        );
      });

    return () => {
      cancelled = true;
      unsubFolders?.();
      unsubApps?.();
      unsubPrefs?.();
    };
  }, [authReady, activeUid, showToast]);

  const runCloudWrite = useCallback((promise: Promise<void>) => {
    setSyncStatus('syncing');
    promise
      .then(() => {
        setSyncStatus('synced');
      })
      .catch(() => {
        setSyncStatus('error');
      });
  }, []);

  const hasSampleData = useMemo(
    () => applications.some((app) => app.isSample),
    [applications]
  );

  const handleChangeTheme = (theme: ThemeMode) => {
    const next: AppSettings = {...settingsRef.current, theme};
    setSettings(next);
    if (activeUid && !skipPrefsCloudRef.current) {
      runCloudWrite(savePreferencesCloud(activeUid, next));
    }
  };

  const handleChangeLanguage = (language: LanguageCode) => {
    const next: AppSettings = {...settingsRef.current, language};
    setSettings(next);
    if (activeUid && !skipPrefsCloudRef.current) {
      runCloudWrite(savePreferencesCloud(activeUid, next));
    }
  };

  // Folder CRUD
  const openNewFolder = () => {
    setEditingFolder(null);
    setFolderModalOpen(true);
  };

  const openEditFolder = (folder: Folder) => {
    setEditingFolder(folder);
    setFolderModalOpen(true);
  };

  const handleSaveFolder = (
    name: string,
    color: FolderColorKey,
    editingId?: string
  ) => {
    if (editingId) {
      setFolders((prev) =>
        prev.map((f) => (f.id === editingId ? {...f, name, color} : f))
      );
      if (activeUid) {
        runCloudWrite(updateFolderCloud(activeUid, editingId, name, color));
      }
      showToast(t.folders.updatedToast(name));
    } else {
      const next: Folder = {
        id: generateId(),
        name,
        color,
        createdAt: new Date().toISOString(),
      };
      setFolders((prev) => [...prev, next]);
      if (activeUid) {
        runCloudWrite(createFolderCloud(activeUid, next));
      }
      showToast(t.folders.createdToast(name));
    }
  };

  const requestDeleteFolder = (folder: Folder) => {
    const affectedApps = applications.filter((a) => a.folderId === folder.id);
    const linkedCount = affectedApps.length;
    const affectedAppIds = affectedApps.map((a) => a.id);
    setConfirmState({
      title: t.folders.deleteTitle,
      description: t.folders.deleteDesc(folder.name, linkedCount),
      confirmLabel: t.folders.deleteBtn,
      tone: 'danger',
      onConfirm: () => {
        setFolders((prev) => prev.filter((f) => f.id !== folder.id));
        setApplications((prev) =>
          prev.map((app) =>
            app.folderId === folder.id ? {...app, folderId: null} : app
          )
        );
        if (activeUid) {
          runCloudWrite(
            deleteFolderAndUnassignCloud(activeUid, folder.id, affectedAppIds)
          );
        }
        setConfirmState(null);
        showToast(t.folders.deletedToast(folder.name));
      },
    });
  };

  // Application CRUD
  const openNewApplication = (defaultFolderId?: string | null) => {
    setEditingApp(null);
    setDefaultModalFolderId(defaultFolderId ?? null);
    setAppModalOpen(true);
  };

  const openEditApplication = (app: Application) => {
    setEditingApp(app);
    setDefaultModalFolderId(app.folderId);
    setAppModalOpen(true);
  };

  const handleSaveApplication = (
    data: {
      organization: string;
      role: string;
      folderId: string | null;
      url: string;
      deadline: string;
      notes: string;
      attachedDocIds: string[];
      checklist?: ChecklistItem[];
    },
    editingId?: string
  ) => {
    if (editingId) {
      setApplications((prev) =>
        prev.map((app) =>
          app.id === editingId
            ? {
                ...app,
                organization: data.organization,
                role: data.role,
                folderId: data.folderId,
                url: data.url,
                deadline: data.deadline,
                notes: data.notes,
                attachedDocIds: data.attachedDocIds,
                isSample: false,
              }
            : app
        )
      );
      if (activeUid) {
        runCloudWrite(
          updateApplicationDetailsCloud(activeUid, editingId, {
            organization: data.organization,
            role: data.role,
            folderId: data.folderId,
            url: data.url,
            deadline: data.deadline,
            notes: data.notes,
            attachedDocIds: data.attachedDocIds,
            isSample: false,
          })
        );
      }
      showToast(t.toasts.saved);
    } else {
      const next: Application = {
        id: generateId(),
        organization: data.organization,
        role: data.role,
        folderId: data.folderId,
        url: data.url,
        deadline: data.deadline,
        notes: data.notes,
        checklist: data.checklist ?? [],
        lifecycle: 'active',
        workStatus: 'Not Started',
        attachedDocIds: data.attachedDocIds,
        createdAt: new Date().toISOString(),
        isSample: false,
      };
      setApplications((prev) => [next, ...prev]);
      if (activeUid) {
        runCloudWrite(createApplicationCloud(activeUid, next));
      }
      setActiveView('active');
      showToast(t.toasts.added(data.organization));
    }
  };

  const handleToggleTask = (appId: string, taskId: string) => {
    const target = applicationsRef.current.find((a) => a.id === appId);
    if (!target) return;
    const checklist = target.checklist.map((item) =>
      item.id === taskId ? {...item, completed: !item.completed} : item
    );
    const anyCompleted = checklist.some((item) => item.completed);
    const nextWorkStatus =
      target.lifecycle === 'active'
        ? anyCompleted
          ? 'In Progress'
          : target.workStatus
        : target.workStatus;

    setApplications((prev) =>
      prev.map((app) =>
        app.id === appId
          ? {...app, checklist, workStatus: nextWorkStatus}
          : app
      )
    );
    if (activeUid) {
      runCloudWrite(
        updateApplicationChecklistCloud(
          activeUid,
          appId,
          checklist,
          nextWorkStatus
        )
      );
    }
  };

  const handleAddTask = (appId: string, text: string) => {
    const target = applicationsRef.current.find((a) => a.id === appId);
    if (!target) return;
    const checklist = [
      ...target.checklist,
      {id: generateId(), text, completed: false},
    ];
    setApplications((prev) =>
      prev.map((app) => (app.id === appId ? {...app, checklist} : app))
    );
    if (activeUid) {
      runCloudWrite(updateApplicationChecklistCloud(activeUid, appId, checklist));
    }
  };

  const handleUpdateTask = (appId: string, taskId: string, text: string) => {
    const target = applicationsRef.current.find((a) => a.id === appId);
    if (!target) return;
    const checklist = target.checklist.map((item) =>
      item.id === taskId ? {...item, text} : item
    );
    setApplications((prev) =>
      prev.map((app) => (app.id === appId ? {...app, checklist} : app))
    );
    if (activeUid) {
      runCloudWrite(updateApplicationChecklistCloud(activeUid, appId, checklist));
    }
  };

  const handleDeleteTask = (appId: string, taskId: string) => {
    const target = applicationsRef.current.find((a) => a.id === appId);
    if (!target) return;
    const checklist = target.checklist.filter((item) => item.id !== taskId);
    setApplications((prev) =>
      prev.map((app) => (app.id === appId ? {...app, checklist} : app))
    );
    if (activeUid) {
      runCloudWrite(updateApplicationChecklistCloud(activeUid, appId, checklist));
    }
  };

  const handleToggleDocumentOnApp = (appId: string, docId: string) => {
    const target = applicationsRef.current.find((a) => a.id === appId);
    if (!target) return;
    const exists = target.attachedDocIds.includes(docId);
    const attachedDocIds = exists
      ? target.attachedDocIds.filter((id) => id !== docId)
      : [...target.attachedDocIds, docId];

    setApplications((prev) =>
      prev.map((app) => (app.id === appId ? {...app, attachedDocIds} : app))
    );
    if (activeUid) {
      runCloudWrite(updateApplicationDocsCloud(activeUid, appId, attachedDocIds));
    }
  };

  const handleSubmitApplication = (app: Application) => {
    const todayKey = toLocalDateKey(new Date());
    const outcome: OutcomeStatus = app.outcome ?? 'Submitted / Awaiting Reply';
    triggerSubmissionConfetti();

    setApplications((prev) =>
      prev.map((item) =>
        item.id === app.id
          ? {
              ...item,
              lifecycle: 'submitted',
              submittedAt: todayKey,
              outcome,
              isSample: false,
            }
          : item
      )
    );
    if (activeUid) {
      runCloudWrite(
        updateApplicationWorkflowCloud(activeUid, app.id, {
          lifecycle: 'submitted',
          submittedAt: todayKey,
          outcome,
          isSample: false,
        })
      );
    }

    showToast(t.toasts.sent(app.organization), t.toasts.viewInDone, () =>
      setActiveView('progress')
    );
  };

  const handleUpdateOutcome = (appId: string, outcome: OutcomeStatus) => {
    setApplications((prev) =>
      prev.map((app) => (app.id === appId ? {...app, outcome} : app))
    );
    if (activeUid) {
      runCloudWrite(updateApplicationOutcomeCloud(activeUid, appId, {outcome}));
    }
  };

  const handleUpdateFollowUpNotes = (appId: string, followUpNotes: string) => {
    setApplications((prev) =>
      prev.map((app) => (app.id === appId ? {...app, followUpNotes} : app))
    );
    if (activeUid) {
      const existingTimer = followUpTimersRef.current.get(appId);
      if (existingTimer) {
        window.clearTimeout(existingTimer);
      }
      const timerId = window.setTimeout(() => {
        followUpTimersRef.current.delete(appId);
        runCloudWrite(
          updateApplicationOutcomeCloud(activeUid, appId, {followUpNotes})
        );
      }, 900);
      followUpTimersRef.current.set(appId, timerId);
    }
  };

  const handleMoveBackToActive = (app: Application) => {
    const workStatus = app.checklist.some((task) => task.completed)
      ? 'In Progress'
      : 'Not Started';
    setApplications((prev) =>
      prev.map((item) =>
        item.id === app.id
          ? {...item, lifecycle: 'active', workStatus}
          : item
      )
    );
    if (activeUid) {
      runCloudWrite(
        updateApplicationWorkflowCloud(activeUid, app.id, {
          lifecycle: 'active',
          workStatus,
        })
      );
    }
    showToast(t.toasts.movedBack(app.organization), t.toasts.openActive, () =>
      setActiveView('active')
    );
  };

  const requestDeleteApplication = (app: Application) => {
    setConfirmState({
      title: t.confirm.removeAppTitle,
      description: t.confirm.removeAppDesc(app.organization, app.role),
      confirmLabel: t.confirm.remove,
      tone: 'danger',
      onConfirm: () => {
        setApplications((prev) => prev.filter((item) => item.id !== app.id));
        if (activeUid) {
          runCloudWrite(deleteApplicationCloud(activeUid, app.id));
        }
        setConfirmState(null);
        showToast(t.toasts.removed);
      },
    });
  };

  const requestClearSampleData = () => {
    const sampleIds = applications.filter((a) => a.isSample).map((a) => a.id);
    const sampleCount = sampleIds.length;
    setConfirmState({
      title: t.confirm.clearTitle,
      description: t.confirm.clearDesc(sampleCount),
      confirmLabel: t.confirm.clearBtn,
      tone: 'neutral',
      onConfirm: () => {
        setApplications((prev) => prev.filter((a) => !a.isSample));
        if (activeUid) {
          runCloudWrite(deleteApplicationsBatchCloud(activeUid, sampleIds));
        }
        setConfirmState(null);
        showToast(t.toasts.samplesCleared);
      },
    });
  };

  const handleUploadFiles = async (files: File[], tag: DocumentTag) => {
    try {
      const saved: LibraryDocumentMeta[] = [];
      for (const file of files) {
        const meta = await saveDocumentFile(file, tag);
        saved.push(meta);
      }
      setDocuments((prev) => [...saved, ...prev]);
      showToast(
        saved.length === 1
          ? t.toasts.fileSaved(saved[0].name)
          : t.toasts.filesSaved(saved.length)
      );
    } catch {
      showToast(t.preview.loadError);
    }
  };

  const handleUpdateDocument = async (
    id: string,
    updates: {name?: string; tag?: DocumentTag}
  ) => {
    try {
      const updated = await updateDocumentMeta(id, updates);
      if (updated) {
        setDocuments((prev) => prev.map((d) => (d.id === id ? updated : d)));
        showToast(t.toasts.docUpdated);
      }
    } catch {
      showToast(t.preview.loadError);
    }
  };

  const requestDeleteDocument = (
    doc: LibraryDocumentMeta,
    linkedCount: number
  ) => {
    setConfirmState({
      title: t.confirm.deleteDocTitle,
      description: t.confirm.deleteDocDesc(doc.name, linkedCount),
      confirmLabel: t.confirm.deleteBtn,
      tone: 'danger',
      onConfirm: async () => {
        try {
          await deleteDocumentFile(doc.id);
          setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
          setApplications((prev) =>
            prev.map((app) => ({
              ...app,
              attachedDocIds: app.attachedDocIds.filter((id) => id !== doc.id),
            }))
          );
          if (previewDocId === doc.id) {
            setPreviewDocId(null);
          }
          showToast(t.toasts.docDeleted);
        } catch {
          showToast(t.preview.loadError);
        } finally {
          setConfirmState(null);
        }
      },
    });
  };

  const editingFolderLinkedCount = editingFolder
    ? applications.filter((a) => a.folderId === editingFolder.id).length
    : 0;

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar
        activeView={activeView}
        t={t}
        onSelectView={setActiveView}
        onNewApplication={() => openNewApplication(null)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-9">
        {activeView === 'active' && (
          <ActiveView
            applications={applications}
            folders={folders}
            documents={documents}
            hasSampleData={hasSampleData}
            t={t}
            onNewApplication={openNewApplication}
            onNewFolder={openNewFolder}
            onEditFolder={openEditFolder}
            onClearSampleData={requestClearSampleData}
            onEdit={openEditApplication}
            onDelete={requestDeleteApplication}
            onToggleTask={handleToggleTask}
            onAddTask={handleAddTask}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
            onToggleDocument={handleToggleDocumentOnApp}
            onPreviewDocument={(docId) => setPreviewDocId(docId)}
            onGoToLibrary={() => setActiveView('library')}
            onSubmitApplication={handleSubmitApplication}
          />
        )}

        {activeView === 'library' && (
          <LibraryView
            documents={documents}
            applications={applications}
            isLoading={docsLoading}
            locale={locale}
            t={t}
            onUploadFiles={handleUploadFiles}
            onUpdateDocument={handleUpdateDocument}
            onDeleteDocument={requestDeleteDocument}
            onPreviewDocument={(docId) => setPreviewDocId(docId)}
          />
        )}

        {activeView === 'progress' && (
          <ProgressView
            applications={applications}
            folders={folders}
            documents={documents}
            locale={locale}
            t={t}
            onUpdateOutcome={handleUpdateOutcome}
            onUpdateFollowUpNotes={handleUpdateFollowUpNotes}
            onMoveBackToActive={handleMoveBackToActive}
            onDelete={requestDeleteApplication}
            onPreviewDocument={(docId) => setPreviewDocId(docId)}
          />
        )}
      </main>

      <footer className="max-w-6xl w-full mx-auto px-5 sm:px-8 py-6 border-t border-white/14 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#E5C6CE]">
        <span className="font-display italic text-lg font-semibold text-[#FFF4F5]">
          Ace Apply
        </span>
        <span>{t.footer.privacy}</span>
      </footer>

      <ApplicationModal
        open={appModalOpen}
        editingApp={editingApp}
        defaultFolderId={defaultModalFolderId}
        folders={folders}
        documents={documents}
        t={t}
        suppressEscape={
          folderModalOpen || previewDocId !== null || confirmState !== null
        }
        onClose={() => setAppModalOpen(false)}
        onRequestNewFolder={openNewFolder}
        onPreviewDocument={(docId) => setPreviewDocId(docId)}
        onSave={handleSaveApplication}
      />

      <FolderModal
        open={folderModalOpen}
        editingFolder={editingFolder}
        linkedAppCount={editingFolderLinkedCount}
        t={t}
        onClose={() => setFolderModalOpen(false)}
        onSave={handleSaveFolder}
        onDelete={requestDeleteFolder}
      />

      <SettingsModal
        open={settingsOpen}
        theme={settings.theme}
        language={settings.language}
        hasSampleData={hasSampleData}
        applications={applications}
        folders={folders}
        documents={documents}
        locale={locale}
        googleUser={googleUser}
        googleToken={googleToken}
        syncStatus={syncStatus}
        t={t}
        onChangeTheme={handleChangeTheme}
        onChangeLanguage={handleChangeLanguage}
        onClearSampleData={requestClearSampleData}
        onGoogleAuthChange={(user, token) => {
          setGoogleUser(user);
          setGoogleToken(token);
        }}
        onNotify={(msg) => showToast(msg)}
        onClose={() => setSettingsOpen(false)}
      />

      <DocumentPreviewModal
        documentId={previewDocId}
        t={t}
        onClose={() => setPreviewDocId(null)}
      />

      <ConfirmDialog
        open={confirmState !== null}
        title={confirmState?.title ?? ''}
        description={confirmState?.description ?? ''}
        confirmLabel={confirmState?.confirmLabel ?? 'Confirm'}
        cancelLabel={t.confirm.cancel}
        tone={confirmState?.tone ?? 'neutral'}
        onConfirm={() => confirmState?.onConfirm()}
        onCancel={() => setConfirmState(null)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
