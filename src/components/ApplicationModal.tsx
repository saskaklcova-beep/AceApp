import {useEffect, useState, type FormEvent} from 'react';
import {Check, Eye, Paperclip, Plus, X} from 'lucide-react';
import type {Translations} from '../i18n';
import {FOLDER_VISUALS, getFolderVisual} from '../lib/categoryTheme';
import {generateId} from '../lib/db';
import {
  DEFAULT_CHECKLIST_PRESET,
  type Application,
  type ChecklistItem,
  type Folder,
  type LibraryDocumentMeta,
} from '../types';

interface ApplicationModalProps {
  open: boolean;
  editingApp: Application | null;
  defaultFolderId: string | null;
  folders: Folder[];
  documents: LibraryDocumentMeta[];
  t: Translations;
  suppressEscape?: boolean;
  onClose: () => void;
  onRequestNewFolder: () => void;
  onPreviewDocument: (docId: string) => void;
  onSave: (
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
  ) => void;
}

export function ApplicationModal({
  open,
  editingApp,
  defaultFolderId,
  folders,
  documents,
  t,
  suppressEscape = false,
  onClose,
  onRequestNewFolder,
  onPreviewDocument,
  onSave,
}: ApplicationModalProps) {
  const [organization, setOrganization] = useState('');
  const [role, setRole] = useState('');
  const [folderId, setFolderId] = useState<string | null>(null);
  const [url, setUrl] = useState('');
  const [deadline, setDeadline] = useState('');
  const [notes, setNotes] = useState('');
  const [attachedDocIds, setAttachedDocIds] = useState<string[]>([]);
  const [includeStarterTasks, setIncludeStarterTasks] = useState(true);
  const [formError, setFormError] = useState('');

  const [prevFoldersLen, setPrevFoldersLen] = useState(folders.length);
  useEffect(() => {
    if (open && folders.length > prevFoldersLen) {
      const newest = folders[folders.length - 1];
      if (newest) setFolderId(newest.id);
    }
    setPrevFoldersLen(folders.length);
  }, [folders, open, prevFoldersLen]);

  useEffect(() => {
    if (!open) return;
    if (editingApp) {
      setOrganization(editingApp.organization);
      setRole(editingApp.role);
      setFolderId(editingApp.folderId);
      setUrl(editingApp.url);
      setDeadline(editingApp.deadline);
      setNotes(editingApp.notes);
      setAttachedDocIds(editingApp.attachedDocIds);
      setIncludeStarterTasks(false);
    } else {
      setOrganization('');
      setRole('');
      setFolderId(defaultFolderId ?? folders[0]?.id ?? null);
      setUrl('');
      setDeadline('');
      setNotes('');
      setAttachedDocIds([]);
      setIncludeStarterTasks(true);
    }
    setFormError('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingApp, defaultFolderId]);

  useEffect(() => {
    if (!open || suppressEscape) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, suppressEscape, onClose]);

  if (!open) return null;

  const selectedFolder = folderId
    ? folders.find((f) => f.id === folderId) ?? null
    : null;
  const visual = getFolderVisual(selectedFolder);

  const toggleDoc = (id: string) => {
    setAttachedDocIds((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const org = organization.trim();
    const title = role.trim();
    if (!org || !title) {
      setFormError(t.modal.requiredError);
      return;
    }

    const checklist =
      !editingApp && includeStarterTasks
        ? DEFAULT_CHECKLIST_PRESET.map((text) => ({
            id: generateId(),
            text,
            completed: false,
          }))
        : editingApp
        ? undefined
        : [];

    onSave(
      {
        organization: org,
        role: title,
        folderId,
        url: url.trim(),
        deadline,
        notes: notes.trim(),
        attachedDocIds,
        checklist,
      },
      editingApp?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#18040A]/60 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] rounded-2xl bg-white dark:bg-[#250B13] border border-[#ECDCE1] dark:border-[#522130] shadow-[0_28px_64px_-20px_rgba(16,2,6,0.68)] flex flex-col overflow-hidden animate-gentle-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`h-1.5 w-full shrink-0 ${visual.topStripe}`}
          aria-hidden="true"
        />

        <div className="px-5 py-3.5 border-b border-[#ECDCE1] dark:border-[#4A1E2C] flex items-center justify-between gap-4 bg-[#FCF8F9] dark:bg-[#1E080F] shrink-0">
          <div>
            <h2
              id="app-modal-title"
              className="font-display text-2xl font-semibold text-[#241016] dark:text-[#FFF2F4] leading-tight"
            >
              {editingApp ? t.modal.editTitle : t.modal.newTitle}
            </h2>
            <p className="text-xs text-[#694B54] dark:text-[#D1AEB9] mt-0.5">
              {t.modal.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="p-1.5 -mr-1 rounded-full text-[#694B54] dark:text-[#D1AEB9] hover:text-[#241016] dark:hover:text-white hover:bg-[#F5EBEF] dark:hover:bg-[#3A1622] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col flex-1 min-h-0"
        >
          <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-3.5">
            {formError && (
              <p className="text-xs font-medium text-[#8C3322] dark:text-[#F4A696] bg-[#FCEBE7] dark:bg-[#3A1C16] border border-[#DF8370] dark:border-[#8C3D2E] rounded-xl px-3 py-2">
                {formError}
              </p>
            )}

            {/* Compact folder selector */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#694B54] dark:text-[#D1AEB9]">
                  {t.folders.folderLabel}
                </label>
                <button
                  type="button"
                  onClick={onRequestNewFolder}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A1833] dark:text-[#F4A7BE] hover:underline cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>{t.folders.addFolderBtn}</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 p-2 rounded-xl bg-[#FCF8F9] dark:bg-[#19060C] border border-[#E5CFD6] dark:border-[#522130]">
                {folders.map((f) => {
                  const fv = FOLDER_VISUALS[f.color];
                  const selected = folderId === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFolderId(f.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                        selected
                          ? `${fv.activeTab} shadow-sm`
                          : 'bg-white dark:bg-[#250B13] border-[#E5CFD6] dark:border-[#522130] text-[#241016] dark:text-[#F0DCE2] hover:border-[#9E7884]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`w-1.5 h-1.5 rounded-full ${
                          selected ? 'bg-white' : ''
                        }`}
                        style={
                          selected ? undefined : {backgroundColor: fv.swatchHex}
                        }
                      />
                      <span>{f.name}</span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={onRequestNewFolder}
                  aria-label={t.folders.addFolderBtn}
                  title={t.folders.addFolderBtn}
                  className="inline-flex items-center justify-center w-6 h-6 rounded-full border border-dashed border-[#B78B99] dark:border-[#8E4F63] text-[#7A1833] dark:text-[#F4A7BE] hover:bg-[#F7E6EB] dark:hover:bg-[#3A1622] transition-colors cursor-pointer"
                >
                  <Plus className="w-3 h-3" strokeWidth={2.25} />
                </button>
              </div>
            </div>

            {/* 2-column compact row for Organization & Role */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="app-org"
                  className="block text-xs font-semibold text-[#694B54] dark:text-[#D1AEB9] mb-1"
                >
                  {t.modal.organization}
                </label>
                <input
                  id="app-org"
                  type="text"
                  value={organization}
                  onChange={(e) => {
                    setOrganization(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder={t.modal.organizationPlaceholder}
                  className="w-full px-3 py-2 rounded-xl bg-[#FCF8F9] dark:bg-[#19060C] border border-[#E5CFD6] dark:border-[#522130] text-sm text-[#241016] dark:text-[#FFF2F4] placeholder:text-[#A38790] dark:placeholder:text-[#8E6774] focus:border-[#7A1833] dark:focus:border-[#E06C8E] transition-colors"
                  autoFocus
                />
              </div>

              <div>
                <label
                  htmlFor="app-role"
                  className="block text-xs font-semibold text-[#694B54] dark:text-[#D1AEB9] mb-1"
                >
                  {t.modal.role}
                </label>
                <input
                  id="app-role"
                  type="text"
                  value={role}
                  onChange={(e) => {
                    setRole(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder={t.modal.rolePlaceholder}
                  className="w-full px-3 py-2 rounded-xl bg-[#FCF8F9] dark:bg-[#19060C] border border-[#E5CFD6] dark:border-[#522130] text-sm text-[#241016] dark:text-[#FFF2F4] placeholder:text-[#A38790] dark:placeholder:text-[#8E6774] focus:border-[#7A1833] dark:focus:border-[#E06C8E] transition-colors"
                />
              </div>
            </div>

            {/* 2-column compact row for Deadline & URL */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="app-deadline"
                  className="block text-xs font-semibold text-[#694B54] dark:text-[#D1AEB9] mb-1"
                >
                  {t.modal.deadline}
                </label>
                <input
                  id="app-deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FCF8F9] dark:bg-[#19060C] border border-[#E5CFD6] dark:border-[#522130] text-sm text-[#241016] dark:text-[#FFF2F4] tabular-nums focus:border-[#7A1833] dark:focus:border-[#E06C8E] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="app-url"
                  className="block text-xs font-semibold text-[#694B54] dark:text-[#D1AEB9] mb-1"
                >
                  {t.modal.url}
                </label>
                <input
                  id="app-url"
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl bg-[#FCF8F9] dark:bg-[#19060C] border border-[#E5CFD6] dark:border-[#522130] text-sm text-[#241016] dark:text-[#FFF2F4] placeholder:text-[#A38790] dark:placeholder:text-[#8E6774] focus:border-[#7A1833] dark:focus:border-[#E06C8E] transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="app-notes"
                className="block text-xs font-semibold text-[#694B54] dark:text-[#D1AEB9] mb-1"
              >
                {t.modal.notes}
              </label>
              <textarea
                id="app-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t.modal.notesPlaceholder}
                className="w-full px-3 py-2 rounded-xl bg-[#FCF8F9] dark:bg-[#19060C] border border-[#E5CFD6] dark:border-[#522130] text-sm text-[#241016] dark:text-[#FFF2F4] placeholder:text-[#A38790] dark:placeholder:text-[#8E6774] focus:border-[#7A1833] dark:focus:border-[#E06C8E] transition-colors resize-none"
              />
            </div>

            {!editingApp && (
              <label className="flex items-start gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeStarterTasks}
                  onChange={(e) => setIncludeStarterTasks(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded accent-[#7A1833] cursor-pointer shrink-0"
                />
                <span className="text-xs leading-snug text-[#241016] dark:text-[#FFF2F4]">
                  {t.modal.prefillChecklist(
                    (selectedFolder?.name ?? t.folders.folderLabel).toLowerCase()
                  )}{' '}
                  <span className="text-[#694B54] dark:text-[#D1AEB9]">
                    — {t.modal.prefillHint}
                  </span>
                </span>
              </label>
            )}

            {documents.length > 0 && (
              <div className="pt-2.5 border-t border-[#ECDCE1] dark:border-[#4A1E2C]">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#694B54] dark:text-[#D1AEB9] mb-1.5">
                  <Paperclip className="w-3.5 h-3.5" />
                  {t.modal.attachFromLibrary}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-28 overflow-y-auto pr-1">
                  {documents.map((doc) => {
                    const selected = attachedDocIds.includes(doc.id);
                    return (
                      <div
                        key={doc.id}
                        className={`flex items-center justify-between gap-1 px-2.5 py-1.5 rounded-lg border text-xs transition-colors ${
                          selected
                            ? 'bg-[#F7E6EB] dark:bg-[#401522] border-[#7A1833] dark:border-[#E06C8E] text-[#6B132C] dark:text-[#F4A7BE]'
                            : 'bg-[#FCF8F9] dark:bg-[#19060C] border-[#E5CFD6] dark:border-[#522130] text-[#694B54] dark:text-[#D1AEB9] hover:border-[#9E7884]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleDoc(doc.id)}
                          className="flex-1 min-w-0 flex items-center gap-1.5 text-left cursor-pointer"
                        >
                          <span className="truncate font-semibold">
                            {doc.name}
                          </span>
                          {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => onPreviewDocument(doc.id)}
                          aria-label={`${t.library.preview} ${doc.name}`}
                          title={t.library.preview}
                          className="p-1 rounded-md text-[#694B54] dark:text-[#D1AEB9] hover:text-[#7A1833] dark:hover:text-[#F4A7BE] hover:bg-white/70 dark:hover:bg-black/25 transition-colors cursor-pointer shrink-0"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Pinned footer always visible on desktop */}
          <div className="px-5 py-3.5 border-t border-[#ECDCE1] dark:border-[#4A1E2C] bg-[#FCF8F9] dark:bg-[#1E080F] flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full border border-[#E5CFD6] dark:border-[#522130] bg-white dark:bg-[#250B13] text-xs font-semibold text-[#241016] dark:text-[#FFF2F4] hover:bg-[#F5EBEF] dark:hover:bg-[#3A1622] transition-colors cursor-pointer"
            >
              {t.modal.cancel}
            </button>
            <button
              type="submit"
              className="cta-bordeaux px-5 py-2 rounded-full text-xs font-semibold cursor-pointer"
            >
              {editingApp ? t.modal.saveChanges : t.modal.addApplication}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
