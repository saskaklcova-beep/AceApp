import {useEffect, useState, type FormEvent} from 'react';
import {Check, Trash2, X} from 'lucide-react';
import type {Translations} from '../i18n';
import {FOLDER_VISUALS} from '../lib/categoryTheme';
import {
  FOLDER_COLOR_KEYS,
  type Folder,
  type FolderColorKey,
} from '../types';

interface FolderModalProps {
  open: boolean;
  editingFolder: Folder | null;
  linkedAppCount: number;
  t: Translations;
  onClose: () => void;
  onSave: (name: string, color: FolderColorKey, editingId?: string) => void;
  onDelete?: (folder: Folder) => void;
}

export function FolderModal({
  open,
  editingFolder,
  linkedAppCount,
  t,
  onClose,
  onSave,
  onDelete,
}: FolderModalProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState<FolderColorKey>('emerald');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingFolder) {
      setName(editingFolder.name);
      setColor(editingFolder.color);
    } else {
      setName('');
      setColor('rose');
    }
    setError('');
  }, [open, editingFolder]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const visual = FOLDER_VISUALS[color];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError(t.folders.nameRequired);
      return;
    }
    onSave(trimmed, color, editingFolder?.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-[#18040A]/65 backdrop-blur-[3px] overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-labelledby="folder-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[442.667px] max-h-[88vh] rounded-2xl bg-white dark:bg-[#250B13] border border-[#ECDCE1] dark:border-[#522130] shadow-[0_24px_56px_-20px_rgba(16,2,6,0.68)] flex flex-col overflow-hidden animate-gentle-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`h-1.5 w-full shrink-0 ${visual.topStripe}`}
          aria-hidden="true"
        />

        {/* Compact 50px header */}
        <div className="w-full h-[50px] px-5 border-b border-[#ECDCE1] dark:border-[#4A1E2C] flex items-center justify-between gap-3 shrink-0 bg-[#FCF8F9] dark:bg-[#1E080F]">
          <h2
            id="folder-modal-title"
            className="font-display text-2xl font-semibold text-[#241016] dark:text-[#FFF2F4] leading-none truncate"
          >
            {editingFolder ? t.folders.editTitle : t.folders.newTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 -mr-1.5 rounded-full text-[#694B54] dark:text-[#D1AEB9] hover:text-[#241016] dark:hover:text-white hover:bg-[#F5EBEF] dark:hover:bg-[#3A1622] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 min-h-0 overflow-y-auto px-5 py-3.5 space-y-3">
            {error && (
              <p className="text-xs font-medium text-[#8C3322] dark:text-[#F4A696] bg-[#FCEBE7] dark:bg-[#3A1C16] rounded-lg px-3 py-1.5">
                {error}
              </p>
            )}

            <div>
              <label
                htmlFor="folder-name-input"
                className="block text-xs font-semibold text-[#694B54] dark:text-[#D1AEB9] mb-1"
              >
                {t.folders.nameLabel}
              </label>
              <input
                id="folder-name-input"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                placeholder={t.folders.namePlaceholder}
                autoFocus
                maxLength={32}
                className="w-full px-3 py-2 rounded-xl bg-[#FCF8F9] dark:bg-[#19060C] border border-[#E5CFD6] dark:border-[#592636] text-sm text-[#241016] dark:text-[#FFF2F4] placeholder:text-[#A38790] dark:placeholder:text-[#8E6774] focus:border-[#7A1833] dark:focus:border-[#E06C8E] transition-colors"
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-[#694B54] dark:text-[#D1AEB9] mb-1.5">
                {t.folders.colorLabel}
              </p>
              <div className="grid grid-cols-4 gap-2">
                {FOLDER_COLOR_KEYS.map((key) => {
                  const v = FOLDER_VISUALS[key];
                  const active = color === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setColor(key)}
                      aria-pressed={active}
                      title={v.label}
                      className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border transition-all cursor-pointer ${
                        active
                          ? 'border-[#241016] dark:border-[#FFF2F4] bg-[#FCF6F8] dark:bg-[#3A1622]'
                          : 'border-[#ECDCE1] dark:border-[#4A1E2C] hover:border-[#C2A4AE] dark:hover:border-[#7D354B]'
                      }`}
                    >
                      <span
                        className="w-6 h-6 rounded-full flex items-center justify-center text-white shadow-sm"
                        style={{backgroundColor: v.swatchHex}}
                      >
                        {active && (
                          <Check className="w-3 h-3" strokeWidth={2.75} />
                        )}
                      </span>
                      <span className="text-[10.5px] leading-tight font-medium text-[#241016] dark:text-[#F0DCE2] truncate max-w-full">
                        {v.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#694B54] dark:text-[#D1AEB9] pt-0.5">
              <span>{t.folders.previewLabel}:</span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${visual.activeTab}`}
              >
                <span>{name.trim() || t.folders.previewFallback}</span>
              </span>
            </div>
          </div>

          <div className="px-5 py-3 border-t border-[#ECDCE1] dark:border-[#4A1E2C] bg-[#FCF8F9] dark:bg-[#1E080F] flex items-center justify-between gap-2 shrink-0">
            {editingFolder && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDelete(editingFolder);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#8C3322] dark:text-[#F4A696] hover:underline cursor-pointer"
                title={
                  linkedAppCount > 0
                    ? t.folders.deleteLinkedHint(linkedAppCount)
                    : undefined
                }
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.folders.deleteBtn}</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 rounded-full border border-[#E5CFD6] dark:border-[#592636] bg-white dark:bg-[#19060C] text-xs font-semibold text-[#241016] dark:text-[#FFF2F4] hover:bg-[#F5EBEF] dark:hover:bg-[#3A1622] transition-colors cursor-pointer"
              >
                {t.modal.cancel}
              </button>
              <button
                type="submit"
                className="cta-bordeaux px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer"
              >
                {editingFolder ? t.folders.saveBtn : t.folders.createBtn}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
