import {useState, type FormEvent} from 'react';
import {
  Check,
  ExternalLink,
  Eye,
  FileText,
  Paperclip,
  Pencil,
  Plus,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import type {Translations} from '../i18n';
import {getFolderVisual, getOrgMonogram} from '../lib/categoryTheme';
import {getDeadlineInfo, safeExternalUrl} from '../lib/dateUtils';
import type {Application, Folder, LibraryDocumentMeta} from '../types';

interface ApplicationCardProps {
  application: Application;
  folder: Folder | null;
  documents: LibraryDocumentMeta[];
  t: Translations;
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

export function ApplicationCard({
  application,
  folder,
  documents,
  t,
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
}: ApplicationCardProps) {
  const [newTaskText, setNewTaskText] = useState('');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTaskText, setEditingTaskText] = useState('');
  const [showDocPicker, setShowDocPicker] = useState(false);

  const visual = getFolderVisual(folder);
  const monogram = getOrgMonogram(application.organization);

  const deadlineInfo = getDeadlineInfo(application.deadline);
  const deadlineLabel =
    deadlineInfo.daysRemaining === null
      ? t.card.noDeadline
      : deadlineInfo.daysRemaining < 0
      ? t.card.pastDeadline(Math.abs(deadlineInfo.daysRemaining))
      : deadlineInfo.daysRemaining === 0
      ? t.card.dueToday
      : deadlineInfo.daysRemaining === 1
      ? t.card.dueTomorrow
      : t.card.dueInDays(deadlineInfo.daysRemaining);

  const totalTasks = application.checklist.length;
  const completedTasks = application.checklist.filter((item) => item.completed).length;
  const progressPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const allTasksComplete = totalTasks > 0 && completedTasks === totalTasks;

  const attachedDocs = documents.filter((d) =>
    application.attachedDocIds.includes(d.id)
  );

  const handleAddTaskSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskText.trim();
    if (!trimmed) return;
    onAddTask(application.id, trimmed);
    setNewTaskText('');
  };

  const commitTaskEdit = (taskId: string) => {
    const trimmed = editingTaskText.trim();
    if (trimmed) {
      onUpdateTask(application.id, taskId, trimmed);
    }
    setEditingTaskId(null);
    setEditingTaskText('');
  };

  const deadlineTextClass =
    deadlineInfo.tone === 'overdue'
      ? 'text-[#A62F1F] dark:text-[#F4A696] font-semibold'
      : deadlineInfo.tone === 'soon'
      ? 'text-[#8C5206] dark:text-[#F7C974] font-semibold'
      : 'text-[#694B54] dark:text-[#D1AEB9]';

  const statusTextClass =
    application.workStatus === 'In Progress'
      ? 'text-[#8C5206] dark:text-[#F7C974] font-medium'
      : 'text-[#694B54] dark:text-[#D1AEB9]';

  return (
    <article
      className={`paper-card rounded-2xl overflow-hidden flex flex-col animate-gentle-in ${
        allTasksComplete ? 'paper-card-ready' : ''
      }`}
    >
      {/* Color-coded folder top stripe */}
      <div className={`h-2 w-full ${visual.topStripe}`} aria-hidden="true" />

      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div
              aria-hidden="true"
              className={`wax-seal w-12 h-12 rounded-full border-2 ${visual.sealBg} ${visual.sealBorder} ${visual.sealText} font-display italic font-bold text-lg flex items-center justify-center shrink-0 mt-0.5`}
            >
              {monogram}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs tabular-nums">
                <span className={`font-semibold ${visual.labelText}`}>
                  {folder ? folder.name : t.folders.uncategorized}
                </span>
                <span
                  aria-hidden="true"
                  className="text-[#CBB5BC] dark:text-[#6B3949]"
                >
                  ·
                </span>
                <span className={deadlineTextClass}>{deadlineLabel}</span>
                <span
                  aria-hidden="true"
                  className="text-[#CBB5BC] dark:text-[#6B3949]"
                >
                  ·
                </span>
                <span className={statusTextClass}>
                  {application.workStatus === 'In Progress'
                    ? t.card.inProgress
                    : t.card.notStarted}
                </span>
              </div>

              <h3 className="mt-1 font-display text-[1.8rem] font-semibold tracking-[-0.015em] text-[#241016] dark:text-[#FFF2F4] leading-[1.08]">
                {application.organization}
              </h3>

              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                <p className="text-sm text-[#694B54] dark:text-[#D1AEB9]">
                  {application.role}
                </p>
                {application.url && (
                  <a
                    href={safeExternalUrl(application.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A1833] dark:text-[#F4A7BE] hover:text-[#241016] dark:hover:text-white underline underline-offset-4 decoration-[#D99DAF] dark:decoration-[#9B2F4F] transition-colors whitespace-nowrap"
                  >
                    <span>{t.card.portal}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 -mr-1.5 -mt-1 shrink-0">
            <button
              type="button"
              onClick={() => onEdit(application)}
              aria-label={`Edit ${application.organization}`}
              className="p-2 rounded-full text-[#694B54] dark:text-[#D1AEB9] hover:text-[#241016] dark:hover:text-white hover:bg-[#F5EBEF] dark:hover:bg-[#3A1622] transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(application)}
              aria-label={`Delete ${application.organization}`}
              className="p-2 rounded-full text-[#694B54] dark:text-[#D1AEB9] hover:text-[#A62F1F] dark:hover:text-[#F4A696] hover:bg-[#FCEBE7] dark:hover:bg-[#3A1C16] transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {application.notes && (
          <p className="mt-4 text-sm leading-relaxed text-[#5C414A] dark:text-[#E0C3CC]">
            {application.notes}
          </p>
        )}

        {/* Checklist */}
        <div className="mt-5 pt-4 border-t border-[#ECDCE1] dark:border-[#4A1E2C]">
          <div className="flex items-baseline justify-between gap-2 mb-2.5">
            <span className="text-xs font-semibold text-[#241016] dark:text-[#FFF2F4]">
              {t.card.checklist}
            </span>
            <span className="text-xs font-medium tabular-nums">
              <span
                className={
                  allTasksComplete
                    ? 'text-[#165443] dark:text-[#7FDAC1] font-semibold'
                    : 'text-[#7A1833] dark:text-[#F4A7BE] font-semibold'
                }
              >
                {progressPct}%
              </span>
              <span className="text-[#694B54] dark:text-[#D1AEB9] ml-1.5">
                {totalTasks === 0
                  ? `· ${t.card.noTasksYet}`
                  : `· ${t.card.doneRatio(completedTasks, totalTasks)}`}
              </span>
            </span>
          </div>

          <div
            className="w-full h-2.5 rounded-full bg-[#F3E7EB] dark:bg-[#3A1622] overflow-hidden mb-4"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t.card.checklist}
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ease-out ${
                allTasksComplete
                  ? 'bg-gradient-to-r from-[#1F6E59] to-[#3A967D]'
                  : visual.topStripe
              }`}
              style={{width: `${progressPct}%`}}
            />
          </div>

          <ul className="space-y-1.5">
            {application.checklist.map((item) => {
              const isEditing = editingTaskId === item.id;
              return (
                <li
                  key={item.id}
                  className="group flex items-start gap-2.5 py-1 px-1.5 -mx-1.5 rounded-lg hover:bg-[#FCF5F7] dark:hover:bg-[#34121E] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onToggleTask(application.id, item.id)}
                    aria-label={
                      item.completed
                        ? `Mark "${item.text}" incomplete`
                        : `Mark "${item.text}" complete`
                    }
                    className={`mt-0.5 w-[18px] h-[18px] rounded-[6px] border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                      item.completed
                        ? 'bg-[#1F6E59] border-[#165443] text-white shadow-sm'
                        : 'bg-white dark:bg-[#19060C] border-[#CBB5BC] dark:border-[#6B3949] hover:border-[#7A1833] dark:hover:border-[#E06C8E]'
                    }`}
                  >
                    {item.completed && (
                      <Check className="w-3 h-3" strokeWidth={2.75} />
                    )}
                  </button>

                  {isEditing ? (
                    <input
                      type="text"
                      value={editingTaskText}
                      onChange={(e) => setEditingTaskText(e.target.value)}
                      onBlur={() => commitTaskEdit(item.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          commitTaskEdit(item.id);
                        } else if (e.key === 'Escape') {
                          setEditingTaskId(null);
                        }
                      }}
                      autoFocus
                      className="flex-1 text-sm text-[#241016] dark:text-[#FFF2F4] bg-white dark:bg-[#19060C] border border-[#7A1833] dark:border-[#E06C8E] rounded-md px-2 py-0.5"
                    />
                  ) : (
                    <span
                      onDoubleClick={() => {
                        setEditingTaskId(item.id);
                        setEditingTaskText(item.text);
                      }}
                      className={`flex-1 text-sm leading-snug cursor-pointer select-none ${
                        item.completed
                          ? 'text-[#967B84] dark:text-[#8E6A77] line-through decoration-[#CBB5BC] dark:decoration-[#6B3949]'
                          : 'text-[#241016] dark:text-[#FFF2F4]'
                      }`}
                      onClick={() => onToggleTask(application.id, item.id)}
                    >
                      {item.text}
                    </span>
                  )}

                  {!isEditing && (
                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTaskId(item.id);
                          setEditingTaskText(item.text);
                        }}
                        aria-label="Edit task"
                        className="p-1 text-[#694B54] dark:text-[#D1AEB9] hover:text-[#241016] dark:hover:text-white cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTask(application.id, item.id)}
                        aria-label="Delete task"
                        className="p-1 text-[#694B54] dark:text-[#D1AEB9] hover:text-[#A62F1F] dark:hover:text-[#F4A696] cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          <form
            onSubmit={handleAddTaskSubmit}
            className="mt-3 flex items-center gap-2"
          >
            <input
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              placeholder={t.card.addTaskPlaceholder}
              className="flex-1 bg-transparent border-b border-[#ECDCE1] dark:border-[#4A1E2C] focus:border-[#7A1833] dark:focus:border-[#E06C8E] py-1.5 text-sm text-[#241016] dark:text-[#FFF2F4] placeholder:text-[#A38790] dark:placeholder:text-[#8E6774] transition-colors outline-none"
            />
            <button
              type="submit"
              disabled={!newTaskText.trim()}
              aria-label={t.card.addTask}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold text-[#694B54] dark:text-[#D1AEB9] hover:text-[#7A1833] dark:hover:text-[#F4A7BE] hover:bg-[#F7E6EB] dark:hover:bg-[#401522] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.card.addTask}</span>
            </button>
          </form>

          {allTasksComplete && (
            <p className="mt-3 text-xs font-medium text-[#165443] dark:text-[#8BE0C6] bg-[#E4F4EF] dark:bg-[#14332A] rounded-xl px-3 py-2 leading-relaxed">
              {t.card.allCheckedNote}
            </p>
          )}
        </div>

        {/* Attached Documents */}
        <div className="mt-4 pt-3.5 border-t border-[#ECDCE1] dark:border-[#4A1E2C]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#694B54] dark:text-[#D1AEB9]">
              <Paperclip className="w-3.5 h-3.5 text-[#7A1833] dark:text-[#F4A7BE]" />
              <span>
                {t.card.documents}
                {attachedDocs.length > 0 ? ` (${attachedDocs.length})` : ''}
              </span>
            </span>
            <button
              type="button"
              onClick={() => setShowDocPicker((prev) => !prev)}
              className="text-xs font-semibold text-[#7A1833] dark:text-[#F4A7BE] hover:text-[#241016] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {showDocPicker ? t.card.done : t.card.attach}
            </button>
          </div>

          {attachedDocs.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
              {attachedDocs.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => onPreviewDocument(doc.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#241016] dark:text-[#FFF2F4] hover:text-[#7A1833] dark:hover:text-[#F4A7BE] underline underline-offset-4 decoration-[#ECDCE1] dark:decoration-[#6B3949] hover:decoration-[#7A1833] transition-colors cursor-pointer max-w-full"
                >
                  <FileText className="w-3 h-3 text-[#7A1833] dark:text-[#F4A7BE] shrink-0" />
                  <span className="truncate">{doc.name}</span>
                </button>
              ))}
            </div>
          )}

          {showDocPicker && (
            <div className="mt-2.5 pt-2.5 border-t border-dashed border-[#ECDCE1] dark:border-[#4A1E2C] space-y-1">
              {documents.length === 0 ? (
                <div className="flex items-center justify-between gap-2 text-xs text-[#694B54] dark:text-[#D1AEB9] py-1">
                  <span>{t.card.libraryEmpty}</span>
                  <button
                    type="button"
                    onClick={onGoToLibrary}
                    className="font-semibold text-[#7A1833] dark:text-[#F4A7BE] underline underline-offset-2 cursor-pointer whitespace-nowrap"
                  >
                    {t.card.uploadFiles}
                  </button>
                </div>
              ) : (
                documents.map((doc) => {
                  const isAttached = application.attachedDocIds.includes(doc.id);
                  return (
                    <div
                      key={doc.id}
                      className={`w-full flex items-center justify-between gap-1 px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                        isAttached
                          ? 'bg-[#F7E6EB] dark:bg-[#401522] text-[#6B132C] dark:text-[#F4A7BE] font-semibold'
                          : 'text-[#694B54] dark:text-[#D1AEB9] hover:bg-[#F5EBEF] dark:hover:bg-[#34121E] hover:text-[#241016] dark:hover:text-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleDocument(application.id, doc.id)}
                        className="flex-1 min-w-0 flex items-center justify-between gap-2 text-left cursor-pointer"
                      >
                        <span className="truncate">
                          {doc.name}
                          <span className="font-normal opacity-80 ml-1.5">
                            · {t.docTags[doc.tag]}
                          </span>
                        </span>
                        {isAttached && <Check className="w-3.5 h-3.5 shrink-0" />}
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
                })
              )}
            </div>
          )}
        </div>

        {/* Footer row */}
        <div className="mt-5 pt-4 border-t border-[#ECDCE1] dark:border-[#4A1E2C] flex items-center justify-between gap-3">
          <span className="text-xs text-[#694B54] dark:text-[#D1AEB9]">
            {allTasksComplete ? t.card.readyFooter : t.card.draftingFooter}
          </span>

          <button
            type="button"
            onClick={() => onSubmitApplication(application)}
            className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 active:scale-[0.98] ${
              allTasksComplete
                ? 'cta-bordeaux'
                : 'bg-[#F7E6EB] dark:bg-[#401522] text-[#6B132C] dark:text-[#F4A7BE] border border-[#D49DAE] dark:border-[#8C3751] hover:bg-[#EED2DA] dark:hover:bg-[#521C2C]'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>{t.card.submittedBtn}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
