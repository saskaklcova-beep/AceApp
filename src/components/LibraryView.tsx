import {useMemo, useRef, useState, type DragEvent} from 'react';
import {
  Check,
  Download,
  Eye,
  FileText,
  Pencil,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {Translations} from '../i18n';
import {DOC_TAG_VISUALS} from '../lib/categoryTheme';
import {formatFileSize} from '../lib/dateUtils';
import {getDocumentRecord} from '../lib/db';
import {
  DOCUMENT_TAGS,
  type Application,
  type DocumentTag,
  type LibraryDocumentMeta,
} from '../types';

interface LibraryViewProps {
  documents: LibraryDocumentMeta[];
  applications: Application[];
  isLoading: boolean;
  locale: string;
  t: Translations;
  onUploadFiles: (files: File[], tag: DocumentTag) => Promise<void>;
  onUpdateDocument: (
    id: string,
    updates: {name?: string; tag?: DocumentTag}
  ) => Promise<void>;
  onDeleteDocument: (doc: LibraryDocumentMeta, linkedCount: number) => void;
  onPreviewDocument: (docId: string) => void;
}

const LIBRARY_HERO_IMAGE =
  '/src/assets/images/library_folio_flatlay_1798500613893.jpg';

export function LibraryView({
  documents,
  applications,
  isLoading,
  locale,
  t,
  onUploadFiles,
  onUpdateDocument,
  onDeleteDocument,
  onPreviewDocument,
}: LibraryViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadTag, setUploadTag] = useState<DocumentTag>('CV');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [imageError, setImageError] = useState(false);

  const [tagFilter, setTagFilter] = useState<'All' | DocumentTag>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editingTag, setEditingTag] = useState<DocumentTag>('CV');

  const linkedCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const app of applications) {
      for (const docId of app.attachedDocIds) {
        map.set(docId, (map.get(docId) ?? 0) + 1);
      }
    }
    return map;
  }, [applications]);

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return documents.filter((doc) => {
      if (tagFilter !== 'All' && doc.tag !== tagFilter) return false;
      if (!q) return true;
      return (
        doc.name.toLowerCase().includes(q) || doc.tag.toLowerCase().includes(q)
      );
    });
  }, [documents, tagFilter, searchQuery]);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setIsUploading(true);
    try {
      await onUploadFiles(Array.from(fileList), uploadTag);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    void handleFiles(e.dataTransfer.files);
  };

  const handleDownload = async (doc: LibraryDocumentMeta) => {
    const record = await getDocumentRecord(doc.id);
    if (!record) return;
    const url = URL.createObjectURL(record.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = record.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const startEdit = (doc: LibraryDocumentMeta) => {
    setEditingId(doc.id);
    setEditingName(doc.name);
    setEditingTag(doc.tag);
  };

  const commitEdit = async () => {
    if (!editingId) return;
    await onUpdateDocument(editingId, {
      name: editingName.trim() || undefined,
      tag: editingTag,
    });
    setEditingId(null);
  };

  const formatUploadedDate = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString(locale, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-8 animate-gentle-in">
      {/* Crisp white editorial folio header popping off Bordeaux canvas */}
      <section className="hero-frame rounded-3xl overflow-hidden border border-[#ECDCE1] dark:border-[#522130] bg-white dark:bg-[#250B13] grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
          <p className="text-xs font-semibold text-[#7A1833] dark:text-[#F4A7BE]">
            {t.library.kicker}
          </p>
          <h1 className="mt-2 font-display text-5xl sm:text-6xl font-semibold tracking-[-0.02em] leading-[0.98] text-[#241016] dark:text-[#FFF2F4]">
            {t.library.title}{' '}
            <span className="italic text-[#8F2142] dark:text-[#F082A0]">
              {t.library.titleAccent}
            </span>
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#694B54] dark:text-[#D1AEB9] max-w-lg leading-relaxed">
            {t.library.subtitle}
          </p>
          <p className="mt-4 text-xs font-semibold text-[#165443] dark:text-[#7FDAC1] tabular-nums">
            {t.library.savedCount(documents.length)}
          </p>
        </div>

        <div className="lg:col-span-5 relative min-h-[210px] sm:min-h-[240px] lg:min-h-full bg-[#EFE6DA] dark:bg-[#2D0F18]">
          {!imageError ? (
            <img
              src={LIBRARY_HERO_IMAGE}
              alt="Blush rose linen document folder tied with silk ribbon beside cotton resume sheets and brass paperclips"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#F7E6EB] to-[#F2EAF9] dark:from-[#401522] dark:to-[#2E1A3E]" />
          )}
        </div>
      </section>

      {/* Drag-and-drop upload desk */}
      <section
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`rounded-3xl border-2 border-dashed transition-all px-6 py-9 sm:py-11 text-center ${
          isDragging
            ? 'bg-[#FFF5F7] dark:bg-[#3A1622] border-[#FFF5F7] dark:border-[#F082A0] text-[#241016] dark:text-white scale-[1.005]'
            : 'bg-white dark:bg-[#250B13] border-[#D8B8C2] dark:border-[#6B3244] hover:border-[#7A1833] dark:hover:border-[#E06C8E]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={(e) => void handleFiles(e.target.files)}
          className="hidden"
          aria-label="Upload documents"
        />

        <div className="wax-seal mx-auto w-14 h-14 rounded-full bg-[#F7E6EB] dark:bg-[#401522] border-2 border-[#B34B69] dark:border-[#DE7596] text-[#7A1833] dark:text-[#F4A7BE] flex items-center justify-center mb-4">
          <Upload className="w-6 h-6" strokeWidth={1.75} />
        </div>

        <h2 className="font-display text-3xl font-semibold text-[#241016] dark:text-[#FFF2F4]">
          {isDragging ? t.library.dropActive : t.library.dropIdle}
        </h2>
        <p className="mt-1.5 text-sm text-[#694B54] dark:text-[#D1AEB9]">
          {t.library.dropHint}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#694B54] dark:text-[#D1AEB9]">
            <span>{t.library.labelAs}</span>
            <select
              value={uploadTag}
              onChange={(e) => setUploadTag(e.target.value as DocumentTag)}
              className="px-3.5 py-2.5 rounded-xl bg-[#FCF8F9] dark:bg-[#19060C] border border-[#E5CFD6] dark:border-[#522130] text-xs font-semibold text-[#241016] dark:text-[#FFF2F4] focus:border-[#7A1833] cursor-pointer"
            >
              {DOCUMENT_TAGS.map((tag) => (
                <option key={tag} value={tag}>
                  {t.docTags[tag]}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="cta-bordeaux inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold disabled:opacity-60 transition-all cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            <span>{isUploading ? t.library.saving : t.library.chooseFiles}</span>
          </button>
        </div>
      </section>

      {/* Filter & search bar */}
      {documents.length > 0 && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter documents by label"
            className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-[#340A16]/85 dark:bg-[#230911]/90 border border-white/15 w-fit overflow-x-auto max-w-full"
          >
            {(['All', ...DOCUMENT_TAGS] as const).map((tag) => {
              const isActive = tagFilter === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setTagFilter(tag)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#FFF5F6] text-[#4A0F20] shadow-sm'
                      : 'text-[#F0D4DB] hover:text-white hover:bg-white/10'
                  }`}
                >
                  {tag === 'All' ? t.all : t.docTags[tag]}
                </button>
              );
            })}
          </div>

          <div className="relative sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#E3BDC7] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.library.searchPlaceholder}
              aria-label={t.library.searchPlaceholder}
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#340A16]/75 dark:bg-[#230911]/85 border border-white/18 text-xs text-white placeholder:text-[#D9AAB6] focus:border-[#F7C7D2] transition-colors"
            />
          </div>
        </div>
      )}

      {/* Document folio cards */}
      {isLoading ? (
        <div className="rounded-2xl border border-white/20 bg-[#340A16]/60 p-8 text-center text-sm text-[#F0D4DB]">
          {t.library.loading}
        </div>
      ) : documents.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/30 bg-[#360A17]/60 px-6 py-14 text-center">
          <FileText
            className="w-9 h-9 text-[#F4B8C8] mx-auto mb-3"
            strokeWidth={1.5}
          />
          <h3 className="font-display text-3xl font-semibold text-[#FFF5F6]">
            {t.library.emptyTitle}
          </h3>
          <p className="mt-1.5 text-sm text-[#EBCED5] max-w-md mx-auto leading-relaxed">
            {t.library.emptyDesc}
          </p>
        </div>
      ) : filteredDocs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/30 bg-[#360A17]/60 px-6 py-10 text-center">
          <p className="text-sm text-[#EBCED5]">{t.library.noMatch}</p>
          <button
            type="button"
            onClick={() => {
              setTagFilter('All');
              setSearchQuery('');
            }}
            className="cta-ivory mt-4 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
          >
            {t.library.showAll}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredDocs.map((doc) => {
            const count = linkedCounts.get(doc.id) ?? 0;
            const isEditing = editingId === doc.id;
            const tagVisual = DOC_TAG_VISUALS[doc.tag];

            return (
              <article
                key={doc.id}
                className="paper-card rounded-2xl overflow-hidden flex flex-col"
              >
                <div className={`h-2 w-full ${tagVisual.stripe}`} aria-hidden="true" />
                <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`wax-seal w-11 h-11 rounded-2xl ${tagVisual.iconBg} ${tagVisual.iconText} flex items-center justify-center shrink-0`}
                    >
                      <FileText className="w-5 h-5" strokeWidth={1.75} />
                    </div>

                    {isEditing ? (
                      <div className="flex-1 space-y-2 min-w-0">
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') void commitEdit();
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          autoFocus
                          className="w-full px-3 py-1.5 rounded-lg bg-[#FCF8F9] dark:bg-[#19060C] border border-[#7A1833] text-sm text-[#241016] dark:text-[#FFF2F4]"
                        />
                        <div className="flex items-center gap-2">
                          <select
                            value={editingTag}
                            onChange={(e) =>
                              setEditingTag(e.target.value as DocumentTag)
                            }
                            className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#FCF8F9] dark:bg-[#19060C] border border-[#E5CFD6] dark:border-[#522130] text-xs font-medium text-[#241016] dark:text-[#FFF2F4]"
                          >
                            {DOCUMENT_TAGS.map((tg) => (
                              <option key={tg} value={tg}>
                                {t.docTags[tg]}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => void commitEdit()}
                            aria-label="Save changes"
                            className="p-1.5 rounded-full bg-[#7A1833] text-white hover:bg-[#5C1127] cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            aria-label="Cancel rename"
                            className="p-1.5 rounded-full text-[#694B54] dark:text-[#D1AEB9] hover:bg-[#F5EBEF] dark:hover:bg-[#3A1622] cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="min-w-0 flex-1">
                        <p className={`text-xs font-semibold ${tagVisual.labelText}`}>
                          {t.docTags[doc.tag]}
                        </p>
                        <button
                          type="button"
                          onClick={() => onPreviewDocument(doc.id)}
                          className="mt-0.5 text-left font-display text-2xl font-semibold text-[#241016] dark:text-[#FFF2F4] hover:text-[#7A1833] dark:hover:text-[#F4A7BE] transition-colors truncate block max-w-full cursor-pointer leading-tight"
                        >
                          {doc.name}
                        </button>
                        <p className="mt-1 text-xs text-[#694B54] dark:text-[#D1AEB9] tabular-nums">
                          {formatFileSize(doc.size)} · {t.library.added}{' '}
                          {formatUploadedDate(doc.uploadedAt)}
                          {count > 0 ? ` · ${t.library.linkedTo(count)}` : ''}
                        </p>
                      </div>
                    )}
                  </div>

                  {!isEditing && (
                    <div className="pt-3 border-t border-[#ECDCE1] dark:border-[#4A1E2C] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onPreviewDocument(doc.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FCF8F9] dark:bg-[#19060C] border border-[#E5CFD6] dark:border-[#522130] text-xs font-semibold text-[#241016] dark:text-[#FFF2F4] hover:border-[#7A1833] hover:bg-[#F7E6EB] dark:hover:bg-[#401522] transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#7A1833] dark:text-[#F4A7BE]" />
                        <span>{t.library.preview}</span>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => void handleDownload(doc)}
                          aria-label={t.library.download}
                          className="p-2 rounded-full text-[#694B54] dark:text-[#D1AEB9] hover:text-[#241016] dark:hover:text-white hover:bg-[#F5EBEF] dark:hover:bg-[#3A1622] transition-colors cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(doc)}
                          aria-label={`Rename ${doc.name}`}
                          className="p-2 rounded-full text-[#694B54] dark:text-[#D1AEB9] hover:text-[#241016] dark:hover:text-white hover:bg-[#F5EBEF] dark:hover:bg-[#3A1622] transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteDocument(doc, count)}
                          aria-label={`Delete ${doc.name}`}
                          className="p-2 rounded-full text-[#694B54] dark:text-[#D1AEB9] hover:text-[#A62F1F] dark:hover:text-[#F4A696] hover:bg-[#FCEBE7] dark:hover:bg-[#3A1C16] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
