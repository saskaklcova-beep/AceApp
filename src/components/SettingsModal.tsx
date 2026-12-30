import {useEffect, useState} from 'react';
import type {User} from 'firebase/auth';
import {
  Check,
  Cloud,
  ExternalLink,
  FileDown,
  FileText,
  Globe,
  Loader2,
  LogOut,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import {
  LANGUAGE_OPTIONS,
  type LanguageCode,
  type Translations,
} from '../i18n';
import {
  exportApplicationsToGoogleDoc,
  exportApplicationsToPdf,
  GoogleAuthExpiredError,
  type GoogleDocExportResult,
} from '../lib/exportApplications';
import {
  clearAccessToken,
  getAccessToken,
  googleSignIn,
  logout,
} from '../lib/googleAuth';
import type {ThemeMode} from '../lib/settings';
import type {Application, Folder, LibraryDocumentMeta} from '../types';

export type CloudSyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

interface SettingsModalProps {
  open: boolean;
  theme: ThemeMode;
  language: LanguageCode;
  hasSampleData: boolean;
  applications: Application[];
  folders: Folder[];
  documents: LibraryDocumentMeta[];
  locale: string;
  googleUser: User | null;
  googleToken: string | null;
  syncStatus: CloudSyncStatus;
  t: Translations;
  onChangeTheme: (theme: ThemeMode) => void;
  onChangeLanguage: (language: LanguageCode) => void;
  onClearSampleData: () => void;
  onGoogleAuthChange: (user: User | null, token: string | null) => void;
  onNotify: (message: string) => void;
  onClose: () => void;
}

function GoogleLogoSvg() {
  return (
    <svg
      version="1.1"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      className="w-[18px] h-[18px] shrink-0 block"
      aria-hidden="true"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
      <path fill="none" d="M0 0h48v48H0z" />
    </svg>
  );
}

export function SettingsModal({
  open,
  theme,
  language,
  hasSampleData,
  applications,
  folders,
  documents,
  locale,
  googleUser,
  googleToken,
  syncStatus,
  t,
  onChangeTheme,
  onChangeLanguage,
  onClearSampleData,
  onGoogleAuthChange,
  onNotify,
  onClose,
}: SettingsModalProps) {
  const [pdfBusy, setPdfBusy] = useState(false);
  const [docBusy, setDocBusy] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportedDoc, setExportedDoc] = useState<GoogleDocExportResult | null>(
    null
  );

  useEffect(() => {
    if (!open) return;
    setExportError(null);
    setSyncError(null);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const totalCount = applications.length;
  const activeCount = applications.filter((a) => a.lifecycle === 'active').length;
  const doneCount = applications.filter(
    (a) => a.lifecycle === 'submitted'
  ).length;
  const isSignedIn = Boolean(googleUser);
  const hasDriveToken = Boolean(googleUser && googleToken);

  const handleExportPdf = async () => {
    if (totalCount === 0) return;
    setExportError(null);
    setPdfBusy(true);
    try {
      await exportApplicationsToPdf({
        applications,
        folders,
        documents,
        locale,
        t,
      });
      onNotify(t.settings.exportPdfSuccess);
    } catch {
      setExportError(t.settings.exportError);
    } finally {
      setPdfBusy(false);
    }
  };

  const handleGoogleSignIn = async (forDriveReconnect = false) => {
    if (forDriveReconnect) setExportError(null);
    else setSyncError(null);
    setSigningIn(true);
    try {
      const result = await googleSignIn();
      onGoogleAuthChange(result.user, result.accessToken);
      if (!forDriveReconnect) {
        onNotify(t.settings.syncConnectedToast);
      }
    } catch {
      if (forDriveReconnect) {
        setExportError(t.settings.googleSignInError);
      } else {
        setSyncError(t.settings.googleSignInError);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleGoogleSignOut = async () => {
    setSyncError(null);
    setExportError(null);
    setExportedDoc(null);
    try {
      await logout();
    } finally {
      onGoogleAuthChange(null, null);
      onNotify(t.settings.syncSignedOutToast);
    }
  };

  const handleExportGoogleDoc = async () => {
    if (totalCount === 0) return;
    setExportError(null);
    setExportedDoc(null);

    const token = googleToken || (await getAccessToken());
    if (!token) {
      setExportError(t.settings.googleSessionExpired);
      onGoogleAuthChange(googleUser, null);
      return;
    }

    setDocBusy(true);
    try {
      const created = await exportApplicationsToGoogleDoc(
        {applications, folders, documents, locale, t},
        token
      );
      setExportedDoc(created);
      onNotify(t.settings.exportDocSuccess);
    } catch (err) {
      if (err instanceof GoogleAuthExpiredError) {
        clearAccessToken();
        onGoogleAuthChange(googleUser, null);
        setExportError(t.settings.googleSessionExpired);
      } else {
        setExportError(
          err instanceof Error && err.message
            ? err.message
            : t.settings.exportError
        );
      }
    } finally {
      setDocBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#18040A]/65 backdrop-blur-[3px] overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[90vh] flex flex-col rounded-3xl bg-white dark:bg-[#250B13] border border-[#ECDCE1] dark:border-[#522130] shadow-[0_28px_64px_-20px_rgba(16,2,6,0.68)] overflow-hidden animate-gentle-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-2 w-full shrink-0 bg-gradient-to-r from-[#5E1127] via-[#C13B63] to-[#B87414]" />

        <div className="px-6 py-4 border-b border-[#ECDCE1] dark:border-[#4A1E2C] flex items-start justify-between gap-4 shrink-0">
          <div>
            <h2
              id="settings-modal-title"
              className="font-display text-3xl font-semibold text-[#241016] dark:text-[#FFF2F4] leading-none"
            >
              {t.settings.title}
            </h2>
            <p className="text-xs text-[#694B54] dark:text-[#D1AEB9] mt-1">
              {t.settings.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="p-2 -mr-2 rounded-full text-[#694B54] dark:text-[#D1AEB9] hover:text-[#241016] dark:hover:text-white hover:bg-[#F5EBEF] dark:hover:bg-[#3A1622] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-6 space-y-5">
          {/* Cloud Sync across devices */}
          <div className="rounded-2xl bg-[#FCF8F9] dark:bg-[#19060C] border border-[#E5CFD6] dark:border-[#522130] p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#241016] dark:text-[#FFF2F4]">
                  <Cloud className="w-3.5 h-3.5 text-[#7A1833] dark:text-[#F4A7BE]" />
                  <span>{t.settings.syncTitle}</span>
                </p>
                {!isSignedIn && (
                  <p className="text-xs text-[#694B54] dark:text-[#D1AEB9] mt-1 leading-relaxed">
                    {t.settings.syncDesc}
                  </p>
                )}
              </div>
              {isSignedIn && (
                <button
                  type="button"
                  onClick={() => void handleGoogleSignOut()}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7A1833] dark:text-[#F4A7BE] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3 h-3" />
                  <span>{t.settings.googleSignOut}</span>
                </button>
              )}
            </div>

            {syncError && (
              <p className="text-xs font-medium text-[#8C3322] dark:text-[#F4A696] bg-[#FCEBE7] dark:bg-[#3A1C16] border border-[#DF8370]/70 dark:border-[#8C3D2E] rounded-xl px-3 py-2">
                {syncError}
              </p>
            )}

            {isSignedIn ? (
              <div className="space-y-1.5">
                <p className="text-xs text-[#694B54] dark:text-[#D1AEB9] truncate">
                  {t.settings.googleSignedInAs}{' '}
                  <strong className="text-[#241016] dark:text-[#FFF2F4]">
                    {googleUser?.email || googleUser?.displayName}
                  </strong>
                </p>
                <p
                  className={`text-[11px] font-semibold flex items-center gap-1.5 ${
                    syncStatus === 'error'
                      ? 'text-[#A62F1F] dark:text-[#F4A696]'
                      : syncStatus === 'syncing'
                      ? 'text-[#8C5206] dark:text-[#F7C974]'
                      : 'text-[#165443] dark:text-[#7FDAC1]'
                  }`}
                >
                  {syncStatus === 'syncing' && (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  )}
                  <span>
                    {syncStatus === 'error'
                      ? t.settings.syncStatusError
                      : syncStatus === 'syncing'
                      ? t.settings.syncStatusSyncing
                      : t.settings.syncStatusSynced}
                  </span>
                </p>
                <p className="text-[11px] text-[#7D666E] dark:text-[#B996A2] leading-snug">
                  {t.settings.syncLocalFilesNote}
                </p>
              </div>
            ) : (
              <button
                type="button"
                disabled={signingIn}
                onClick={() => void handleGoogleSignIn(false)}
                className="gsi-material-button w-full"
              >
                {signingIn ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <GoogleLogoSvg />
                )}
                <span>{t.settings.googleSignInBtn}</span>
              </button>
            )}
          </div>

          {/* Appearance */}
          <div>
            <p className="text-xs font-semibold text-[#694B54] dark:text-[#D1AEB9] mb-2.5">
              {t.settings.appearance}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onChangeTheme('light')}
                aria-pressed={theme === 'light'}
                className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl border text-sm font-semibold transition-all cursor-pointer ${
                  theme === 'light'
                    ? 'bg-[#F7E6EB] border-[#7A1833] text-[#6B132C] shadow-sm'
                    : 'bg-[#FCF8F9] dark:bg-[#19060C] border-[#E5CFD6] dark:border-[#522130] text-[#694B54] dark:text-[#D1AEB9] hover:border-[#7A1833]/60'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>{t.settings.lightMode}</span>
              </button>

              <button
                type="button"
                onClick={() => onChangeTheme('dark')}
                aria-pressed={theme === 'dark'}
                className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl border text-sm font-semibold transition-all cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-[#401522] border-[#E06C8E] text-[#F4A7BE] shadow-sm'
                    : 'bg-[#FCF8F9] dark:bg-[#19060C] border-[#E5CFD6] dark:border-[#522130] text-[#694B54] dark:text-[#D1AEB9] hover:border-[#7A1833]/60'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>{t.settings.darkMode}</span>
              </button>
            </div>
          </div>

          {/* Language */}
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[#694B54] dark:text-[#D1AEB9] mb-2.5">
              <Globe className="w-3.5 h-3.5" />
              <span>{t.settings.language}</span>
            </p>
            <div className="grid grid-cols-2 gap-2">
              {LANGUAGE_OPTIONS.map((opt) => {
                const selected = language === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => onChangeLanguage(opt.code)}
                    aria-pressed={selected}
                    className={`flex items-center justify-between px-3.5 py-2 rounded-xl border text-sm transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#F7E6EB] dark:bg-[#401522] border-[#7A1833] dark:border-[#E06C8E] text-[#6B132C] dark:text-[#F4A7BE] font-semibold'
                        : 'bg-[#FCF8F9] dark:bg-[#19060C] border-[#E5CFD6] dark:border-[#522130] text-[#241016] dark:text-[#F0DCE2] hover:border-[#9E7884]'
                    }`}
                  >
                    <span>{opt.nativeLabel}</span>
                    {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Export all applications */}
          <div className="pt-4 border-t border-[#ECDCE1] dark:border-[#4A1E2C] space-y-3">
            <div>
              <p className="text-xs font-semibold text-[#241016] dark:text-[#FFF2F4]">
                {t.settings.exportTitle}
              </p>
              <p className="text-xs text-[#694B54] dark:text-[#D1AEB9] mt-0.5 leading-relaxed">
                {totalCount > 0
                  ? t.settings.exportDesc(totalCount, activeCount, doneCount)
                  : t.settings.exportEmpty}
              </p>
            </div>

            {exportError && (
              <p className="text-xs font-medium text-[#8C3322] dark:text-[#F4A696] bg-[#FCEBE7] dark:bg-[#3A1C16] border border-[#DF8370]/70 dark:border-[#8C3D2E] rounded-xl px-3 py-2">
                {exportError}
              </p>
            )}

            {exportedDoc && (
              <div className="rounded-xl bg-[#E4F4EF] dark:bg-[#14332A] border border-[#3E917B]/60 dark:border-[#55B39A]/60 px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#165443] dark:text-[#7FDAC1]">
                    {t.settings.exportDocSuccess}
                  </p>
                  <p className="text-[11px] text-[#255C4C] dark:text-[#AEE8D6] truncate">
                    {exportedDoc.name}
                  </p>
                </div>
                <a
                  href={exportedDoc.webViewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#165443] dark:bg-[#3E917B] text-white text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                >
                  <span>{t.settings.openGoogleDoc}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}

            <div className="rounded-2xl bg-[#FCF8F9] dark:bg-[#19060C] border border-[#E5CFD6] dark:border-[#522130] p-3.5 space-y-2.5">
              <button
                type="button"
                disabled={totalCount === 0 || pdfBusy}
                onClick={() => void handleExportPdf()}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#D8B8C2] dark:border-[#6B3244] bg-white dark:bg-[#250B13] text-xs font-semibold text-[#241016] dark:text-[#FFF2F4] hover:border-[#7A1833] hover:bg-[#F7E6EB] dark:hover:bg-[#3A1622] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {pdfBusy ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#7A1833] dark:text-[#F4A7BE]" />
                ) : (
                  <FileDown className="w-3.5 h-3.5 text-[#7A1833] dark:text-[#F4A7BE]" />
                )}
                <span>
                  {pdfBusy ? t.settings.exportPdfBusy : t.settings.exportPdfBtn}
                </span>
              </button>

              {hasDriveToken ? (
                <button
                  type="button"
                  disabled={totalCount === 0 || docBusy}
                  onClick={() => void handleExportGoogleDoc()}
                  className="w-full cta-bordeaux inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  {docBusy ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileText className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {docBusy
                      ? t.settings.exportDocBusy
                      : t.settings.exportDocBtn}
                  </span>
                </button>
              ) : (
                <div className="pt-1 space-y-2 text-center">
                  <p className="text-[11px] text-[#694B54] dark:text-[#D1AEB9] leading-relaxed">
                    {isSignedIn
                      ? t.settings.syncConnectDriveHint
                      : t.settings.googleSignInHint}
                  </p>
                  <button
                    type="button"
                    disabled={signingIn}
                    onClick={() => void handleGoogleSignIn(isSignedIn)}
                    className="gsi-material-button w-full"
                  >
                    {signingIn ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <GoogleLogoSvg />
                    )}
                    <span>
                      {isSignedIn
                        ? t.settings.syncConnectDriveBtn
                        : t.settings.googleSignInBtn}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {hasSampleData && (
            <div className="pt-4 border-t border-[#ECDCE1] dark:border-[#4A1E2C] flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#241016] dark:text-[#FFF2F4]">
                  {t.settings.sampleData}
                </p>
                <p className="text-xs text-[#694B54] dark:text-[#D1AEB9] mt-0.5">
                  {t.settings.clearSamplesDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onClearSampleData();
                }}
                className="px-3.5 py-2 rounded-full border border-[#E5CFD6] dark:border-[#592636] bg-[#FCF8F9] dark:bg-[#19060C] text-xs font-semibold text-[#7A1833] dark:text-[#F4A7BE] hover:bg-[#F7E6EB] dark:hover:bg-[#401522] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {t.settings.clearSamplesBtn}
              </button>
            </div>
          )}
        </div>

        <div className="px-6 py-3.5 border-t border-[#ECDCE1] dark:border-[#4A1E2C] bg-[#FCF8F9] dark:bg-[#1E080F] flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="cta-bordeaux px-5 py-2 rounded-full text-sm font-semibold cursor-pointer"
          >
            {t.settings.done}
          </button>
        </div>
      </div>
    </div>
  );
}
