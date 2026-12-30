import {useMemo, useState} from 'react';
import {Pencil, Plus, Search} from 'lucide-react';
import type {Translations} from '../i18n';
import {FOLDER_VISUALS} from '../lib/categoryTheme';
import {getDeadlineInfo} from '../lib/dateUtils';
import type {
  Application,
  Folder,
  LibraryDocumentMeta,
} from '../types';
import {ApplicationCard} from './ApplicationCard';

type SortOption = 'deadline' | 'newest' | 'progress';

interface ActiveViewProps {
  applications: Application[];
  folders: Folder[];
  documents: LibraryDocumentMeta[];
  hasSampleData: boolean;
  t: Translations;
  onNewApplication: (defaultFolderId?: string | null) => void;
  onNewFolder: () => void;
  onEditFolder: (folder: Folder) => void;
  onClearSampleData: () => void;
  onEdit: (app: Application) => void;
  onDelete: (app: Application) => void;
  onToggleTask: (appId: string, taskId: string) => void;
  onAddTask: (appId: string, text: string) => void;
  onUpdateTask: (appId: string, taskId: string, text: string) => void;
  onDeleteTask: (appId: string, taskId: string) => void;
  onToggleDocument: (appId: string, docId: string) => void;
  onPreviewDocument: (docId: string) => void;
  onGoToLibrary: () => void;
  onSubmitApplication: (app: Application) => void;
}

export function ActiveView({
  applications,
  folders,
  documents,
  hasSampleData,
  t,
  onNewApplication,
  onNewFolder,
  onEditFolder,
  onClearSampleData,
  onEdit,
  onDelete,
  onToggleTask,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onToggleDocument,
  onPreviewDocument,
  onGoToLibrary,
  onSubmitApplication,
}: ActiveViewProps) {
  const [selectedFolderId, setSelectedFolderId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('deadline');

  const folderMap = useMemo(
    () => new Map(folders.map((f) => [f.id, f])),
    [folders]
  );

  // If the selected folder was deleted, gracefully fall back to 'all'
  const effectiveFolderFilter =
    selectedFolderId !== 'all' && !folderMap.has(selectedFolderId)
      ? 'all'
      : selectedFolderId;

  const activeFolderObj =
    effectiveFolderFilter !== 'all'
      ? folderMap.get(effectiveFolderFilter) ?? null
      : null;

  const activeApps = useMemo(
    () => applications.filter((a) => a.lifecycle === 'active'),
    [applications]
  );

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = activeApps.filter((app) => {
      if (
        effectiveFolderFilter !== 'all' &&
        app.folderId !== effectiveFolderFilter
      ) {
        return false;
      }
      if (!q) return true;
      const folderName =
        (app.folderId ? folderMap.get(app.folderId)?.name : '') ?? '';
      return (
        app.organization.toLowerCase().includes(q) ||
        app.role.toLowerCase().includes(q) ||
        app.notes.toLowerCase().includes(q) ||
        folderName.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'newest') {
        return b.createdAt.localeCompare(a.createdAt);
      }
      if (sortBy === 'progress') {
        const aPct = a.checklist.length
          ? a.checklist.filter((item) => item.completed).length / a.checklist.length
          : 0;
        const bPct = b.checklist.length
          ? b.checklist.filter((item) => item.completed).length / b.checklist.length
          : 0;
        return bPct - aPct;
      }
      const aDays = getDeadlineInfo(a.deadline).daysRemaining;
      const bDays = getDeadlineInfo(b.deadline).daysRemaining;
      if (aDays === null && bDays === null) return 0;
      if (aDays === null) return 1;
      if (bDays === null) return -1;
      return aDays - bDays;
    });
  }, [activeApps, effectiveFolderFilter, searchQuery, sortBy, folderMap]);

  return (
    <div className="space-y-6 animate-gentle-in">
      {/* Clean heading directly on the Bordeaux canvas — zero hero box, zero stats */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-1">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-[-0.015em] text-[#FFF6F7] leading-none">
            {t.active.title}
          </h1>
          <p className="mt-2 text-sm text-[#EBCED5]">{t.active.subtitle}</p>
        </div>

        {hasSampleData && (
          <button
            type="button"
            onClick={onClearSampleData}
            className="self-start sm:self-auto text-xs font-semibold text-[#F8D0DA] underline underline-offset-4 decoration-[#F8D0DA]/50 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            {t.active.clearSamples}
          </button>
        )}
      </div>

      {/* Custom Folders filter bar with inline + creator button */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <div
            role="tablist"
            aria-label={t.folders.folderLabel}
            className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-[#340A16]/80 dark:bg-[#230911]/90 border border-white/15 flex-wrap"
          >
            <button
              type="button"
              role="tab"
              aria-selected={effectiveFolderFilter === 'all'}
              onClick={() => setSelectedFolderId('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                effectiveFolderFilter === 'all'
                  ? 'bg-[#FFF5F6] text-[#4A0F20] shadow-sm'
                  : 'text-[#F0D4DB] hover:text-white hover:bg-white/10'
              }`}
            >
              {t.all}
            </button>

            {folders.map((folder) => {
              const isSelected = effectiveFolderFilter === folder.id;
              const visual = FOLDER_VISUALS[folder.color];
              return (
                <button
                  key={folder.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedFolderId(folder.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                    isSelected
                      ? `${visual.activeTab} shadow-sm`
                      : 'border-transparent text-[#F0D4DB] hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      isSelected ? 'bg-white' : ''
                    }`}
                    style={
                      isSelected ? undefined : {backgroundColor: visual.swatchHex}
                    }
                  />
                  <span>{folder.name}</span>
                </button>
              );
            })}

            {/* Dedicated + button to create & color-code a new folder */}
            <button
              type="button"
              onClick={onNewFolder}
              aria-label={t.folders.addFolderBtn}
              title={t.folders.addFolderBtn}
              className="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-dashed border-white/35 text-[#FFE8EC] hover:border-white hover:bg-white/14 hover:text-white transition-colors cursor-pointer shrink-0 ml-0.5"
            >
              <Plus className="w-4 h-4" strokeWidth={2.25} />
            </button>
          </div>

          {/* Edit currently selected folder */}
          {activeFolderObj && (
            <button
              type="button"
              onClick={() => onEditFolder(activeFolderObj)}
              aria-label={t.folders.editFolderAria(activeFolderObj.name)}
              title={t.folders.editFolderAria(activeFolderObj.name)}
              className="p-2 rounded-xl border border-white/20 bg-white/8 text-[#F5D6DE] hover:text-white hover:bg-white/16 transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 text-[#E3BDC7] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.active.searchPlaceholder}
              aria-label={t.active.searchPlaceholder}
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#340A16]/75 dark:bg-[#230911]/85 border border-white/18 text-xs text-white placeholder:text-[#D9AAB6] focus:border-[#F7C7D2] transition-colors"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort applications"
            className="px-3 py-2 rounded-xl bg-[#340A16]/75 dark:bg-[#230911]/85 border border-white/18 text-xs font-semibold text-[#FFF4F5] focus:border-[#F7C7D2] transition-colors cursor-pointer"
          >
            <option value="deadline" className="bg-[#340A16] text-white">
              {t.active.sortDeadline}
            </option>
            <option value="progress" className="bg-[#340A16] text-white">
              {t.active.sortProgress}
            </option>
            <option value="newest" className="bg-[#340A16] text-white">
              {t.active.sortNewest}
            </option>
          </select>
        </div>
      </div>

      {/* Crisp Porcelain Cards floating off the Bordeaux canvas */}
      {filteredApps.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/30 bg-[#360A17]/60 dark:bg-[#240A12]/70 px-6 py-16 text-center">
          <h2 className="font-display text-3xl font-semibold text-[#FFF5F6]">
            {activeApps.length === 0
              ? t.active.emptyTitle
              : t.active.emptyNoMatchTitle}
          </h2>
          <p className="mt-2 text-sm text-[#EBCED5] max-w-md mx-auto leading-relaxed">
            {activeApps.length === 0
              ? t.active.emptyDesc
              : t.active.emptyNoMatchDesc}
          </p>
          {activeApps.length === 0 ? (
            <button
              type="button"
              onClick={() =>
                onNewApplication(
                  effectiveFolderFilter !== 'all' ? effectiveFolderFilter : null
                )
              }
              className="cta-ivory mt-6 inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.active.addFirst}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSelectedFolderId('all');
                setSearchQuery('');
              }}
              className="cta-ivory mt-5 px-5 py-2 rounded-full text-xs font-semibold cursor-pointer"
            >
              {t.active.resetFilters}
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {filteredApps.map((app) => (
            <ApplicationCard
              key={app.id}
              application={app}
              folder={app.folderId ? folderMap.get(app.folderId) ?? null : null}
              documents={documents}
              t={t}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggleTask={onToggleTask}
              onAddTask={onAddTask}
              onUpdateTask={onUpdateTask}
              onDeleteTask={onDeleteTask}
              onToggleDocument={onToggleDocument}
              onPreviewDocument={onPreviewDocument}
              onGoToLibrary={onGoToLibrary}
              onSubmitApplication={onSubmitApplication}
            />
          ))}
        </div>
      )}
    </div>
  );
}
