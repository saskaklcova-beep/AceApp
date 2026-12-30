import {useMemo, useState} from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type {Translations} from '../i18n';
import {getFolderVisual, getOrgMonogram} from '../lib/categoryTheme';
import {
  buildMonthGrid,
  computeSubmissionStreaks,
  parseLocalDateKey,
  safeExternalUrl,
  toLocalDateKey,
} from '../lib/dateUtils';
import {
  OUTCOME_OPTIONS,
  type Application,
  type Folder,
  type LibraryDocumentMeta,
  type OutcomeStatus,
} from '../types';

interface ProgressViewProps {
  applications: Application[];
  folders: Folder[];
  documents: LibraryDocumentMeta[];
  locale: string;
  t: Translations;
  onUpdateOutcome: (appId: string, outcome: OutcomeStatus) => void;
  onUpdateFollowUpNotes: (appId: string, notes: string) => void;
  onMoveBackToActive: (app: Application) => void;
  onDelete: (app: Application) => void;
  onPreviewDocument: (docId: string) => void;
}

const PROGRESS_HERO_IMAGE =
  '/src/assets/images/progress_journal_flatlay_1798500613694.jpg';

function outcomeSelectClasses(outcome: OutcomeStatus): string {
  switch (outcome) {
    case 'Accepted':
      return 'bg-[#E4F4EF] dark:bg-[#14332A] border-[#3E917B] dark:border-[#55B39A] text-[#165443] dark:text-[#7FDAC1]';
    case 'Interview':
      return 'bg-[#FEF2DA] dark:bg-[#38250F] border-[#D99A2E] dark:border-[#E6AF4E] text-[#824B05] dark:text-[#F7C974]';
    case 'Waitlisted':
      return 'bg-[#F2EAF9] dark:bg-[#2E1A3E] border-[#8D61AD] dark:border-[#A97ECC] text-[#522D6E] dark:text-[#D1B2EB]';
    case 'Rejected':
      return 'bg-[#FCEBE7] dark:bg-[#3A1C16] border-[#D16B57] dark:border-[#DF8370] text-[#8C3322] dark:text-[#F4A696]';
    default:
      return 'bg-[#FCF8F9] dark:bg-[#19060C] border-[#D8C1C8] dark:border-[#592636] text-[#241016] dark:text-[#FFF2F4]';
  }
}

export function ProgressView({
  applications,
  folders,
  documents,
  locale,
  t,
  onUpdateOutcome,
  onUpdateFollowUpNotes,
  onMoveBackToActive,
  onDelete,
  onPreviewDocument,
}: ProgressViewProps) {
  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState<string>(() =>
    toLocalDateKey(today)
  );
  const [imageError, setImageError] = useState(false);

  const [folderFilter, setFolderFilter] = useState<string>('all');
  const [outcomeFilter, setOutcomeFilter] = useState<'All' | OutcomeStatus>('All');

  const folderMap = useMemo(
    () => new Map(folders.map((f) => [f.id, f])),
    [folders]
  );

  const effectiveFolderFilter =
    folderFilter !== 'all' && !folderMap.has(folderFilter) ? 'all' : folderFilter;

  const formatDate = (dateKey?: string) => {
    if (!dateKey) return '';
    const d = parseLocalDateKey(dateKey);
    if (Number.isNaN(d.getTime())) return dateKey;
    return d.toLocaleDateString(locale, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const weekdayLabels = useMemo(() => {
    return Array.from({length: 7}, (_, i) =>
      new Date(2026, 0, 4 + i).toLocaleDateString(locale, {weekday: 'short'})
    );
  }, [locale]);

  const submittedApps = useMemo(
    () =>
      applications
        .filter((a) => a.lifecycle === 'submitted')
        .sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || '')),
    [applications]
  );

  const activeCount = useMemo(
    () => applications.filter((a) => a.lifecycle === 'active').length,
    [applications]
  );

  const streaks = useMemo(
    () => computeSubmissionStreaks(submittedApps, today),
    [submittedApps, today]
  );

  const responsesCount = useMemo(
    () =>
      submittedApps.filter(
        (a) => a.outcome && a.outcome !== 'Submitted / Awaiting Reply'
      ).length,
    [submittedApps]
  );

  const submissionsByDate = useMemo(() => {
    const map = new Map<string, Application[]>();
    for (const app of submittedApps) {
      if (!app.submittedAt) continue;
      const existing = map.get(app.submittedAt) ?? [];
      existing.push(app);
      map.set(app.submittedAt, existing);
    }
    return map;
  }, [submittedApps]);

  const monthCells = useMemo(
    () => buildMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const monthLabel = useMemo(() => {
    return new Date(viewYear, viewMonth, 1).toLocaleDateString(locale, {
      month: 'long',
      year: 'numeric',
    });
  }, [viewYear, viewMonth, locale]);

  const selectedDayApps = submissionsByDate.get(selectedDateKey) ?? [];

  const filteredDoneApps = useMemo(() => {
    return submittedApps.filter((app) => {
      if (effectiveFolderFilter !== 'all' && app.folderId !== effectiveFolderFilter) {
        return false;
      }
      const outcome = app.outcome ?? 'Submitted / Awaiting Reply';
      if (outcomeFilter !== 'All' && outcome !== outcomeFilter) return false;
      return true;
    });
  }, [submittedApps, effectiveFolderFilter, outcomeFilter]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDateKey(toLocalDateKey(now));
  };

  return (
    <div className="space-y-9 animate-gentle-in">
      {/* Crisp Ivory Progress Header Split */}
      <section className="hero-frame rounded-3xl overflow-hidden border border-[#ECDCE1] dark:border-[#522130] bg-white dark:bg-[#250B13] grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
          <p className="text-xs font-semibold text-[#7A1833] dark:text-[#F4A7BE]">
            {t.progress.kicker}
          </p>
          <h1 className="mt-2 font-display text-5xl sm:text-6xl font-semibold tracking-[-0.02em] leading-[0.98] text-[#241016] dark:text-[#FFF2F4]">
            {t.progress.title}{' '}
            <span className="italic text-[#8F2142] dark:text-[#F082A0]">
              {t.progress.titleAccent}
            </span>
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#694B54] dark:text-[#D1AEB9] max-w-lg leading-relaxed">
            {t.progress.subtitle}
          </p>
        </div>

        <div className="lg:col-span-5 relative min-h-[210px] sm:min-h-[240px] lg:min-h-full bg-[#EFE6DA] dark:bg-[#2D0F18]">
          {!imageError ? (
            <img
              src={PROGRESS_HERO_IMAGE}
              alt="Open cream linen planner beside a teacup of chamomile tea, blush wax stamp, and pale pink ranunculus bouquet"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#FEF2DA] to-[#F7E6EB] dark:from-[#38250F] dark:to-[#401522]" />
          )}
        </div>
      </section>

      {/* High-contrast stat tiles popping off Bordeaux */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="espresso-feature rounded-2xl p-6 text-[#FFF4F5]">
          <p className="text-xs font-semibold text-[#F4A7BE]">
            {t.progress.streakLabel}
          </p>
          <p className="mt-2 font-display text-5xl font-semibold tabular-nums leading-none">
            {streaks.currentDayStreak}
            <span className="font-sans text-sm font-normal text-[#E5C6CF] ml-1.5">
              {t.progress.dayWord(streaks.currentDayStreak)}
            </span>
          </p>
          <p className="mt-2 text-xs text-[#E5C6CF] tabular-nums">
            {streaks.currentWeekStreak > 0
              ? t.progress.activeWeeks(streaks.currentWeekStreak)
              : t.progress.everyStepCounts}
          </p>
        </div>

        <div className="rounded-2xl p-6 bg-white dark:bg-[#250B13] border-t-4 border-t-[#C13B63] border border-[#ECDCE1] dark:border-[#522130] shadow-[0_14px_32px_-16px_rgba(16,2,6,0.5)]">
          <p className="text-xs font-semibold text-[#962247] dark:text-[#F7A3BC]">
            {t.progress.totalSubmitted}
          </p>
          <p className="mt-2 font-display text-5xl font-semibold text-[#241016] dark:text-[#FFF2F4] tabular-nums leading-none">
            {submittedApps.length}
          </p>
          <p className="mt-2 text-xs text-[#694B54] dark:text-[#D1AEB9] tabular-nums">
            {t.progress.sentThisMonth(streaks.submittedThisMonth)}
          </p>
        </div>

        <div className="rounded-2xl p-6 bg-white dark:bg-[#250B13] border-t-4 border-t-[#B87414] border border-[#ECDCE1] dark:border-[#522130] shadow-[0_14px_32px_-16px_rgba(16,2,6,0.5)]">
          <p className="text-xs font-semibold text-[#824B05] dark:text-[#F7C974]">
            {t.progress.activeDrafts}
          </p>
          <p className="mt-2 font-display text-5xl font-semibold text-[#241016] dark:text-[#FFF2F4] tabular-nums leading-none">
            {activeCount}
          </p>
          <p className="mt-2 text-xs text-[#694B54] dark:text-[#D1AEB9]">
            {t.progress.currentlyPreparing}
          </p>
        </div>

        <div className="rounded-2xl p-6 bg-white dark:bg-[#250B13] border-t-4 border-t-[#1F6E59] border border-[#ECDCE1] dark:border-[#522130] shadow-[0_14px_32px_-16px_rgba(16,2,6,0.5)]">
          <p className="text-xs font-semibold text-[#165443] dark:text-[#7FDAC1]">
            {t.progress.repliesLogged}
          </p>
          <p className="mt-2 font-display text-5xl font-semibold text-[#241016] dark:text-[#FFF2F4] tabular-nums leading-none">
            {responsesCount}
          </p>
          <p className="mt-2 text-xs text-[#694B54] dark:text-[#D1AEB9]">
            {t.progress.repliesHint}
          </p>
        </div>
      </section>

      {/* Interactive Monthly Progress Calendar */}
      <section className="hero-frame rounded-3xl border border-[#ECDCE1] dark:border-[#522130] bg-white dark:bg-[#250B13] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 mb-6">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#241016] dark:text-[#FFF2F4] capitalize">
              {monthLabel}
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goToday}
                className="px-3.5 py-1.5 rounded-full border border-[#E5CFD6] dark:border-[#522130] bg-[#FCF8F9] dark:bg-[#19060C] text-xs font-semibold text-[#241016] dark:text-[#FFF2F4] hover:border-[#7A1833] transition-colors cursor-pointer whitespace-nowrap mr-1"
              >
                {t.progress.today}
              </button>
              <button
                type="button"
                onClick={goPrevMonth}
                aria-label="Previous month"
                className="p-2 rounded-full border border-[#E5CFD6] dark:border-[#522130] bg-[#FCF8F9] dark:bg-[#19060C] text-[#694B54] dark:text-[#D1AEB9] hover:text-[#241016] dark:hover:text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNextMonth}
                aria-label="Next month"
                className="p-2 rounded-full border border-[#E5CFD6] dark:border-[#522130] bg-[#FCF8F9] dark:bg-[#19060C] text-[#694B54] dark:text-[#D1AEB9] hover:text-[#241016] dark:hover:text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 mb-2">
            {weekdayLabels.map((day) => (
              <div
                key={day}
                className="text-center text-xs font-semibold text-[#694B54] dark:text-[#D1AEB9] py-1"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {monthCells.map((cell) => {
              const daySubmissions = submissionsByDate.get(cell.dateKey) ?? [];
              const hasSubmissions = daySubmissions.length > 0;
              const isSelected = selectedDateKey === cell.dateKey;

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => setSelectedDateKey(cell.dateKey)}
                  aria-label={`${formatDate(cell.dateKey)}${
                    hasSubmissions
                      ? `, ${daySubmissions.length} submitted`
                      : ', no submissions'
                  }`}
                  className={`relative h-12 sm:h-14 rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer tabular-nums ${
                    isSelected
                      ? 'bg-[#7A1833] dark:bg-[#C13B63] text-white shadow-md'
                      : hasSubmissions
                      ? 'bg-[#F7E6EB] dark:bg-[#401522] text-[#7A1833] dark:text-[#F4A7BE] font-semibold ring-1 ring-[#D49DAE] dark:ring-[#9B2F4F] hover:bg-[#EED2DA] dark:hover:bg-[#521C2C]'
                      : cell.inCurrentMonth
                      ? 'text-[#241016] dark:text-[#F0DCE2] hover:bg-[#F7ECEF] dark:hover:bg-[#3A1622]'
                      : 'text-[#C2AEB5] dark:text-[#683C4B] hover:bg-[#F7ECEF]/60 dark:hover:bg-[#2F101A]'
                  }`}
                >
                  <span
                    className={`text-xs sm:text-sm ${
                      cell.isToday && !isSelected
                        ? 'font-bold text-[#7A1833] dark:text-[#F4A7BE] underline underline-offset-4 decoration-[#7A1833] dark:decoration-[#F4A7BE]'
                        : hasSubmissions || isSelected
                        ? 'font-semibold'
                        : 'font-normal'
                    }`}
                  >
                    {cell.dayNumber}
                  </span>

                  {hasSubmissions && (
                    <span className="mt-1 flex items-center gap-0.5">
                      {daySubmissions.slice(0, 3).map((app) => (
                        <span
                          key={app.id}
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected
                              ? 'bg-white'
                              : 'bg-[#7A1833] dark:bg-[#F4A7BE]'
                          }`}
                        />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected day detail panel */}
        <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[#ECDCE1] dark:border-[#4A1E2C] bg-[#FCF7F8] dark:bg-[#1E080F] p-6 sm:p-8 flex flex-col">
          <p className="text-xs font-semibold text-[#7A1833] dark:text-[#F4A7BE]">
            {t.progress.selectedDate}
          </p>
          <h3 className="mt-1 font-display text-3xl font-semibold text-[#241016] dark:text-[#FFF2F4] tabular-nums">
            {formatDate(selectedDateKey)}
          </h3>

          <div className="mt-5 flex-1">
            {selectedDayApps.length === 0 ? (
              <p className="text-sm leading-relaxed text-[#694B54] dark:text-[#D1AEB9]">
                {t.progress.noSentOnDate}
              </p>
            ) : (
              <ul className="space-y-3">
                {selectedDayApps.map((app) => {
                  const folder = app.folderId
                    ? folderMap.get(app.folderId) ?? null
                    : null;
                  const visual = getFolderVisual(folder);
                  return (
                    <li
                      key={app.id}
                      className="rounded-2xl bg-white dark:bg-[#250B13] border border-[#ECDCE1] dark:border-[#4A1E2C] p-4 shadow-sm"
                    >
                      <p className={`text-xs font-semibold ${visual.labelText}`}>
                        {folder ? folder.name : t.folders.uncategorized}
                      </p>
                      <p className="mt-0.5 font-display text-xl font-semibold text-[#241016] dark:text-[#FFF2F4]">
                        {app.organization}
                      </p>
                      <p className="text-xs text-[#694B54] dark:text-[#D1AEB9] mt-0.5">
                        {app.role}
                      </p>
                      <p className="text-xs font-semibold text-[#7A1833] dark:text-[#F4A7BE] mt-2">
                        {t.outcomes[app.outcome ?? 'Submitted / Awaiting Reply']}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Done Folder (Submitted Archive) */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-4xl font-semibold text-[#FFF6F7]">
              {t.progress.doneTitle}{' '}
              <span className="italic text-[#F4B8C8]">
                {t.progress.doneTitleAccent}
              </span>
            </h2>
            <p className="mt-1 text-sm text-[#EBCED5]">
              {t.progress.doneSubtitle}
            </p>
          </div>

          {submittedApps.length > 0 && (
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={effectiveFolderFilter}
                onChange={(e) => setFolderFilter(e.target.value)}
                aria-label={t.folders.allFolders}
                className="px-3.5 py-2 rounded-xl bg-[#340A16]/85 dark:bg-[#230911]/90 border border-white/20 text-xs font-semibold text-white focus:border-[#F7C7D2] cursor-pointer"
              >
                <option value="all" className="bg-[#340A16] text-white">
                  {t.folders.allFolders}
                </option>
                {folders.map((f) => (
                  <option
                    key={f.id}
                    value={f.id}
                    className="bg-[#340A16] text-white"
                  >
                    {f.name}
                  </option>
                ))}
              </select>

              <select
                value={outcomeFilter}
                onChange={(e) =>
                  setOutcomeFilter(e.target.value as 'All' | OutcomeStatus)
                }
                aria-label={t.allOutcomes}
                className="px-3.5 py-2 rounded-xl bg-[#340A16]/85 dark:bg-[#230911]/90 border border-white/20 text-xs font-semibold text-white focus:border-[#F7C7D2] cursor-pointer"
              >
                <option value="All" className="bg-[#340A16] text-white">
                  {t.allOutcomes}
                </option>
                {OUTCOME_OPTIONS.map((o) => (
                  <option key={o} value={o} className="bg-[#340A16] text-white">
                    {t.outcomes[o]}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {submittedApps.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/30 bg-[#360A17]/60 px-6 py-14 text-center">
            <h3 className="font-display text-3xl font-semibold text-[#FFF5F6]">
              {t.progress.emptyDoneTitle}
            </h3>
            <p className="mt-2 text-sm text-[#EBCED5] max-w-md mx-auto leading-relaxed">
              {t.progress.emptyDoneDesc}
            </p>
          </div>
        ) : filteredDoneApps.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/30 bg-[#360A17]/60 px-6 py-10 text-center">
            <p className="text-sm text-[#EBCED5]">{t.progress.noMatchDone}</p>
            <button
              type="button"
              onClick={() => {
                setFolderFilter('all');
                setOutcomeFilter('All');
              }}
              className="cta-ivory mt-4 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
            >
              {t.progress.resetFilters}
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredDoneApps.map((app) => {
              const totalTasks = app.checklist.length;
              const completedTasks = app.checklist.filter((item) => item.completed).length;
              const attachedDocs = documents.filter((d) =>
                app.attachedDocIds.includes(d.id)
              );
              const outcome = app.outcome ?? 'Submitted / Awaiting Reply';
              const folder = app.folderId
                ? folderMap.get(app.folderId) ?? null
                : null;
              const visual = getFolderVisual(folder);
              const monogram = getOrgMonogram(app.organization);

              return (
                <article
                  key={app.id}
                  className="paper-card rounded-2xl overflow-hidden"
                >
                  <div
                    className={`h-2 w-full ${visual.topStripe}`}
                    aria-hidden="true"
                  />

                  <div className="p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div
                          aria-hidden="true"
                          className={`wax-seal w-12 h-12 rounded-full border-2 ${visual.sealBg} ${visual.sealBorder} ${visual.sealText} font-display italic font-bold text-lg flex items-center justify-center shrink-0 mt-0.5`}
                        >
                          {monogram}
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#694B54] dark:text-[#D1AEB9] tabular-nums">
                            <span className={`font-semibold ${visual.labelText}`}>
                              {folder ? folder.name : t.folders.uncategorized}
                            </span>
                            <span
                              aria-hidden="true"
                              className="text-[#CBB5BC] dark:text-[#6B3949]"
                            >
                              ·
                            </span>
                            <span>
                              {t.progress.sentLabel}{' '}
                              {app.submittedAt ? formatDate(app.submittedAt) : ''}
                            </span>
                            {totalTasks > 0 && (
                              <>
                                <span
                                  aria-hidden="true"
                                  className="text-[#CBB5BC] dark:text-[#6B3949]"
                                >
                                  ·
                                </span>
                                <span>
                                  {t.progress.tasksDoneRatio(
                                    completedTasks,
                                    totalTasks
                                  )}
                                </span>
                              </>
                            )}
                          </div>

                          <h3 className="mt-1 font-display text-3xl font-semibold text-[#241016] dark:text-[#FFF2F4] leading-tight">
                            {app.organization}
                          </h3>

                          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className="text-sm text-[#694B54] dark:text-[#D1AEB9]">
                              {app.role}
                            </span>
                            {app.url && (
                              <a
                                href={safeExternalUrl(app.url)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A1833] dark:text-[#F4A7BE] hover:text-[#241016] dark:hover:text-white underline underline-offset-4 decoration-[#D99DAF] transition-colors whitespace-nowrap"
                              >
                                <span>{t.card.portal}</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>

                      <select
                        value={outcome}
                        onChange={(e) =>
                          onUpdateOutcome(app.id, e.target.value as OutcomeStatus)
                        }
                        aria-label={`Outcome for ${app.organization}`}
                        className={`px-4 py-2 rounded-full border-2 text-xs font-semibold transition-colors cursor-pointer shrink-0 self-start ${outcomeSelectClasses(
                          outcome
                        )}`}
                      >
                        {OUTCOME_OPTIONS.map((opt) => (
                          <option
                            key={opt}
                            value={opt}
                            className="bg-white dark:bg-[#250B13] text-[#241016] dark:text-[#FFF2F4]"
                          >
                            {t.outcomes[opt]}
                          </option>
                        ))}
                      </select>
                    </div>

                    {attachedDocs.length > 0 && (
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                        <span className="text-[#694B54] dark:text-[#D1AEB9] font-semibold">
                          {t.progress.attached}
                        </span>
                        {attachedDocs.map((doc) => (
                          <button
                            key={doc.id}
                            type="button"
                            onClick={() => onPreviewDocument(doc.id)}
                            className="inline-flex items-center gap-1 font-medium text-[#241016] dark:text-[#FFF2F4] hover:text-[#7A1833] dark:hover:text-[#F4A7BE] underline underline-offset-4 decoration-[#ECDCE1] hover:decoration-[#7A1833] cursor-pointer"
                          >
                            <FileText className="w-3 h-3 text-[#7A1833] dark:text-[#F4A7BE]" />
                            <span>{doc.name}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="pt-4 border-t border-[#ECDCE1] dark:border-[#4A1E2C] space-y-2">
                      <label
                        htmlFor={`followup-${app.id}`}
                        className="block text-xs font-semibold text-[#694B54] dark:text-[#D1AEB9]"
                      >
                        {t.progress.followUpNotes}
                      </label>
                      <textarea
                        id={`followup-${app.id}`}
                        rows={2}
                        value={app.followUpNotes ?? ''}
                        onChange={(e) =>
                          onUpdateFollowUpNotes(app.id, e.target.value)
                        }
                        placeholder={t.progress.followUpPlaceholder}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCF8F9] dark:bg-[#19060C] border border-[#E5CFD6] dark:border-[#522130] text-sm text-[#241016] dark:text-[#FFF2F4] placeholder:text-[#A38790] dark:placeholder:text-[#8E6774] focus:border-[#7A1833] transition-colors resize-none"
                      />
                    </div>

                    <div className="pt-1 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onMoveBackToActive(app)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#694B54] dark:text-[#D1AEB9] hover:text-[#241016] dark:hover:text-white transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{t.progress.moveBack}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(app)}
                        aria-label={`${t.progress.remove} ${app.organization}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#694B54] dark:text-[#D1AEB9] hover:text-[#A62F1F] dark:hover:text-[#F4A696] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t.progress.remove}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
