import type {DocumentTag, OutcomeStatus} from './types';

export type LanguageCode = 'en' | 'es' | 'fr' | 'de' | 'sk' | 'ja' | 'sr';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  locale: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {code: 'en', label: 'English', nativeLabel: 'English', locale: 'en-US'},
  {code: 'es', label: 'Spanish', nativeLabel: 'Español', locale: 'es-ES'},
  {code: 'fr', label: 'French', nativeLabel: 'Français', locale: 'fr-FR'},
  {code: 'de', label: 'German', nativeLabel: 'Deutsch', locale: 'de-DE'},
  {code: 'sk', label: 'Slovak', nativeLabel: 'Slovenčina', locale: 'sk-SK'},
  {code: 'sr', label: 'Serbian', nativeLabel: 'Srpski', locale: 'sr-Latn-RS'},
  {code: 'ja', label: 'Japanese', nativeLabel: '日本語', locale: 'ja-JP'},
];

export interface Translations {
  nav: {
    active: string;
    documents: string;
    progress: string;
    newApplication: string;
    settings: string;
  };
  categories: Record<'College' | 'Internship' | 'Job', string>;
  docTags: Record<DocumentTag, string>;
  outcomes: Record<OutcomeStatus, string>;
  all: string;
  allCategories: string;
  allOutcomes: string;
  active: {
    title: string;
    subtitle: string;
    clearSamples: string;
    searchPlaceholder: string;
    sortDeadline: string;
    sortProgress: string;
    sortNewest: string;
    emptyTitle: string;
    emptyNoMatchTitle: string;
    emptyDesc: string;
    emptyNoMatchDesc: string;
    addFirst: string;
    resetFilters: string;
  };
  card: {
    notStarted: string;
    inProgress: string;
    portal: string;
    checklist: string;
    noTasksYet: string;
    doneRatio: (done: number, total: number) => string;
    addTaskPlaceholder: string;
    addTask: string;
    allCheckedNote: string;
    documents: string;
    attach: string;
    done: string;
    libraryEmpty: string;
    uploadFiles: string;
    readyFooter: string;
    draftingFooter: string;
    submittedBtn: string;
    noDeadline: string;
    dueToday: string;
    dueTomorrow: string;
    dueInDays: (n: number) => string;
    pastDeadline: (n: number) => string;
  };
  modal: {
    newTitle: string;
    editTitle: string;
    subtitle: string;
    category: string;
    organization: string;
    organizationPlaceholder: string;
    role: string;
    rolePlaceholder: string;
    deadline: string;
    url: string;
    notes: string;
    notesPlaceholder: string;
    prefillChecklist: (catLabel: string) => string;
    prefillHint: string;
    attachFromLibrary: string;
    cancel: string;
    saveChanges: string;
    addApplication: string;
    requiredError: string;
  };
  library: {
    kicker: string;
    title: string;
    titleAccent: string;
    subtitle: string;
    savedCount: (n: number) => string;
    dropActive: string;
    dropIdle: string;
    dropHint: string;
    labelAs: string;
    chooseFiles: string;
    saving: string;
    searchPlaceholder: string;
    loading: string;
    emptyTitle: string;
    emptyDesc: string;
    noMatch: string;
    showAll: string;
    added: string;
    linkedTo: (n: number) => string;
    preview: string;
    download: string;
  };
  progress: {
    kicker: string;
    title: string;
    titleAccent: string;
    subtitle: string;
    streakLabel: string;
    dayWord: (n: number) => string;
    activeWeeks: (n: number) => string;
    everyStepCounts: string;
    totalSubmitted: string;
    sentThisMonth: (n: number) => string;
    activeDrafts: string;
    currentlyPreparing: string;
    repliesLogged: string;
    repliesHint: string;
    today: string;
    selectedDate: string;
    noSentOnDate: string;
    doneTitle: string;
    doneTitleAccent: string;
    doneSubtitle: string;
    emptyDoneTitle: string;
    emptyDoneDesc: string;
    noMatchDone: string;
    resetFilters: string;
    sentLabel: string;
    tasksDoneRatio: (done: number, total: number) => string;
    attached: string;
    followUpNotes: string;
    followUpPlaceholder: string;
    moveBack: string;
    remove: string;
  };
  settings: {
    title: string;
    subtitle: string;
    appearance: string;
    lightMode: string;
    darkMode: string;
    language: string;
    exportTitle: string;
    exportDesc: (total: number, active: number, done: number) => string;
    exportEmpty: string;
    exportPdfBtn: string;
    exportPdfBusy: string;
    exportPdfSuccess: string;
    exportDocBtn: string;
    exportDocBusy: string;
    exportDocSuccess: string;
    openGoogleDoc: string;
    googleSignInHint: string;
    googleSignInBtn: string;
    googleSignOut: string;
    googleSignedInAs: string;
    googleSignInError: string;
    googleSessionExpired: string;
    exportError: string;
    syncTitle: string;
    syncDesc: string;
    syncLocalFilesNote: string;
    syncStatusSyncing: string;
    syncStatusSynced: string;
    syncStatusError: string;
    syncConnectDriveHint: string;
    syncConnectDriveBtn: string;
    syncConnectedToast: string;
    syncMergedToast: string;
    syncSignedOutToast: string;
    sampleData: string;
    clearSamplesDesc: string;
    clearSamplesBtn: string;
    done: string;
  };
  preview: {
    opening: string;
    notFound: string;
    loadError: string;
    unavailableTitle: string;
    unavailableDesc: string;
    downloadFile: string;
  };
  footer: {
    privacy: string;
  };
  toasts: {
    saved: string;
    added: (org: string) => string;
    sent: (org: string) => string;
    viewInDone: string;
    movedBack: (org: string) => string;
    openActive: string;
    removed: string;
    samplesCleared: string;
    fileSaved: (name: string) => string;
    filesSaved: (n: number) => string;
    docUpdated: string;
    docDeleted: string;
  };
  confirm: {
    cancel: string;
    removeAppTitle: string;
    removeAppDesc: (org: string, role: string) => string;
    remove: string;
    clearTitle: string;
    clearDesc: (n: number) => string;
    clearBtn: string;
    deleteDocTitle: string;
    deleteDocDesc: (name: string, linked: number) => string;
    deleteBtn: string;
  };
  folders: {
    folderLabel: string;
    newTitle: string;
    editTitle: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    nameRequired: string;
    colorLabel: string;
    previewLabel: string;
    previewFallback: string;
    createBtn: string;
    saveBtn: string;
    deleteBtn: string;
    deleteTitle: string;
    deleteDesc: (name: string, count: number) => string;
    deleteLinkedHint: (count: number) => string;
    addFolderBtn: string;
    editFolderAria: (name: string) => string;
    uncategorized: string;
    allFolders: string;
    createdToast: (name: string) => string;
    updatedToast: (name: string) => string;
    deletedToast: (name: string) => string;
  };
}

const en: Translations = {
  nav: {
    active: 'Active',
    documents: 'Documents',
    progress: 'Progress',
    newApplication: 'New Application',
    settings: 'Settings',
  },
  categories: {
    College: 'College',
    Internship: 'Internship',
    Job: 'Job',
  },
  docTags: {
    CV: 'CV',
    'Cover Letter': 'Cover Letter',
    Transcript: 'Transcript',
    Portfolio: 'Portfolio',
    Reference: 'Reference',
    Other: 'Other',
  },
  outcomes: {
    'Submitted / Awaiting Reply': 'Submitted / Awaiting Reply',
    Interview: 'Interview',
    Accepted: 'Accepted',
    Waitlisted: 'Waitlisted',
    Rejected: 'Rejected',
  },
  all: 'All',
  allCategories: 'All categories',
  allOutcomes: 'All outcomes',
  active: {
    title: 'Active Applications',
    subtitle: 'Track every college, internship, and job application in peace.',
    clearSamples: 'Clear sample data',
    searchPlaceholder: 'Search applications...',
    sortDeadline: 'Deadline soonest',
    sortProgress: 'Checklist progress',
    sortNewest: 'Recently added',
    emptyTitle: 'A clear desk awaits',
    emptyNoMatchTitle: 'No matching applications',
    emptyDesc:
      'Add a college, internship, or job worth pursuing and take it one calm step at a time.',
    emptyNoMatchDesc:
      'Try clearing your search or switching the folder filter.',
    addFirst: 'Add First Application',
    resetFilters: 'Reset filters',
  },
  card: {
    notStarted: 'Not Started',
    inProgress: 'In Progress',
    portal: 'Portal',
    checklist: 'Checklist',
    noTasksYet: 'No tasks yet',
    doneRatio: (d, t) => `${d}/${t} done`,
    addTaskPlaceholder: 'Add a checklist item...',
    addTask: 'Add',
    allCheckedNote:
      'Every task is checked off. Click Submitted once you have actually sent it.',
    documents: 'Documents',
    attach: 'Attach',
    done: 'Done',
    libraryEmpty: 'Your document library is empty.',
    uploadFiles: 'Upload files',
    readyFooter: 'Ready to send',
    draftingFooter: 'Drafting at your pace',
    submittedBtn: 'Submitted',
    noDeadline: 'No deadline set',
    dueToday: 'Due today',
    dueTomorrow: 'Due tomorrow',
    dueInDays: (n) => `Due in ${n} days`,
    pastDeadline: (n) =>
      n === 1 ? '1 day past deadline' : `${n} days past deadline`,
  },
  modal: {
    newTitle: 'New Application',
    editTitle: 'Edit Application',
    subtitle: 'Capture the details thoughtfully so nothing gets lost.',
    category: 'Category',
    organization: 'Organization / School / Company *',
    organizationPlaceholder: 'e.g. Columbia University, Studio Artek',
    role: 'Role / Program Title *',
    rolePlaceholder: 'e.g. MSc Computer Science, Design Intern',
    deadline: 'Deadline',
    url: 'Application URL',
    notes: 'Notes',
    notesPlaceholder: 'Contacts, essay prompts, key strengths to highlight...',
    prefillChecklist: (c) => `Pre-fill a starter checklist for ${c}`,
    prefillHint: 'You can edit, add, or remove any task inside the card.',
    attachFromLibrary: 'Attach from Document Library',
    cancel: 'Cancel',
    saveChanges: 'Save Changes',
    addApplication: 'Add Application',
    requiredError: 'Please enter both an organization and a role or program.',
  },
  library: {
    kicker: 'Reusable Folio',
    title: 'Document',
    titleAccent: 'Library',
    subtitle:
      'Store master CVs, cover letters, transcripts, and portfolios privately in your browser.',
    savedCount: (n) => `${n} saved ${n === 1 ? 'file' : 'files'}`,
    dropActive: 'Release to tuck inside your folio',
    dropIdle: 'Drop files here to save them',
    dropHint: 'PDFs, Word docs, images, and text files stay saved in IndexedDB.',
    labelAs: 'Label as',
    chooseFiles: 'Choose Files',
    saving: 'Saving...',
    searchPlaceholder: 'Search filenames...',
    loading: 'Loading your document library...',
    emptyTitle: 'Your folio is ready',
    emptyDesc:
      'Upload your master CV, cover letter draft, or transcripts once—then link them cleanly to any application.',
    noMatch: 'No documents match your current filter.',
    showAll: 'Show all documents',
    added: 'Added',
    linkedTo: (n) => `Linked to ${n} ${n === 1 ? 'application' : 'applications'}`,
    preview: 'Preview',
    download: 'Download',
  },
  progress: {
    kicker: 'Quiet Milestones',
    title: 'Progress &',
    titleAccent: 'Done',
    subtitle:
      'Steady momentum, never mass-applying. Celebrate every thoughtful application you send.',
    streakLabel: 'Submission streak',
    dayWord: (n) => (n === 1 ? 'day' : 'days'),
    activeWeeks: (n) => `${n} active ${n === 1 ? 'week' : 'weeks'} in a row`,
    everyStepCounts: 'Every calm step counts',
    totalSubmitted: 'Total submitted',
    sentThisMonth: (n) => `${n} sent this month`,
    activeDrafts: 'Active drafts',
    currentlyPreparing: 'Currently being prepared',
    repliesLogged: 'Replies logged',
    repliesHint: 'Interviews, offers & updates',
    today: 'Today',
    selectedDate: 'Selected date',
    noSentOnDate:
      'No applications sent on this date. Preparing and taking rest days count too.',
    doneTitle: 'Done',
    doneTitleAccent: 'Folder',
    doneSubtitle:
      'Every application you have officially submitted, with outcomes and follow-up notes.',
    emptyDoneTitle: 'Nothing in Done yet',
    emptyDoneDesc:
      'Press Submitted on an active application to log today’s date and archive it here.',
    noMatchDone: 'No submitted applications match these filters.',
    resetFilters: 'Reset filters',
    sentLabel: 'Sent',
    tasksDoneRatio: (d, t) => `${d}/${t} tasks done`,
    attached: 'Attached:',
    followUpNotes: 'Follow-up notes',
    followUpPlaceholder:
      'Log interview dates, recruiter names, thank-you notes, or reflections...',
    moveBack: 'Move back to Active',
    remove: 'Remove',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Personalize your Ace Apply desk.',
    appearance: 'Appearance',
    lightMode: 'Light',
    darkMode: 'Dark',
    language: 'Language',
    exportTitle: 'Export all applications',
    exportDesc: (total, active, done) =>
      `${total} ${total === 1 ? 'application' : 'applications'} (${active} active · ${done} done) including checklists, notes, deadlines, and outcomes.`,
    exportEmpty: 'Add at least one application before exporting.',
    exportPdfBtn: 'Download PDF',
    exportPdfBusy: 'Creating PDF...',
    exportPdfSuccess: 'PDF downloaded.',
    exportDocBtn: 'Export to Google Doc',
    exportDocBusy: 'Creating Google Doc...',
    exportDocSuccess: 'Saved to Google Drive.',
    openGoogleDoc: 'Open Google Doc',
    googleSignInHint: 'Sign in with Google to save a new formatted Google Doc in your Drive.',
    googleSignInBtn: 'Sign in with Google',
    googleSignOut: 'Sign out',
    googleSignedInAs: 'Signed in as',
    googleSignInError: 'Sign-in was cancelled or blocked. Please allow pop-ups and try again.',
    googleSessionExpired: 'Your Google session expired. Please sign in again to export.',
    exportError: 'Could not export right now. Please try again.',
    syncTitle: 'Sync across devices',
    syncDesc: 'Sign in with Google to keep your applications, folders, checklists, and settings synced on your phone, tablet, and computer.',
    syncLocalFilesNote: 'Uploaded library files stay stored privately on each device.',
    syncStatusSyncing: 'Syncing...',
    syncStatusSynced: 'Synced across devices',
    syncStatusError: 'Sync paused — check your connection.',
    syncConnectDriveHint: 'Reconnect Google Drive once to save a new Google Doc.',
    syncConnectDriveBtn: 'Connect Google Drive',
    syncConnectedToast: 'Cloud sync is on.',
    syncMergedToast: 'Your local applications are now synced to your Google account.',
    syncSignedOutToast: 'Signed out. A local copy remains on this device.',
    sampleData: 'Starter samples',
    clearSamplesDesc: 'Remove the preloaded sample applications to start fresh.',
    clearSamplesBtn: 'Clear samples',
    done: 'Done',
  },
  preview: {
    opening: 'Opening document...',
    notFound: 'This file could not be found in your browser library.',
    loadError: 'Unable to open this file preview right now.',
    unavailableTitle: 'Preview unavailable for this file type',
    unavailableDesc:
      'Your file is saved safely in this browser. Download it to open it in another app.',
    downloadFile: 'Download File',
  },
  footer: {
    privacy: 'Stored privately on this device. No account needed.',
  },
  toasts: {
    saved: 'Changes saved.',
    added: (org) => `Added ${org} to your active desk.`,
    sent: (org) => `Sent to ${org} — moved to Done.`,
    viewInDone: 'View in Done',
    movedBack: (org) => `Moved ${org} back to Active.`,
    openActive: 'Open Active',
    removed: 'Application removed.',
    samplesCleared: 'Sample data cleared.',
    fileSaved: (name) => `Saved "${name}" to your library.`,
    filesSaved: (n) => `Saved ${n} files to your library.`,
    docUpdated: 'Document updated.',
    docDeleted: 'Document deleted.',
  },
  confirm: {
    cancel: 'Cancel',
    removeAppTitle: 'Remove application?',
    removeAppDesc: (org, role) =>
      `Remove "${org} — ${role}" and its checklist from Ace Apply? Your library files stay untouched.`,
    remove: 'Remove',
    clearTitle: 'Clear sample applications?',
    clearDesc: (n) =>
      `Remove the ${n} starter sample ${
        n === 1 ? 'application' : 'applications'
      }? Anything you added yourself will stay.`,
    clearBtn: 'Clear samples',
    deleteDocTitle: 'Delete document?',
    deleteDocDesc: (name, linked) =>
      linked > 0
        ? `"${name}" is attached to ${linked} ${
            linked === 1 ? 'application' : 'applications'
          }. Deleting removes it from your library and unlinks it.`
        : `Permanently remove "${name}" from your browser library?`,
    deleteBtn: 'Delete',
  },
  folders: {
    folderLabel: 'Folder',
    newTitle: 'New Folder',
    editTitle: 'Edit Folder',
    subtitle: 'Organize applications into folders named and color-coded your way.',
    nameLabel: 'Folder name',
    namePlaceholder: 'e.g. Summer Internships, Part-Time, Grad School',
    nameRequired: 'Please give your folder a name.',
    colorLabel: 'Color code',
    previewLabel: 'Preview',
    previewFallback: 'New folder',
    createBtn: 'Create folder',
    saveBtn: 'Save folder',
    deleteBtn: 'Delete folder',
    deleteTitle: 'Delete folder?',
    deleteDesc: (name, count) =>
      count > 0
        ? `Delete "${name}"? The ${count} ${
            count === 1 ? 'application' : 'applications'
          } inside will be kept and marked uncategorized.`
        : `Delete the empty folder "${name}"?`,
    deleteLinkedHint: (count) =>
      `${count} applications inside will be kept safely.`,
    addFolderBtn: 'New folder',
    editFolderAria: (name) => `Edit folder ${name}`,
    uncategorized: 'Uncategorized',
    allFolders: 'All folders',
    createdToast: (name) => `Created folder "${name}".`,
    updatedToast: (name) => `Updated folder "${name}".`,
    deletedToast: (name) => `Deleted folder "${name}".`,
  },
};

const es: Translations = {
  ...en,
  folders: {
    folderLabel: 'Carpeta',
    newTitle: 'Nueva carpeta',
    editTitle: 'Editar carpeta',
    subtitle: 'Organiza tus solicitudes en carpetas con nombre y color a tu gusto.',
    nameLabel: 'Nombre de la carpeta',
    namePlaceholder: 'ej. Prácticas verano, Media jornada',
    nameRequired: 'Por favor, escribe un nombre para la carpeta.',
    colorLabel: 'Color',
    previewLabel: 'Vista previa',
    previewFallback: 'Nueva carpeta',
    createBtn: 'Crear carpeta',
    saveBtn: 'Guardar carpeta',
    deleteBtn: 'Eliminar carpeta',
    deleteTitle: '¿Eliminar carpeta?',
    deleteDesc: (name, count) =>
      count > 0
        ? `¿Eliminar "${name}"? Las ${count} ${
            count === 1 ? 'solicitud' : 'solicitudes'
          } que contiene se conservarán sin carpeta.`
        : `¿Eliminar la carpeta vacía "${name}"?`,
    deleteLinkedHint: (count) =>
      `Se conservarán de forma segura ${count} ${
        count === 1 ? 'solicitud' : 'solicitudes'
      }.`,
    addFolderBtn: 'Nueva carpeta',
    editFolderAria: (name) => `Editar carpeta ${name}`,
    uncategorized: 'Sin carpeta',
    allFolders: 'Todas las carpetas',
    createdToast: (name) => `Carpeta "${name}" creada.`,
    updatedToast: (name) => `Carpeta "${name}" actualizada.`,
    deletedToast: (name) => `Carpeta "${name}" eliminada.`,
  },
  nav: {
    active: 'Activas',
    documents: 'Documentos',
    progress: 'Progreso',
    newApplication: 'Nueva solicitud',
    settings: 'Ajustes',
  },
  categories: {
    College: 'Universidad',
    Internship: 'Prácticas',
    Job: 'Empleo',
  },
  docTags: {
    CV: 'CV',
    'Cover Letter': 'Carta',
    Transcript: 'Expediente',
    Portfolio: 'Portafolio',
    Reference: 'Referencia',
    Other: 'Otro',
  },
  outcomes: {
    'Submitted / Awaiting Reply': 'Enviada / Sin respuesta',
    Interview: 'Entrevista',
    Accepted: 'Aceptada',
    Waitlisted: 'Lista de espera',
    Rejected: 'Rechazada',
  },
  all: 'Todas',
  allCategories: 'Todas las categorías',
  allOutcomes: 'Todos los resultados',
  active: {
    ...en.active,
    title: 'Solicitudes activas',
    subtitle: 'Organiza cada universidad, práctica y empleo en calma.',
    clearSamples: 'Quitar datos de ejemplo',
    searchPlaceholder: 'Buscar solicitudes...',
    sortDeadline: 'Fecha más próxima',
    sortProgress: 'Progreso de tareas',
    sortNewest: 'Más recientes',
    emptyTitle: 'Un escritorio despejado',
    emptyNoMatchTitle: 'Sin coincidencias',
    emptyDesc:
      'Añade una universidad, práctica o empleo y avanza paso a paso con tranquilidad.',
    emptyNoMatchDesc: 'Prueba a borrar la búsqueda o cambiar el filtro de carpeta.',
    addFirst: 'Añadir primera solicitud',
    resetFilters: 'Restablecer filtros',
  },
  card: {
    ...en.card,
    notStarted: 'Sin empezar',
    inProgress: 'En progreso',
    portal: 'Portal',
    checklist: 'Lista de tareas',
    noTasksYet: 'Sin tareas todavía',
    doneRatio: (d, t) => `${d}/${t} listas`,
    addTaskPlaceholder: 'Añadir tarea...',
    addTask: 'Añadir',
    allCheckedNote: 'Todo listo. Pulsa Enviada cuando realmente la envíes.',
    documents: 'Documentos',
    attach: 'Adjuntar',
    done: 'Listo',
    libraryEmpty: 'Tu biblioteca está vacía.',
    uploadFiles: 'Subir archivos',
    readyFooter: 'Lista para enviar',
    draftingFooter: 'Preparando a tu ritmo',
    submittedBtn: 'Enviada',
    noDeadline: 'Sin fecha límite',
    dueToday: 'Vence hoy',
    dueTomorrow: 'Vence mañana',
    dueInDays: (n) => `En ${n} días`,
    pastDeadline: (n) => `Hace ${n} días`,
  },
  modal: {
    newTitle: 'Nueva solicitud',
    editTitle: 'Editar solicitud',
    subtitle: 'Guarda los detalles con cuidado para no olvidar nada.',
    category: 'Categoría',
    organization: 'Organización / Universidad / Empresa *',
    organizationPlaceholder: 'ej. Universidad Complutense, Studio Artek',
    role: 'Puesto / Programa *',
    rolePlaceholder: 'ej. Máster en Informática, Prácticas de diseño',
    deadline: 'Fecha límite',
    url: 'Enlace de solicitud',
    notes: 'Notas',
    notesPlaceholder: 'Contactos, temas del ensayo, puntos fuertes a destacar...',
    prefillChecklist: (c) => `Precargar una lista inicial para ${c}`,
    prefillHint: 'Puedes editar, añadir o eliminar cualquier tarea en la tarjeta.',
    attachFromLibrary: 'Adjuntar desde la biblioteca de documentos',
    cancel: 'Cancelar',
    saveChanges: 'Guardar cambios',
    addApplication: 'Añadir solicitud',
    requiredError: 'Introduce la organización y el puesto o programa.',
  },
  library: {
    kicker: 'Archivo reutilizable',
    title: 'Biblioteca de',
    titleAccent: 'documentos',
    subtitle:
      'Guarda tus CV, cartas, expedientes y portafolios en privado dentro del navegador.',
    savedCount: (n) => `${n} ${n === 1 ? 'archivo guardado' : 'archivos guardados'}`,
    dropActive: 'Suelta para guardar',
    dropIdle: 'Arrastra tus archivos aquí',
    dropHint: 'PDF, documentos de Word, imágenes y archivos de texto se guardan en este navegador.',
    labelAs: 'Etiqueta',
    chooseFiles: 'Elegir archivos',
    saving: 'Guardando...',
    searchPlaceholder: 'Buscar archivos...',
    loading: 'Cargando tu biblioteca de documentos...',
    emptyTitle: 'Tu carpeta está lista',
    emptyDesc:
      'Sube tu CV principal, carta o expediente una sola vez y vincúlalo a cualquier solicitud.',
    noMatch: 'Ningún documento coincide con el filtro actual.',
    showAll: 'Mostrar todos los documentos',
    added: 'Añadido',
    linkedTo: (n) => `Vinculado a ${n} ${n === 1 ? 'solicitud' : 'solicitudes'}`,
    preview: 'Ver',
    download: 'Descargar',
  },
  progress: {
    kicker: 'Hitos tranquilos',
    title: 'Progreso y',
    titleAccent: 'hechas',
    subtitle:
      'Constancia sin presión. Celebra cada solicitud enviada con intención.',
    streakLabel: 'Racha de envíos',
    dayWord: (n) => (n === 1 ? 'día' : 'días'),
    activeWeeks: (n) => `${n} ${n === 1 ? 'semana' : 'semanas'} seguidas`,
    everyStepCounts: 'Cada paso tranquilo cuenta',
    totalSubmitted: 'Total enviadas',
    sentThisMonth: (n) => `${n} este mes`,
    activeDrafts: 'Borradores activos',
    currentlyPreparing: 'En preparación',
    repliesLogged: 'Respuestas',
    repliesHint: 'Entrevistas y resultados',
    today: 'Hoy',
    selectedDate: 'Fecha seleccionada',
    noSentOnDate:
      'No enviaste solicitudes en esta fecha. Preparar y descansar también cuenta.',
    doneTitle: 'Carpeta',
    doneTitleAccent: 'Hechas',
    doneSubtitle:
      'Todas las solicitudes que ya enviaste oficialmente, con resultados y notas de seguimiento.',
    emptyDoneTitle: 'Aún no hay nada en Hechas',
    emptyDoneDesc:
      'Pulsa Enviada en una solicitud activa para registrar la fecha de hoy y archivarla aquí.',
    noMatchDone: 'Ninguna solicitud enviada coincide con estos filtros.',
    resetFilters: 'Restablecer filtros',
    sentLabel: 'Enviada',
    tasksDoneRatio: (d, t) => `${d}/${t} tareas listas`,
    attached: 'Adjuntos:',
    followUpNotes: 'Notas de seguimiento',
    followUpPlaceholder:
      'Anota fechas de entrevista, nombres, agradecimientos o reflexiones...',
    moveBack: 'Volver a Activas',
    remove: 'Eliminar',
  },
  settings: {
    title: 'Ajustes',
    subtitle: 'Personaliza tu escritorio Ace Apply.',
    appearance: 'Apariencia',
    lightMode: 'Claro',
    darkMode: 'Oscuro',
    language: 'Idioma',
    exportTitle: 'Exportar solicitudes',
    exportDesc: (total, active, done) =>
      `${total} ${total === 1 ? 'solicitud' : 'solicitudes'} (${active} activas · ${done} hechas) con listas, notas y fechas.`,
    exportEmpty: 'Añade al menos una solicitud para exportar.',
    exportPdfBtn: 'Descargar PDF',
    exportPdfBusy: 'Generando PDF...',
    exportPdfSuccess: 'PDF descargado.',
    exportDocBtn: 'Exportar a Google Doc',
    exportDocBusy: 'Creando Google Doc...',
    exportDocSuccess: 'Guardado en Google Drive.',
    openGoogleDoc: 'Abrir Google Doc',
    googleSignInHint: 'Inicia sesión con Google para crear un nuevo Google Doc en tu Drive.',
    googleSignInBtn: 'Iniciar sesión con Google',
    googleSignOut: 'Cerrar sesión',
    googleSignedInAs: 'Conectado como',
    googleSignInError: 'Se canceló o bloqueó el inicio de sesión. Permite ventanas emergentes e inténtalo de nuevo.',
    googleSessionExpired: 'Tu sesión de Google expiró. Vuelve a iniciar sesión para exportar.',
    exportError: 'No se pudo exportar ahora mismo. Inténtalo de nuevo.',
    syncTitle: 'Sincronizar entre dispositivos',
    syncDesc: 'Inicia sesión con Google para mantener tus solicitudes, carpetas y ajustes sincronizados en tu móvil y ordenador.',
    syncLocalFilesNote: 'Los archivos subidos permanecen guardados de forma privada en cada dispositivo.',
    syncStatusSyncing: 'Sincronizando...',
    syncStatusSynced: 'Sincronizado en la nube',
    syncStatusError: 'Sincronización en pausa: revisa tu conexión.',
    syncConnectDriveHint: 'Vuelve a conectar Google Drive para crear un Google Doc.',
    syncConnectDriveBtn: 'Conectar Google Drive',
    syncConnectedToast: 'Sincronización activada.',
    syncMergedToast: 'Tus solicitudes locales se han sincronizado con Google.',
    syncSignedOutToast: 'Sesión cerrada. Se mantiene una copia local.',
    sampleData: 'Datos de ejemplo',
    clearSamplesDesc: 'Elimina las solicitudes de muestra para empezar de cero.',
    clearSamplesBtn: 'Borrar ejemplos',
    done: 'Listo',
  },
  preview: {
    opening: 'Abriendo documento...',
    notFound: 'No se encontró este archivo en tu biblioteca del navegador.',
    loadError: 'No se puede abrir la vista previa ahora mismo.',
    unavailableTitle: 'Vista previa no disponible para este tipo de archivo',
    unavailableDesc:
      'Tu archivo está guardado en este navegador. Descárgalo para abrirlo en otra aplicación.',
    downloadFile: 'Descargar archivo',
  },
  footer: {
    privacy: 'Guardado de forma privada en este dispositivo.',
  },
  toasts: {
    saved: 'Cambios guardados.',
    added: (org) => `Se añadió ${org} a tu escritorio activo.`,
    sent: (org) => `Enviada a ${org} — movida a Hechas.`,
    viewInDone: 'Ver en Hechas',
    movedBack: (org) => `${org} volvió a Activas.`,
    openActive: 'Abrir Activas',
    removed: 'Solicitud eliminada.',
    samplesCleared: 'Datos de ejemplo eliminados.',
    fileSaved: (name) => `"${name}" guardado en tu biblioteca.`,
    filesSaved: (n) => `${n} archivos guardados en tu biblioteca.`,
    docUpdated: 'Documento actualizado.',
    docDeleted: 'Documento eliminado.',
  },
  confirm: {
    cancel: 'Cancelar',
    removeAppTitle: '¿Eliminar solicitud?',
    removeAppDesc: (org, role) =>
      `¿Eliminar "${org} — ${role}" y su lista de tareas de Ace Apply? Tus archivos de la biblioteca no se borran.`,
    remove: 'Eliminar',
    clearTitle: '¿Eliminar solicitudes de ejemplo?',
    clearDesc: (n) =>
      `¿Eliminar ${n} ${
        n === 1 ? 'solicitud de muestra' : 'solicitudes de muestra'
      }? Todo lo que añadiste se conservará.`,
    clearBtn: 'Borrar ejemplos',
    deleteDocTitle: '¿Eliminar documento?',
    deleteDocDesc: (name, linked) =>
      linked > 0
        ? `"${name}" está adjunto a ${linked} ${
            linked === 1 ? 'solicitud' : 'solicitudes'
          }. Al eliminarlo se desvinculará de ellas.`
        : `¿Eliminar permanentemente "${name}" de tu biblioteca del navegador?`,
    deleteBtn: 'Eliminar',
  },
};

const fr: Translations = {
  ...en,
  folders: {
    folderLabel: 'Dossier',
    newTitle: 'Nouveau dossier',
    editTitle: 'Modifier le dossier',
    subtitle: 'Classez vos candidatures dans des dossiers nommés et colorés à votre façon.',
    nameLabel: 'Nom du dossier',
    namePlaceholder: 'ex. Stages été, Temps partiel',
    nameRequired: 'Veuillez donner un nom à votre dossier.',
    colorLabel: 'Couleur',
    previewLabel: 'Aperçu',
    previewFallback: 'Nouveau dossier',
    createBtn: 'Créer le dossier',
    saveBtn: 'Enregistrer',
    deleteBtn: 'Supprimer',
    deleteTitle: 'Supprimer le dossier ?',
    deleteDesc: (name, count) =>
      count > 0
        ? `Supprimer « ${name} » ? Les ${count} candidature${
            count > 1 ? 's' : ''
          } à l’intérieur seront conservées sans dossier.`
        : `Supprimer le dossier vide « ${name} » ?`,
    deleteLinkedHint: (count) =>
      `${count} candidature${count > 1 ? 's' : ''} seront conservées en sécurité.`,
    addFolderBtn: 'Nouveau dossier',
    editFolderAria: (name) => `Modifier le dossier ${name}`,
    uncategorized: 'Sans dossier',
    allFolders: 'Tous les dossiers',
    createdToast: (name) => `Dossier « ${name} » créé.`,
    updatedToast: (name) => `Dossier « ${name} » mis à jour.`,
    deletedToast: (name) => `Dossier « ${name} » supprimé.`,
  },
  nav: {
    active: 'Actives',
    documents: 'Documents',
    progress: 'Progrès',
    newApplication: 'Nouvelle candidature',
    settings: 'Paramètres',
  },
  categories: {
    College: 'Université',
    Internship: 'Stage',
    Job: 'Emploi',
  },
  docTags: {
    CV: 'CV',
    'Cover Letter': 'Lettre',
    Transcript: 'Relevé',
    Portfolio: 'Portfolio',
    Reference: 'Référence',
    Other: 'Autre',
  },
  outcomes: {
    'Submitted / Awaiting Reply': 'Envoyée / En attente',
    Interview: 'Entretien',
    Accepted: 'Acceptée',
    Waitlisted: "Liste d'attente",
    Rejected: 'Refusée',
  },
  all: 'Toutes',
  allCategories: 'Toutes les catégories',
  allOutcomes: 'Tous les statuts',
  active: {
    ...en.active,
    title: 'Candidatures actives',
    subtitle: 'Suivez chaque université, stage et emploi en toute sérénité.',
    clearSamples: 'Effacer les exemples',
    searchPlaceholder: 'Rechercher...',
    sortDeadline: 'Échéance proche',
    sortProgress: 'Progression',
    sortNewest: 'Plus récentes',
    emptyTitle: 'Un bureau apaisé vous attend',
    emptyNoMatchTitle: 'Aucun résultat',
    emptyDesc:
      'Ajoutez une université, un stage ou un emploi qui vous intéresse et avancez une étape sereine à la fois.',
    emptyNoMatchDesc:
      'Essayez d’effacer votre recherche ou de changer le filtre de dossier.',
    addFirst: 'Ajouter une candidature',
    resetFilters: 'Réinitialiser',
  },
  card: {
    notStarted: 'Non commencé',
    inProgress: 'En cours',
    portal: 'Portail',
    checklist: 'Tâches',
    noTasksYet: 'Aucune tâche pour l’instant',
    doneRatio: (d, t) => `${d}/${t} faites`,
    addTaskPlaceholder: 'Ajouter une tâche...',
    addTask: 'Ajouter',
    allCheckedNote: 'Tout est prêt. Cliquez sur Envoyée une fois transmise.',
    documents: 'Documents',
    attach: 'Joindre',
    done: 'Fait',
    libraryEmpty: 'Votre bibliothèque de documents est vide.',
    uploadFiles: 'Importer des fichiers',
    readyFooter: 'Prête à envoyer',
    draftingFooter: 'Avancez à votre rythme',
    submittedBtn: 'Envoyée',
    noDeadline: 'Aucune date',
    dueToday: "Aujourd'hui",
    dueTomorrow: 'Demain',
    dueInDays: (n) => `Dans ${n} jours`,
    pastDeadline: (n) => `Retard de ${n} j`,
  },
  modal: {
    newTitle: 'Nouvelle candidature',
    editTitle: 'Modifier la candidature',
    subtitle: 'Notez les détails avec soin pour ne rien oublier.',
    category: 'Catégorie',
    organization: 'Organisation / École / Entreprise *',
    organizationPlaceholder: 'ex. Sciences Po, Studio Artek',
    role: 'Poste / Programme *',
    rolePlaceholder: 'ex. Master Informatique, Stage Design',
    deadline: 'Date limite',
    url: 'Lien de candidature',
    notes: 'Notes',
    notesPlaceholder: 'Contacts, consignes, points forts à mettre en avant...',
    prefillChecklist: (c) => `Préremplir une liste de départ pour ${c}`,
    prefillHint: 'Vous pouvez modifier, ajouter ou supprimer chaque tâche sur la carte.',
    attachFromLibrary: 'Joindre depuis la bibliothèque',
    cancel: 'Annuler',
    saveChanges: 'Enregistrer',
    addApplication: 'Ajouter',
    requiredError: 'Veuillez saisir une organisation et un poste ou programme.',
  },
  library: {
    kicker: 'Dossier réutilisable',
    title: 'Bibliothèque de',
    titleAccent: 'documents',
    subtitle: 'Conservez vos CV, lettres, relevés et portfolios en local.',
    savedCount: (n) => `${n} fichier${n > 1 ? 's' : ''} enregistré${n > 1 ? 's' : ''}`,
    dropActive: 'Relâchez pour enregistrer',
    dropIdle: 'Déposez vos fichiers ici',
    dropHint: 'PDF, documents Word, images et fichiers texte restent enregistrés dans ce navigateur.',
    labelAs: 'Catégorie',
    chooseFiles: 'Choisir des fichiers',
    saving: 'Enregistrement...',
    searchPlaceholder: 'Rechercher un fichier...',
    loading: 'Chargement de votre bibliothèque...',
    emptyTitle: 'Votre dossier est prêt',
    emptyDesc: 'Importez votre CV, lettre ou relevé une fois, puis joignez-les à chaque candidature.',
    noMatch: 'Aucun document ne correspond à ce filtre.',
    showAll: 'Afficher tous les documents',
    added: 'Ajouté',
    linkedTo: (n) => `Lié à ${n} candidature${n > 1 ? 's' : ''}`,
    preview: 'Aperçu',
    download: 'Télécharger',
  },
  progress: {
    kicker: 'Étapes sereines',
    title: 'Progrès &',
    titleAccent: 'Envoyées',
    subtitle: 'Avancez régulièrement, sans pression. Célébrez chaque candidature envoyée.',
    streakLabel: 'Série active',
    dayWord: (n) => (n === 1 ? 'jour' : 'jours'),
    activeWeeks: (n) => `${n} ${n === 1 ? 'semaine' : 'semaines'} de suite`,
    everyStepCounts: 'Chaque pas compte',
    totalSubmitted: 'Total envoyées',
    sentThisMonth: (n) => `${n} ce mois-ci`,
    activeDrafts: 'En cours',
    currentlyPreparing: 'En préparation',
    repliesLogged: 'Réponses',
    repliesHint: 'Entretiens, offres et suivis',
    today: "Aujourd'hui",
    selectedDate: 'Date sélectionnée',
    noSentOnDate: 'Aucune candidature envoyée ce jour. Préparer et se reposer comptent aussi.',
    doneTitle: 'Dossier',
    doneTitleAccent: 'Terminées',
    doneSubtitle: 'Toutes vos candidatures envoyées, avec statuts et notes de suivi.',
    emptyDoneTitle: 'Rien dans Terminées pour le moment',
    emptyDoneDesc: 'Cliquez sur Envoyée sur une candidature active pour enregistrer la date du jour.',
    noMatchDone: 'Aucune candidature envoyée ne correspond à ces filtres.',
    resetFilters: 'Réinitialiser',
    sentLabel: 'Envoyée',
    tasksDoneRatio: (d, t) => `${d}/${t} tâches faites`,
    attached: 'Pièces jointes :',
    followUpNotes: 'Notes de suivi',
    followUpPlaceholder: 'Dates d’entretien, recruteurs, messages de remerciement...',
    moveBack: 'Remettre en actif',
    remove: 'Supprimer',
  },
  settings: {
    title: 'Paramètres',
    subtitle: 'Personnalisez votre espace Ace Apply.',
    appearance: 'Apparence',
    lightMode: 'Clair',
    darkMode: 'Sombre',
    language: 'Langue',
    exportTitle: 'Exporter les candidatures',
    exportDesc: (total, active, done) =>
      `${total} ${total === 1 ? 'candidature' : 'candidatures'} (${active} actives · ${done} envoyées) avec tâches, notes et dates.`,
    exportEmpty: 'Ajoutez au moins une candidature avant d’exporter.',
    exportPdfBtn: 'Télécharger PDF',
    exportPdfBusy: 'Création du PDF...',
    exportPdfSuccess: 'PDF téléchargé.',
    exportDocBtn: 'Exporter vers Google Doc',
    exportDocBusy: 'Création du Google Doc...',
    exportDocSuccess: 'Enregistré dans Google Drive.',
    openGoogleDoc: 'Ouvrir Google Doc',
    googleSignInHint: 'Connectez-vous avec Google pour créer un nouveau Google Doc dans votre Drive.',
    googleSignInBtn: 'Se connecter avec Google',
    googleSignOut: 'Déconnexion',
    googleSignedInAs: 'Connecté en tant que',
    googleSignInError: 'Connexion annulée ou bloquée. Autorisez les fenêtres pop-up et réessayez.',
    googleSessionExpired: 'Votre session Google a expiré. Reconnectez-vous pour exporter.',
    exportError: 'Export impossible pour le moment. Veuillez réessayer.',
    syncTitle: 'Synchroniser vos appareils',
    syncDesc: 'Connectez-vous avec Google pour retrouver vos candidatures, dossiers et réglages sur téléphone et ordinateur.',
    syncLocalFilesNote: 'Les fichiers importés restent stockés localement sur chaque appareil.',
    syncStatusSyncing: 'Synchronisation...',
    syncStatusSynced: 'Synchronisé sur le cloud',
    syncStatusError: 'Synchronisation interrompue.',
    syncConnectDriveHint: 'Reconnectez Google Drive pour créer un Google Doc.',
    syncConnectDriveBtn: 'Connecter Google Drive',
    syncConnectedToast: 'Synchronisation activée.',
    syncMergedToast: 'Vos candidatures locales sont maintenant synchronisées.',
    syncSignedOutToast: 'Déconnecté. Une copie locale reste sur cet appareil.',
    sampleData: 'Exemples',
    clearSamplesDesc: 'Supprimer les candidatures de démonstration.',
    clearSamplesBtn: 'Effacer',
    done: 'Fermer',
  },
  preview: {
    opening: 'Ouverture du document...',
    notFound: 'Ce fichier est introuvable dans votre bibliothèque locale.',
    loadError: 'Impossible d’ouvrir l’aperçu pour le moment.',
    unavailableTitle: 'Aperçu indisponible pour ce type de fichier',
    unavailableDesc: 'Votre fichier est conservé dans ce navigateur. Téléchargez-le pour l’ouvrir.',
    downloadFile: 'Télécharger',
  },
  footer: {
    privacy: 'Enregistré en privé sur cet appareil.',
  },
  toasts: {
    saved: 'Modifications enregistrées.',
    added: (org) => `${org} ajouté aux candidatures actives.`,
    sent: (org) => `Envoyée à ${org} — déplacée dans Terminées.`,
    viewInDone: 'Voir',
    movedBack: (org) => `${org} remis dans Actives.`,
    openActive: 'Ouvrir Actives',
    removed: 'Candidature supprimée.',
    samplesCleared: 'Exemples supprimés.',
    fileSaved: (name) => `« ${name} » enregistré dans votre bibliothèque.`,
    filesSaved: (n) => `${n} fichiers enregistrés.`,
    docUpdated: 'Document mis à jour.',
    docDeleted: 'Document supprimé.',
  },
  confirm: {
    cancel: 'Annuler',
    removeAppTitle: 'Supprimer la candidature ?',
    removeAppDesc: (org, role) =>
      `Supprimer « ${org} — ${role} » et sa liste de tâches ? Vos fichiers restent intacts.`,
    remove: 'Supprimer',
    clearTitle: 'Effacer les exemples ?',
    clearDesc: (n) =>
      `Supprimer les ${n} candidatures d’exemple ? Tout ce que vous avez ajouté sera conservé.`,
    clearBtn: 'Effacer',
    deleteDocTitle: 'Supprimer le document ?',
    deleteDocDesc: (name, linked) =>
      linked > 0
        ? `« ${name} » est joint à ${linked} candidature${
            linked > 1 ? 's' : ''
          }. Le supprimer le détachera de ces candidatures.`
        : `Supprimer définitivement « ${name} » de votre bibliothèque ?`,
    deleteBtn: 'Supprimer',
  },
};

const de: Translations = {
  ...en,
  folders: {
    folderLabel: 'Ordner',
    newTitle: 'Neuer Ordner',
    editTitle: 'Ordner bearbeiten',
    subtitle: 'Sortiere Bewerbungen in eigene Ordner mit Namen und Farbe.',
    nameLabel: 'Ordnername',
    namePlaceholder: 'z.B. Sommerpraktika, Teilzeit',
    nameRequired: 'Bitte gib deinem Ordner einen Namen.',
    colorLabel: 'Farbe',
    previewLabel: 'Vorschau',
    previewFallback: 'Neuer Ordner',
    createBtn: 'Ordner erstellen',
    saveBtn: 'Speichern',
    deleteBtn: 'Löschen',
    deleteTitle: 'Ordner löschen?',
    deleteDesc: (name, count) =>
      count > 0
        ? `„${name}“ löschen? Die ${count} ${
            count === 1 ? 'Bewerbung' : 'Bewerbungen'
          } darin bleiben ohne Ordner erhalten.`
        : `Leeren Ordner „${name}“ löschen?`,
    deleteLinkedHint: (count) =>
      `${count} ${count === 1 ? 'Bewerbung' : 'Bewerbungen'} bleiben sicher erhalten.`,
    addFolderBtn: 'Neuer Ordner',
    editFolderAria: (name) => `Ordner ${name} bearbeiten`,
    uncategorized: 'Ohne Ordner',
    allFolders: 'Alle Ordner',
    createdToast: (name) => `Ordner „${name}“ erstellt.`,
    updatedToast: (name) => `Ordner „${name}“ aktualisiert.`,
    deletedToast: (name) => `Ordner „${name}“ gelöscht.`,
  },
  nav: {
    active: 'Aktiv',
    documents: 'Dokumente',
    progress: 'Fortschritt',
    newApplication: 'Neue Bewerbung',
    settings: 'Einstellungen',
  },
  categories: {
    College: 'Studium',
    Internship: 'Praktikum',
    Job: 'Job',
  },
  docTags: {
    CV: 'Lebenslauf',
    'Cover Letter': 'Anschreiben',
    Transcript: 'Zeugnis',
    Portfolio: 'Portfolio',
    Reference: 'Referenz',
    Other: 'Sonstiges',
  },
  outcomes: {
    'Submitted / Awaiting Reply': 'Gesendet / Offen',
    Interview: 'Gespräch',
    Accepted: 'Zugesagt',
    Waitlisted: 'Warteliste',
    Rejected: 'Abgelehnt',
  },
  all: 'Alle',
  allCategories: 'Alle Kategorien',
  allOutcomes: 'Alle Status',
  active: {
    ...en.active,
    title: 'Aktive Bewerbungen',
    subtitle: 'Verfolge jede Uni-, Praktikums- und Jobbewerbung in Ruhe.',
    clearSamples: 'Beispieldaten löschen',
    searchPlaceholder: 'Bewerbungen suchen...',
    sortDeadline: 'Nächste Frist',
    sortProgress: 'Fortschritt',
    sortNewest: 'Neueste zuerst',
    emptyTitle: 'Ein freier Schreibtisch',
    emptyNoMatchTitle: 'Keine Treffer',
    emptyDesc:
      'Füge ein Studium, ein Praktikum oder einen Job hinzu und gehe es in aller Ruhe Schritt für Schritt an.',
    emptyNoMatchDesc:
      'Lösche deine Suche oder wechsle den Ordnerfilter.',
    addFirst: 'Erste Bewerbung anlegen',
    resetFilters: 'Filter zurücksetzen',
  },
  card: {
    notStarted: 'Nicht begonnen',
    inProgress: 'In Arbeit',
    portal: 'Portal',
    checklist: 'Checkliste',
    noTasksYet: 'Noch keine Aufgaben',
    doneRatio: (d, t) => `${d}/${t} erledigt`,
    addTaskPlaceholder: 'Aufgabe hinzufügen...',
    addTask: 'Hinzufügen',
    allCheckedNote: 'Alles erledigt. Klicke Gesendet, sobald sie abgeschickt ist.',
    documents: 'Dokumente',
    attach: 'Anhängen',
    done: 'Fertig',
    libraryEmpty: 'Deine Dokumentenbibliothek ist leer.',
    uploadFiles: 'Dateien hochladen',
    readyFooter: 'Bereit zum Senden',
    draftingFooter: 'In deinem Tempo',
    submittedBtn: 'Gesendet',
    noDeadline: 'Keine Frist',
    dueToday: 'Heute fällig',
    dueTomorrow: 'Morgen fällig',
    dueInDays: (n) => `In ${n} Tagen`,
    pastDeadline: (n) => `${n} Tage überfällig`,
  },
  modal: {
    newTitle: 'Neue Bewerbung',
    editTitle: 'Bewerbung bearbeiten',
    subtitle: 'Halte alle Details in Ruhe fest, damit nichts verloren geht.',
    category: 'Kategorie',
    organization: 'Organisation / Hochschule / Firma *',
    organizationPlaceholder: 'z.B. TU München, Studio Artek',
    role: 'Position / Studiengang *',
    rolePlaceholder: 'z.B. MSc Informatik, Design-Praktikum',
    deadline: 'Frist',
    url: 'Bewerbungslink',
    notes: 'Notizen',
    notesPlaceholder: 'Ansprechpartner, Motivationsfragen, Stärken...',
    prefillChecklist: (c) => `Start-Checkliste für ${c} vorfüllen`,
    prefillHint: 'Du kannst jede Aufgabe in der Karte anpassen oder löschen.',
    attachFromLibrary: 'Aus Dokumentenbibliothek anhängen',
    cancel: 'Abbrechen',
    saveChanges: 'Speichern',
    addApplication: 'Hinzufügen',
    requiredError: 'Bitte gib sowohl eine Organisation als auch eine Position an.',
  },
  library: {
    kicker: 'Wiederverwendbare Mappe',
    title: 'Dokumenten-',
    titleAccent: 'Bibliothek',
    subtitle: 'Lebensläufe, Anschreiben und Zeugnisse lokal im Browser sichern.',
    savedCount: (n) => `${n} gespeicherte ${n === 1 ? 'Datei' : 'Dateien'}`,
    dropActive: 'Loslassen zum Speichern',
    dropIdle: 'Dateien hier ablegen',
    dropHint: 'PDFs, Word-Dateien, Bilder und Textdateien bleiben im Browser gespeichert.',
    labelAs: 'Label',
    chooseFiles: 'Dateien wählen',
    saving: 'Speichern...',
    searchPlaceholder: 'Dateinamen suchen...',
    loading: 'Dokumentenbibliothek wird geladen...',
    emptyTitle: 'Deine Mappe ist bereit',
    emptyDesc: 'Lade Lebenslauf, Anschreiben oder Zeugnisse einmal hoch und verknüpfe sie mit jeder Bewerbung.',
    noMatch: 'Keine Dokumente passen zum aktuellen Filter.',
    showAll: 'Alle Dokumente anzeigen',
    added: 'Hinzugefügt',
    linkedTo: (n) => `Mit ${n} ${n === 1 ? 'Bewerbung' : 'Bewerbungen'} verknüpft`,
    preview: 'Vorschau',
    download: 'Herunterladen',
  },
  progress: {
    kicker: 'Ruhige Meilensteine',
    title: 'Fortschritt &',
    titleAccent: 'Erledigt',
    subtitle: 'Stetiges Tempo statt Massenbewerbungen. Feiere jede bewusste Bewerbung.',
    streakLabel: 'Serie',
    dayWord: (n) => (n === 1 ? 'Tag' : 'Tage'),
    activeWeeks: (n) => `${n} ${n === 1 ? 'Woche' : 'Wochen'} aktiv`,
    everyStepCounts: 'Jeder ruhige Schritt zählt',
    totalSubmitted: 'Gesamt gesendet',
    sentThisMonth: (n) => `${n} diesen Monat`,
    activeDrafts: 'Aktive Entwürfe',
    currentlyPreparing: 'In Vorbereitung',
    repliesLogged: 'Rückmeldungen',
    repliesHint: 'Gespräche, Angebote & Updates',
    today: 'Heute',
    selectedDate: 'Ausgewähltes Datum',
    noSentOnDate: 'An diesem Tag wurde nichts gesendet. Vorbereitung und Pausen zählen auch.',
    doneTitle: 'Erledigt-',
    doneTitleAccent: 'Ordner',
    doneSubtitle: 'Alle offiziell versendeten Bewerbungen mit Status und Nachfass-Notizen.',
    emptyDoneTitle: 'Noch nichts in Erledigt',
    emptyDoneDesc: 'Klicke bei einer aktiven Bewerbung auf Gesendet, um sie hier zu archivieren.',
    noMatchDone: 'Keine gesendeten Bewerbungen passen zu diesen Filtern.',
    resetFilters: 'Filter zurücksetzen',
    sentLabel: 'Gesendet',
    tasksDoneRatio: (d, t) => `${d}/${t} Aufgaben erledigt`,
    attached: 'Angehängt:',
    followUpNotes: 'Nachfass-Notizen',
    followUpPlaceholder: 'Gesprächstermine, Kontakte, Dankschreiben oder Gedanken...',
    moveBack: 'Zurück zu Aktiv',
    remove: 'Entfernen',
  },
  settings: {
    title: 'Einstellungen',
    subtitle: 'Passe deinen Ace Apply Schreibtisch an.',
    appearance: 'Darstellung',
    lightMode: 'Hell',
    darkMode: 'Dunkel',
    language: 'Sprache',
    exportTitle: 'Bewerbungen exportieren',
    exportDesc: (total, active, done) =>
      `${total} ${total === 1 ? 'Bewerbung' : 'Bewerbungen'} (${active} aktiv · ${done} erledigt) inkl. Checklisten, Notizen und Fristen.`,
    exportEmpty: 'Füge mindestens eine Bewerbung hinzu, um zu exportieren.',
    exportPdfBtn: 'PDF herunterladen',
    exportPdfBusy: 'PDF wird erstellt...',
    exportPdfSuccess: 'PDF heruntergeladen.',
    exportDocBtn: 'Als Google Doc',
    exportDocBusy: 'Google Doc wird erstellt...',
    exportDocSuccess: 'In Google Drive gespeichert.',
    openGoogleDoc: 'Google Doc öffnen',
    googleSignInHint: 'Melde dich mit Google an, um ein neues Google Doc in deinem Drive zu erstellen.',
    googleSignInBtn: 'Mit Google anmelden',
    googleSignOut: 'Abmelden',
    googleSignedInAs: 'Angemeldet als',
    googleSignInError: 'Anmeldung abgebrochen oder blockiert. Bitte Pop-ups erlauben und erneut versuchen.',
    googleSessionExpired: 'Deine Google-Sitzung ist abgelaufen. Bitte erneut anmelden.',
    exportError: 'Export fehlgeschlagen. Bitte versuche es erneut.',
    syncTitle: 'Geräteübergreifend synchronisieren',
    syncDesc: 'Melde dich mit Google an, um Bewerbungen, Ordner und Einstellungen auf Handy und Computer aktuell zu halten.',
    syncLocalFilesNote: 'Hochgeladene Dateien bleiben privat auf dem jeweiligen Gerät.',
    syncStatusSyncing: 'Synchronisiere...',
    syncStatusSynced: 'In der Cloud synchronisiert',
    syncStatusError: 'Synchronisierung pausiert.',
    syncConnectDriveHint: 'Verbinde Google Drive erneut, um ein Google Doc zu erstellen.',
    syncConnectDriveBtn: 'Google Drive verbinden',
    syncConnectedToast: 'Cloud-Sync ist aktiv.',
    syncMergedToast: 'Deine lokalen Bewerbungen wurden synchronisiert.',
    syncSignedOutToast: 'Abgemeldet. Eine lokale Kopie bleibt gespeichert.',
    sampleData: 'Beispieldaten',
    clearSamplesDesc: 'Vorgefüllte Beispielbewerbungen entfernen.',
    clearSamplesBtn: 'Löschen',
    done: 'Fertig',
  },
  preview: {
    opening: 'Dokument wird geöffnet...',
    notFound: 'Diese Datei wurde in deiner Browser-Bibliothek nicht gefunden.',
    loadError: 'Vorschau konnte gerade nicht geöffnet werden.',
    unavailableTitle: 'Für diesen Dateityp ist keine Vorschau verfügbar',
    unavailableDesc: 'Deine Datei ist sicher gespeichert. Lade sie herunter, um sie zu öffnen.',
    downloadFile: 'Datei herunterladen',
  },
  footer: {
    privacy: 'Lokal und privat auf diesem Gerät gespeichert.',
  },
  toasts: {
    saved: 'Änderungen gespeichert.',
    added: (org) => `${org} hinzugefügt.`,
    sent: (org) => `An ${org} gesendet — zu Erledigt verschoben.`,
    viewInDone: 'Anzeigen',
    movedBack: (org) => `${org} zurück zu Aktiv verschoben.`,
    openActive: 'Aktiv öffnen',
    removed: 'Bewerbung entfernt.',
    samplesCleared: 'Beispieldaten gelöscht.',
    fileSaved: (name) => `„${name}“ gespeichert.`,
    filesSaved: (n) => `${n} Dateien gespeichert.`,
    docUpdated: 'Dokument aktualisiert.',
    docDeleted: 'Dokument gelöscht.',
  },
  confirm: {
    cancel: 'Abbrechen',
    removeAppTitle: 'Bewerbung entfernen?',
    removeAppDesc: (org, role) =>
      `„${org} — ${role}“ und die Checkliste entfernen? Deine Dateien bleiben erhalten.`,
    remove: 'Entfernen',
    clearTitle: 'Beispielbewerbungen löschen?',
    clearDesc: (n) =>
      `Die ${n} Beispielbewerbungen entfernen? Eigene Einträge bleiben erhalten.`,
    clearBtn: 'Löschen',
    deleteDocTitle: 'Dokument löschen?',
    deleteDocDesc: (name, linked) =>
      linked > 0
        ? `„${name}“ ist mit ${linked} ${
            linked === 1 ? 'Bewerbung' : 'Bewerbungen'
          } verknüpft und wird beim Löschen gelöst.`
        : `„${name}“ dauerhaft aus der Bibliothek löschen?`,
    deleteBtn: 'Löschen',
  },
};

const sk: Translations = {
  ...en,
  folders: {
    folderLabel: 'Priečinok',
    newTitle: 'Nový priečinok',
    editTitle: 'Upraviť priečinok',
    subtitle: 'Zaraď si prihlášky do priečinkov podľa vlastného názvu a farby.',
    nameLabel: 'Názov priečinka',
    namePlaceholder: 'napr. Letné stáže, Brigády',
    nameRequired: 'Prosím, zadaj názov priečinka.',
    colorLabel: 'Farba',
    previewLabel: 'Náhľad',
    previewFallback: 'Nový priečinok',
    createBtn: 'Vytvoriť',
    saveBtn: 'Uložiť',
    deleteBtn: 'Zmazať',
    deleteTitle: 'Zmazať priečinok?',
    deleteDesc: (name, count) =>
      count > 0
        ? `Zmazať „${name}“? ${count} ${
            count === 1 ? 'prihláška' : count < 5 ? 'prihlášky' : 'prihlášok'
          } vo vnútri zostane bez priečinka.`
        : `Zmazať prázdny priečinok „${name}“?`,
    deleteLinkedHint: (count) =>
      `${count} ${
        count === 1 ? 'prihláška zostane' : count < 5 ? 'prihlášky zostanú' : 'prihlášok zostane'
      } bezpečne uložených.`,
    addFolderBtn: 'Nový priečinok',
    editFolderAria: (name) => `Upraviť priečinok ${name}`,
    uncategorized: 'Bez priečinka',
    allFolders: 'Všetky priečinky',
    createdToast: (name) => `Priečinok „${name}“ vytvorený.`,
    updatedToast: (name) => `Priečinok „${name}“ upravený.`,
    deletedToast: (name) => `Priečinok „${name}“ zmazaný.`,
  },
  nav: {
    active: 'Aktívne',
    documents: 'Dokumenty',
    progress: 'Pokrok',
    newApplication: 'Nová prihláška',
    settings: 'Nastavenia',
  },
  categories: {
    College: 'Škola',
    Internship: 'Stáž',
    Job: 'Práca',
  },
  docTags: {
    CV: 'Životopis',
    'Cover Letter': 'Motivačný list',
    Transcript: 'Výpis',
    Portfolio: 'Portfólio',
    Reference: 'Referencia',
    Other: 'Iné',
  },
  outcomes: {
    'Submitted / Awaiting Reply': 'Odoslaná / Čaká sa',
    Interview: 'Pohovor',
    Accepted: 'Prijatá',
    Waitlisted: 'Čakacia listina',
    Rejected: 'Zamietnutá',
  },
  all: 'Všetky',
  allCategories: 'Všetky kategórie',
  allOutcomes: 'Všetky výsledky',
  active: {
    ...en.active,
    title: 'Aktívne prihlášky',
    subtitle: 'Sleduj každú prihlášku na školu, stáž či prácu v pokoji.',
    clearSamples: 'Vymazať ukážky',
    searchPlaceholder: 'Hľadať prihlášky...',
    sortDeadline: 'Najbližší termín',
    sortProgress: 'Pokrok úloh',
    sortNewest: 'Najnovšie',
    emptyTitle: 'Čistý stôl čaká',
    emptyNoMatchTitle: 'Žiadne zhody',
    emptyDesc:
      'Pridaj si školu, stáž alebo prácu, ktorá ťa láka, a postupuj v pokoji krok za krokom.',
    emptyNoMatchDesc:
      'Skús vymazať vyhľadávanie alebo prepnúť filter priečinkov.',
    addFirst: 'Pridať prvú prihlášku',
    resetFilters: 'Zrušiť filtre',
  },
  card: {
    notStarted: 'Nezačaté',
    inProgress: 'Rozpracované',
    portal: 'Portál',
    checklist: 'Zoznam úloh',
    noTasksYet: 'Zatiaľ žiadne úlohy',
    doneRatio: (d, t) => `${d}/${t} hotové`,
    addTaskPlaceholder: 'Pridať úlohu...',
    addTask: 'Pridať',
    allCheckedNote: 'Všetko je hotové. Klikni Odoslaná až keď ju naozaj odošleš.',
    documents: 'Dokumenty',
    attach: 'Priložiť',
    done: 'Hotovo',
    libraryEmpty: 'Tvoja knižnica dokumentov je prázdna.',
    uploadFiles: 'Nahrať súbory',
    readyFooter: 'Pripravená na odoslanie',
    draftingFooter: 'Svojím tempom',
    submittedBtn: 'Odoslaná',
    noDeadline: 'Bez termínu',
    dueToday: 'Termín dnes',
    dueTomorrow: 'Termín zajtra',
    dueInDays: (n) => `O ${n} dní`,
    pastDeadline: (n) => `Po termíne ${n} d`,
  },
  modal: {
    newTitle: 'Nová prihláška',
    editTitle: 'Upraviť prihlášku',
    subtitle: 'Zaznač si detaily prehľadne, aby sa nič nestratilo.',
    category: 'Kategória',
    organization: 'Organizácia / Škola / Firma *',
    organizationPlaceholder: 'napr. Univerzita Komenského, Studio Artek',
    role: 'Pozícia / Odbor *',
    rolePlaceholder: 'napr. Informatika, Stáž pre dizajnérov',
    deadline: 'Termín',
    url: 'Odkaz na prihlášku',
    notes: 'Poznámky',
    notesPlaceholder: 'Kontakty, témy eseje, silné stránky...',
    prefillChecklist: (c) => `Predvyplniť úvodný zoznam úloh pre ${c}`,
    prefillHint: 'Každú úlohu môžeš neskôr upraviť alebo odstrániť priamo na karte.',
    attachFromLibrary: 'Priložiť z knižnice dokumentov',
    cancel: 'Zrušiť',
    saveChanges: 'Uložiť zmeny',
    addApplication: 'Pridať prihlášku',
    requiredError: 'Zadaj prosím organizáciu aj pozíciu alebo odbor.',
  },
  library: {
    kicker: 'Opakovane použiteľné',
    title: 'Knižnica',
    titleAccent: 'dokumentov',
    subtitle: 'Ulož si životopisy, motivačné listy a portfóliá bezpečne v prehliadači.',
    savedCount: (n) =>
      `${n} ${n === 1 ? 'uložený súbor' : n < 5 ? 'uložené súbory' : 'uložených súborov'}`,
    dropActive: 'Pusti súbory pre uloženie',
    dropIdle: 'Presuň súbory sem',
    dropHint: 'PDF, dokumenty Word, obrázky a textové súbory zostanú uložené v prehliadači.',
    labelAs: 'Štítok',
    chooseFiles: 'Vybrať súbory',
    saving: 'Ukladám...',
    searchPlaceholder: 'Hľadať podľa názvu...',
    loading: 'Načítavam knižnicu dokumentov...',
    emptyTitle: 'Tvoja knižnica je pripravená',
    emptyDesc: 'Nahraj si životopis, motivačný list alebo výpis raz a pripájaj ich ku ktorejkoľvek prihláške.',
    noMatch: 'Žiadne dokumenty nezodpovedajú filtru.',
    showAll: 'Zobraziť všetky dokumenty',
    added: 'Pridané',
    linkedTo: (n) =>
      `Priložené k ${n} ${n === 1 ? 'prihláške' : 'prihláškam'}`,
    preview: 'Náhľad',
    download: 'Stiahnuť',
  },
  progress: {
    kicker: 'Pokojné míľniky',
    title: 'Pokrok &',
    titleAccent: 'Hotovo',
    subtitle: 'Pravidelný rytmus bez stresu. Osláv každú premyslenú prihlášku.',
    streakLabel: 'Séria odoslaní',
    dayWord: (n) => (n === 1 ? 'deň' : n < 5 ? 'dni' : 'dní'),
    activeWeeks: (n) => `${n} ${n === 1 ? 'týždeň' : n < 5 ? 'týždne' : 'týždňov'} po sebe`,
    everyStepCounts: 'Každý pokojný krok sa počíta',
    totalSubmitted: 'Celkom odoslané',
    sentThisMonth: (n) => `${n} tento mesiac`,
    activeDrafts: 'Aktívne návrhy',
    currentlyPreparing: 'Práve pripravuješ',
    repliesLogged: 'Odpovede',
    repliesHint: 'Pohovory, ponuky a novinky',
    today: 'Dnes',
    selectedDate: 'Vybraný dátum',
    noSentOnDate: 'V tento deň nebola odoslaná žiadna prihláška. Príprava a oddych sa tiež rátajú.',
    doneTitle: 'Priečinok',
    doneTitleAccent: 'Hotovo',
    doneSubtitle: 'Všetky odoslané prihlášky vrátane výsledkov a následných poznámok.',
    emptyDoneTitle: 'V Hotovo zatiaľ nič nie je',
    emptyDoneDesc: 'Klikni na Odoslaná pri aktívnej prihláške, aby sa zaznamenal dnešný dátum.',
    noMatchDone: 'Žiadne odoslané prihlášky nezodpovedajú filtrom.',
    resetFilters: 'Zrušiť filtre',
    sentLabel: 'Odoslané',
    tasksDoneRatio: (d, t) => `${d}/${t} úloh hotových`,
    attached: 'Priložené:',
    followUpNotes: 'Následné poznámky',
    followUpPlaceholder: 'Dátumy pohovorov, kontakty, poďakovania alebo postrehy...',
    moveBack: 'Vrátiť do aktívnych',
    remove: 'Odstrániť',
  },
  settings: {
    title: 'Nastavenia',
    subtitle: 'Prispôsob si svoje Ace Apply.',
    appearance: 'Vzhľad',
    lightMode: 'Svetlý',
    darkMode: 'Tmavý',
    language: 'Jazyk',
    exportTitle: 'Exportovať všetky prihlášky',
    exportDesc: (total, active, done) =>
      `${total} ${total === 1 ? 'prihláška' : total < 5 ? 'prihlášky' : 'prihlášok'} (${active} aktívnych · ${done} hotových) vrátane zoznamov úloh a poznámok.`,
    exportEmpty: 'Pred exportom pridaj aspoň jednu prihlášku.',
    exportPdfBtn: 'Stiahnuť PDF',
    exportPdfBusy: 'Vytváram PDF...',
    exportPdfSuccess: 'PDF stiahnuté.',
    exportDocBtn: 'Exportovať do Google Doc',
    exportDocBusy: 'Vytváram Google Doc...',
    exportDocSuccess: 'Uložené na Google Drive.',
    openGoogleDoc: 'Otvoriť Google Doc',
    googleSignInHint: 'Prihlás sa cez Google pre vytvorenie nového Google Doc na tvojom Drive.',
    googleSignInBtn: 'Prihlásiť sa cez Google',
    googleSignOut: 'Odhlásiť',
    googleSignedInAs: 'Prihlásený ako',
    googleSignInError: 'Prihlásenie bolo zrušené alebo zablokované. Povoľ vyskakovacie okná a skús znova.',
    googleSessionExpired: 'Tvoje prihlásenie Google vypršalo. Prihlás sa znova.',
    exportError: 'Export sa nepodaril. Skús to prosím znova.',
    syncTitle: 'Synchronizácia medzi zariadeniami',
    syncDesc: 'Prihlás sa cez Google, aby si mala rovnaké prihlášky, priečinky a nastavenia v mobile aj na počítači.',
    syncLocalFilesNote: 'Nahrané súbory v knižnici ostávajú uložené lokálne v každom zariadení.',
    syncStatusSyncing: 'Synchronizujem...',
    syncStatusSynced: 'Synchronizované v cloude',
    syncStatusError: 'Synchronizácia pozastavená.',
    syncConnectDriveHint: 'Pre uloženie nového Google Doc pripoj Google Drive znova.',
    syncConnectDriveBtn: 'Pripojiť Google Drive',
    syncConnectedToast: 'Synchronizácia je zapnutá.',
    syncMergedToast: 'Tvoje lokálne prihlášky sa synchronizovali s Google účtom.',
    syncSignedOutToast: 'Odhlásená. Lokálna kópia zostáva v zariadení.',
    sampleData: 'Ukážkové dáta',
    clearSamplesDesc: 'Odstrániť predvolené ukážkové prihlášky.',
    clearSamplesBtn: 'Vymazať',
    done: 'Hotovo',
  },
  preview: {
    opening: 'Otváram dokument...',
    notFound: 'Tento súbor sa nenašiel v knižnici prehliadača.',
    loadError: 'Náhľad sa momentálne nepodarilo otvoriť.',
    unavailableTitle: 'Pre tento typ súboru nie je náhľad k dispozícii',
    unavailableDesc: 'Súbor je bezpečne uložený. Stiahni si ho a otvor v inej aplikácii.',
    downloadFile: 'Stiahnuť súbor',
  },
  footer: {
    privacy: 'Uložené súkromne priamo v tomto zariadení.',
  },
  toasts: {
    saved: 'Zmeny uložené.',
    added: (org) => `${org} pridané medzi aktívne prihlášky.`,
    sent: (org) => `Odoslané do ${org} — presunuté do Hotovo.`,
    viewInDone: 'Pozrieť v Hotovo',
    movedBack: (org) => `${org} vrátené medzi aktívne.`,
    openActive: 'Otvoriť Aktívne',
    removed: 'Prihláška odstránená.',
    samplesCleared: 'Ukážkové dáta vymazané.',
    fileSaved: (name) => `„${name}“ uložené do knižnice.`,
    filesSaved: (n) => `Do knižnice sa uložilo ${n} súborov.`,
    docUpdated: 'Dokument upravený.',
    docDeleted: 'Dokument vymazaný.',
  },
  confirm: {
    cancel: 'Zrušiť',
    removeAppTitle: 'Odstrániť prihlášku?',
    removeAppDesc: (org, role) =>
      `Odstrániť „${org} — ${role}“ a jej zoznam úloh? Súbory v knižnici zostanú nedotknuté.`,
    remove: 'Odstrániť',
    clearTitle: 'Vymazať ukážkové prihlášky?',
    clearDesc: (n) =>
      `Odstrániť ${n} ukážkových prihlášok? Všetko, čo si pridala sama, zostane.`,
    clearBtn: 'Vymazať',
    deleteDocTitle: 'Zmazať dokument?',
    deleteDocDesc: (name, linked) =>
      linked > 0
        ? `„${name}“ je pripojený k ${linked} ${
            linked === 1 ? 'prihláške' : 'prihláškam'
          }. Zmazaním ho odstrániš a odpojíš.`
        : `Natrvalo odstrániť „${name}“ z knižnice prehliadača?`,
    deleteBtn: 'Zmazať',
  },
};

const ja: Translations = {
  ...en,
  folders: {
    folderLabel: 'フォルダ',
    newTitle: '新しいフォルダ',
    editTitle: 'フォルダを編集',
    subtitle: '好きな名前と色でフォルダを作って整理できます。',
    nameLabel: 'フォルダ名',
    namePlaceholder: '例：夏インターン、アルバイト',
    nameRequired: 'フォルダ名を入力してください。',
    colorLabel: 'カラー',
    previewLabel: 'プレビュー',
    previewFallback: '新しいフォルダ',
    createBtn: '作成',
    saveBtn: '保存',
    deleteBtn: '削除',
    deleteTitle: 'フォルダを削除しますか？',
    deleteDesc: (name, count) =>
      count > 0
        ? `「${name}」を削除しますか？中の${count}件の応募は未分類として残ります。`
        : `空のフォルダ「${name}」を削除しますか？`,
    deleteLinkedHint: (count) => `中の${count}件の応募は安全に残ります。`,
    addFolderBtn: '新しいフォルダ',
    editFolderAria: (name) => `フォルダ「${name}」を編集`,
    uncategorized: '未分類',
    allFolders: 'すべてのフォルダ',
    createdToast: (name) => `フォルダ「${name}」を作成しました。`,
    updatedToast: (name) => `フォルダ「${name}」を更新しました。`,
    deletedToast: (name) => `フォルダ「${name}」を削除しました。`,
  },
  nav: {
    active: '進行中',
    documents: '書類',
    progress: '進捗',
    newApplication: '新規応募',
    settings: '設定',
  },
  categories: {
    College: '大学・進学',
    Internship: 'インターン',
    Job: '就職',
  },
  docTags: {
    CV: '履歴書',
    'Cover Letter': '志望動機',
    Transcript: '成績証明',
    Portfolio: 'ポートフォリオ',
    Reference: '推薦状',
    Other: 'その他',
  },
  outcomes: {
    'Submitted / Awaiting Reply': '提出済み・結果待ち',
    Interview: '面接',
    Accepted: '合格・内定',
    Waitlisted: '補欠待ち',
    Rejected: '見送り',
  },
  all: 'すべて',
  allCategories: 'すべてのカテゴリ',
  allOutcomes: 'すべての結果',
  active: {
    ...en.active,
    title: '進行中の応募',
    subtitle: '進学・インターン・就職の応募を、穏やかに整理。',
    clearSamples: 'サンプルを削除',
    searchPlaceholder: '応募を検索...',
    sortDeadline: '締切が近い順',
    sortProgress: '進捗順',
    sortNewest: '新しい順',
    emptyTitle: '静かなデスクが待っています',
    emptyNoMatchTitle: '一致する応募がありません',
    emptyDesc:
      '気になる大学・インターン・就職先を追加して、ひとつずつ落ち着いて進めていきましょう。',
    emptyNoMatchDesc:
      '検索条件をクリアするか、フォルダのフィルターを切り替えてみてください。',
    addFirst: '最初の応募を追加',
    resetFilters: 'フィルターを解除',
  },
  card: {
    notStarted: '未着手',
    inProgress: '準備中',
    portal: '応募サイト',
    checklist: 'チェックリスト',
    noTasksYet: 'まだタスクがありません',
    doneRatio: (d, t) => `${d}/${t} 完了`,
    addTaskPlaceholder: 'タスクを追加...',
    addTask: '追加',
    allCheckedNote: 'すべて完了しました。実際に提出したら「提出済み」を押してください。',
    documents: '書類',
    attach: '添付',
    done: '完了',
    libraryEmpty: '書類ライブラリは空です。',
    uploadFiles: 'ファイルをアップロード',
    readyFooter: '提出準備OK',
    draftingFooter: '自分のペースで準備中',
    submittedBtn: '提出済み',
    noDeadline: '締切未設定',
    dueToday: '今日まで',
    dueTomorrow: '明日まで',
    dueInDays: (n) => `あと${n}日`,
    pastDeadline: (n) => `${n}日超過`,
  },
  modal: {
    newTitle: '新規応募',
    editTitle: '応募を編集',
    subtitle: '大切な詳細をわかりやすく記録しておきましょう。',
    category: 'カテゴリ',
    organization: '学校・企業・団体名 *',
    organizationPlaceholder: '例：東京大学、株式会社〇〇',
    role: '専攻・職種 *',
    rolePlaceholder: '例：情報工学修士、デザインインターン',
    deadline: '締切日',
    url: '応募URL',
    notes: 'メモ',
    notesPlaceholder: '担当者や志望動機のポイントなど...',
    prefillChecklist: (c) => `${c}用の初期チェックリストを追加`,
    prefillHint: '追加後に各タスクを自由に編集・削除できます。',
    attachFromLibrary: 'ライブラリから書類を添付',
    cancel: 'キャンセル',
    saveChanges: '変更を保存',
    addApplication: '追加する',
    requiredError: '組織名と専攻・職種の両方を入力してください。',
  },
  library: {
    kicker: '再利用ライブラリ',
    title: '書類',
    titleAccent: 'ライブラリ',
    subtitle: '履歴書やポートフォリオをブラウザ内に安全に保存。',
    savedCount: (n) => `${n}件のファイル`,
    dropActive: 'ドロップして保存',
    dropIdle: 'ファイルをドロップして保存',
    dropHint: 'PDF・Word・画像・テキストをブラウザ内に保存します。',
    labelAs: 'タグ',
    chooseFiles: 'ファイルを選択',
    saving: '保存中...',
    searchPlaceholder: 'ファイル名を検索...',
    loading: '書類ライブラリを読み込み中...',
    emptyTitle: 'ライブラリの準備ができました',
    emptyDesc: '履歴書や成績証明を一度アップロードすれば、どの応募にもすぐ添付できます。',
    noMatch: '条件に一致する書類がありません。',
    showAll: 'すべての書類を表示',
    added: '追加日',
    linkedTo: (n) => `${n}件の応募に添付中`,
    preview: 'プレビュー',
    download: 'ダウンロード',
  },
  progress: {
    kicker: '穏やかな記録',
    title: '進捗 &',
    titleAccent: '完了',
    subtitle: '焦らず自分のペースで。提出できた一歩を大切に記録しましょう。',
    streakLabel: '連続提出',
    dayWord: () => '日',
    activeWeeks: (n) => `${n}週連続で活動中`,
    everyStepCounts: '落ち着いた一歩が大切です',
    totalSubmitted: '提出合計',
    sentThisMonth: (n) => `今月 ${n}件`,
    activeDrafts: '進行中',
    currentlyPreparing: '準備中の応募',
    repliesLogged: '返信あり',
    repliesHint: '面接・内定・結果の記録',
    today: '今日',
    selectedDate: '選択日',
    noSentOnDate: 'この日に提出した応募はありません。準備や休息の日も大切です。',
    doneTitle: '完了',
    doneTitleAccent: 'フォルダ',
    doneSubtitle: '提出済みの応募と結果・フォローメモをまとめています。',
    emptyDoneTitle: '完了フォルダはまだ空です',
    emptyDoneDesc: '進行中の応募で「提出済み」を押すと、今日の日付とともにここへ移動します。',
    noMatchDone: '条件に一致する提出済み応募がありません。',
    resetFilters: 'フィルターを解除',
    sentLabel: '提出日',
    tasksDoneRatio: (d, t) => `${d}/${t} タスク完了`,
    attached: '添付：',
    followUpNotes: 'フォローメモ',
    followUpPlaceholder: '面接日、担当者、お礼メール、振り返りなど...',
    moveBack: '進行中に戻す',
    remove: '削除',
  },
  settings: {
    title: '設定',
    subtitle: 'Ace Applyの表示をカスタマイズ。',
    appearance: 'テーマ',
    lightMode: 'ライト',
    darkMode: 'ダーク',
    language: '言語',
    exportTitle: '応募をすべてエクスポート',
    exportDesc: (total, active, done) =>
      `${total}件（進行中 ${active}件・完了 ${done}件）のチェックリスト・メモ・締切・結果を出力します。`,
    exportEmpty: 'エクスポートするには応募を1件以上追加してください。',
    exportPdfBtn: 'PDFをダウンロード',
    exportPdfBusy: 'PDFを作成中...',
    exportPdfSuccess: 'PDFをダウンロードしました。',
    exportDocBtn: 'Google ドキュメントに出力',
    exportDocBusy: 'Google ドキュメントを作成中...',
    exportDocSuccess: 'Google ドライブに保存しました。',
    openGoogleDoc: 'Google ドキュメントを開く',
    googleSignInHint: 'Googleでログインすると、ドライブに新しいドキュメントを作成できます。',
    googleSignInBtn: 'Googleでログイン',
    googleSignOut: 'ログアウト',
    googleSignedInAs: 'ログイン中:',
    googleSignInError: 'ログインがキャンセルまたはブロックされました。ポップアップを許可して再試行してください。',
    googleSessionExpired: 'Googleのセッションが切れました。もう一度ログインしてください。',
    exportError: 'エクスポートに失敗しました。もう一度お試しください。',
    syncTitle: 'デバイス間で同期',
    syncDesc: 'Googleでログインすると、スマホ・タブレット・PCで同じ応募・フォルダ・設定を使えます。',
    syncLocalFilesNote: 'アップロードしたファイルは各端末にのみ安全に保存されます。',
    syncStatusSyncing: '同期中...',
    syncStatusSynced: 'クラウド同期済み',
    syncStatusError: '同期が一時停止されています。',
    syncConnectDriveHint: 'Google ドキュメントを作成するにはDriveを再接続してください。',
    syncConnectDriveBtn: 'Google ドライブを接続',
    syncConnectedToast: 'クラウド同期が有効になりました。',
    syncMergedToast: 'この端末の応募をGoogleアカウントに同期しました。',
    syncSignedOutToast: 'ログアウトしました。データはこの端末に残ります。',
    sampleData: 'サンプルデータ',
    clearSamplesDesc: '最初から入っているサンプル応募を削除します。',
    clearSamplesBtn: '削除する',
    done: '完了',
  },
  preview: {
    opening: '書類を開いています...',
    notFound: 'このファイルはブラウザのライブラリに見つかりませんでした。',
    loadError: '現在プレビューを開けません。',
    unavailableTitle: 'このファイル形式はプレビュー非対応です',
    unavailableDesc: 'ファイルはこのブラウザに保存されています。ダウンロードして開いてください。',
    downloadFile: 'ダウンロード',
  },
  footer: {
    privacy: 'データはこの端末にのみ安全に保存されます。',
  },
  toasts: {
    saved: '変更を保存しました。',
    added: (org) => `${org} を追加しました。`,
    sent: (org) => `${org} を提出済みに移動しました。`,
    viewInDone: '完了で見る',
    movedBack: (org) => `${org} を進行中に戻しました。`,
    openActive: '進行中を開く',
    removed: '応募を削除しました。',
    samplesCleared: 'サンプルデータを削除しました。',
    fileSaved: (name) => `「${name}」を保存しました。`,
    filesSaved: (n) => `${n}件のファイルを保存しました。`,
    docUpdated: '書類を更新しました。',
    docDeleted: '書類を削除しました。',
  },
  confirm: {
    cancel: 'キャンセル',
    removeAppTitle: '応募を削除しますか？',
    removeAppDesc: (org, role) =>
      `「${org} — ${role}」とチェックリストを削除しますか？ライブラリ内の書類は残ります。`,
    remove: '削除',
    clearTitle: 'サンプルを削除しますか？',
    clearDesc: (n) =>
      `サンプルの応募${n}件を削除しますか？自分で追加した応募は残ります。`,
    clearBtn: '削除',
    deleteDocTitle: '書類を削除しますか？',
    deleteDocDesc: (name, linked) =>
      linked > 0
        ? `「${name}」は${linked}件の応募に添付されています。削除すると添付も解除されます。`
        : `「${name}」をブラウザのライブラリから完全に削除しますか？`,
    deleteBtn: '削除',
  },
};

const sr: Translations = {
  nav: {
    active: 'Aktivne',
    documents: 'Dokumenti',
    progress: 'Napredak',
    newApplication: 'Nova prijava',
    settings: 'Podešavanja',
  },
  categories: {
    College: 'Fakultet',
    Internship: 'Praksa',
    Job: 'Posao',
  },
  docTags: {
    CV: 'CV',
    'Cover Letter': 'Propratno pismo',
    Transcript: 'Uverenje o ocenama',
    Portfolio: 'Portfolio',
    Reference: 'Preporuka',
    Other: 'Ostalo',
  },
  outcomes: {
    'Submitted / Awaiting Reply': 'Poslato / Čeka se odgovor',
    Interview: 'Intervju',
    Accepted: 'Prihvaćeno',
    Waitlisted: 'Lista čekanja',
    Rejected: 'Odbijeno',
  },
  all: 'Sve',
  allCategories: 'Sve kategorije',
  allOutcomes: 'Svi ishodi',
  active: {
    title: 'Aktivne prijave',
    subtitle: 'Prati svaku prijavu za fakultet, praksu i posao na miru.',
    clearSamples: 'Ukloni primere',
    searchPlaceholder: 'Pretraži prijave...',
    sortDeadline: 'Najbliži rok',
    sortProgress: 'Napredak zadataka',
    sortNewest: 'Najnovije dodate',
    emptyTitle: 'Čist sto te čeka',
    emptyNoMatchTitle: 'Nema poklapanja',
    emptyDesc:
      'Dodaj fakultet, praksu ili posao koji te zanima i idi polako, korak po korak.',
    emptyNoMatchDesc:
      'Probaj da obrišeš pretragu ili promeniš filter fascikle.',
    addFirst: 'Dodaj prvu prijavu',
    resetFilters: 'Resetuj filtere',
  },
  card: {
    notStarted: 'Nije započeto',
    inProgress: 'U toku',
    portal: 'Portal',
    checklist: 'Lista zadataka',
    noTasksYet: 'Još nema zadataka',
    doneRatio: (d, t) => `${d}/${t} završeno`,
    addTaskPlaceholder: 'Dodaj zadatak...',
    addTask: 'Dodaj',
    allCheckedNote:
      'Svi zadaci su završeni. Klikni Poslato tek kada zaista pošalješ prijavu.',
    documents: 'Dokumenti',
    attach: 'Priloži',
    done: 'Gotovo',
    libraryEmpty: 'Tvoja biblioteka dokumenata je prazna.',
    uploadFiles: 'Otpremi fajlove',
    readyFooter: 'Spremno za slanje',
    draftingFooter: 'Svojim tempom',
    submittedBtn: 'Poslato',
    noDeadline: 'Bez roka',
    dueToday: 'Rok je danas',
    dueTomorrow: 'Rok je sutra',
    dueInDays: (n) => `Za ${n} dana`,
    pastDeadline: (n) =>
      n === 1 ? '1 dan posle roka' : `${n} dana posle roka`,
  },
  modal: {
    newTitle: 'Nova prijava',
    editTitle: 'Izmeni prijavu',
    subtitle: 'Zapiši detalje pregledno da se ništa ne izgubi.',
    category: 'Kategorija',
    organization: 'Organizacija / Fakultet / Kompanija *',
    organizationPlaceholder: 'npr. Univerzitet u Beogradu, Studio Artek',
    role: 'Pozicija / Program *',
    rolePlaceholder: 'npr. Master računarstva, Dizajn praksa',
    deadline: 'Rok',
    url: 'Link za prijavu',
    notes: 'Beleške',
    notesPlaceholder: 'Kontakti, teme eseja, ključne prednosti...',
    prefillChecklist: (c) => `Popuni početnu listu zadataka za ${c}`,
    prefillHint: 'Svaki zadatak možeš naknadno da izmeniš ili obrišeš na kartici.',
    attachFromLibrary: 'Priloži iz biblioteke dokumenata',
    cancel: 'Otkaži',
    saveChanges: 'Sačuvaj izmene',
    addApplication: 'Dodaj prijavu',
    requiredError: 'Unesi i organizaciju i poziciju ili program.',
  },
  library: {
    kicker: 'Ponovo upotrebljivo',
    title: 'Biblioteka',
    titleAccent: 'dokumenata',
    subtitle:
      'Sačuvaj CV, propratna pisma, transkripte i portfolio privatno u svom pregledaču.',
    savedCount: (n) =>
      `${n} ${
        n === 1 ? 'sačuvan fajl' : n < 5 && n > 0 ? 'sačuvana fajla' : 'sačuvanih fajlova'
      }`,
    dropActive: 'Pusti da sačuvaš fajlove',
    dropIdle: 'Prevuci fajlove ovde da ih sačuvaš',
    dropHint: 'PDF, Word dokumenti, slike i tekstualni fajlovi ostaju sačuvani u pregledaču.',
    labelAs: 'Označi kao',
    chooseFiles: 'Izaberi fajlove',
    saving: 'Čuvanje...',
    searchPlaceholder: 'Pretraži imena fajlova...',
    loading: 'Učitavanje biblioteke dokumenata...',
    emptyTitle: 'Tvoja biblioteka je spremna',
    emptyDesc:
      'Otpremi CV, propratno pismo ili transkript jednom, pa ih lako priloži uz bilo koju prijavu.',
    noMatch: 'Nijedan dokument ne odgovara izabranom filteru.',
    showAll: 'Prikaži sve dokumente',
    added: 'Dodato',
    linkedTo: (n) =>
      `Priloženo uz ${n} ${n === 1 ? 'prijavu' : n < 5 ? 'prijave' : 'prijava'}`,
    preview: 'Pregled',
    download: 'Preuzmi',
  },
  progress: {
    kicker: 'Mirni koraci',
    title: 'Napredak &',
    titleAccent: 'Završeno',
    subtitle:
      'Ujednačen ritam bez žurbe. Proslavi svaku pažljivo poslatu prijavu.',
    streakLabel: 'Niz slanja',
    dayWord: (n) => (n === 1 ? 'dan' : 'dana'),
    activeWeeks: (n) =>
      `${n} ${
        n === 1 ? 'nedelja' : n < 5 ? 'nedelje' : 'nedelja'
      } zaredom`,
    everyStepCounts: 'Svaki miran korak se računa',
    totalSubmitted: 'Ukupno poslato',
    sentThisMonth: (n) => `${n} poslato ovog meseca`,
    activeDrafts: 'Aktivni nacrti',
    currentlyPreparing: 'Trenutno u pripremi',
    repliesLogged: 'Odgovori',
    repliesHint: 'Intervjui, ponude i novosti',
    today: 'Danas',
    selectedDate: 'Izabrani datum',
    noSentOnDate:
      'Nema poslatih prijava na ovaj datum. Priprema i odmor se takođe računaju.',
    doneTitle: 'Fascikla',
    doneTitleAccent: 'Završeno',
    doneSubtitle:
      'Sve prijave koje si zvanično poslala, sa ishodima i naknadnim beleškama.',
    emptyDoneTitle: 'Još nema ničega u Završeno',
    emptyDoneDesc:
      'Klikni Poslato na aktivnoj prijavi da zabeležiš današnji datum i arhiviraš je ovde.',
    noMatchDone: 'Nijedna poslata prijava ne odgovara ovim filterima.',
    resetFilters: 'Resetuj filtere',
    sentLabel: 'Poslato',
    tasksDoneRatio: (d, t) => `${d}/${t} zadataka gotovo`,
    attached: 'Priloženo:',
    followUpNotes: 'Naknadne beleške',
    followUpPlaceholder:
      'Zapiši datume intervjua, imena regrutera, poruke zahvalnosti ili utiske...',
    moveBack: 'Vrati u Aktivne',
    remove: 'Ukloni',
  },
  settings: {
    title: 'Podešavanja',
    subtitle: 'Prilagodi svoj Ace Apply prostor.',
    appearance: 'Izgled',
    lightMode: 'Svetli',
    darkMode: 'Tamni',
    language: 'Jezik',
    exportTitle: 'Izvezi sve prijave',
    exportDesc: (total, active, done) =>
      `${total} ${
        total === 1 ? 'prijava' : total < 5 && total > 0 ? 'prijave' : 'prijava'
      } (${active} aktivnih · ${done} završenih) uključujući liste zadataka, beleške, rokove i ishode.`,
    exportEmpty: 'Dodaj bar jednu prijavu pre izvoza.',
    exportPdfBtn: 'Preuzmi PDF',
    exportPdfBusy: 'Pravim PDF...',
    exportPdfSuccess: 'PDF je preuzet.',
    exportDocBtn: 'Izvezi u Google Doc',
    exportDocBusy: 'Pravim Google Doc...',
    exportDocSuccess: 'Sačuvano na Google Drive.',
    openGoogleDoc: 'Otvori Google Doc',
    googleSignInHint:
      'Prijavi se putem Google naloga da sačuvaš novi uređeni Google Doc na svom Drive-u.',
    googleSignInBtn: 'Prijavi se sa Google',
    googleSignOut: 'Odjavi se',
    googleSignedInAs: 'Prijavljen/a kao',
    googleSignInError:
      'Prijava je otkazana ili blokirana. Dozvoli iskačuće prozore i pokušaj ponovo.',
    googleSessionExpired:
      'Google sesija je istekla. Prijavi se ponovo za izvoz.',
    exportError: 'Izvoz trenutno nije uspeo. Pokušaj ponovo.',
    syncTitle: 'Sinhronizacija između uređaja',
    syncDesc:
      'Prijavi se putem Google naloga da tvoje prijave, fascikle, liste zadataka i podešavanja ostanu usklađeni na telefonu, tabletu i računaru.',
    syncLocalFilesNote:
      'Otpremljeni fajlovi u biblioteci ostaju privatno sačuvani na svakom uređaju.',
    syncStatusSyncing: 'Sinhronizacija...',
    syncStatusSynced: 'Sinhronizovano između uređaja',
    syncStatusError: 'Sinhronizacija pauzirana — proveri konekciju.',
    syncConnectDriveHint:
      'Ponovo poveži Google Drive jednom da sačuvaš novi Google Doc.',
    syncConnectDriveBtn: 'Poveži Google Drive',
    syncConnectedToast: 'Sinhronizacija u oblaku je uključena.',
    syncMergedToast:
      'Tvoje lokalne prijave su sada sinhronizovane sa Google nalogom.',
    syncSignedOutToast:
      'Odjavljen/a si. Lokalna kopija ostaje na ovom uređaju.',
    sampleData: 'Primeri',
    clearSamplesDesc:
      'Ukloni unapred unete primer prijave da započneš od nule.',
    clearSamplesBtn: 'Ukloni primere',
    done: 'Gotovo',
  },
  preview: {
    opening: 'Otvaranje dokumenta...',
    notFound: 'Ovaj fajl nije pronađen u biblioteci pregledača.',
    loadError: 'Pregled fajla trenutno nije moguć.',
    unavailableTitle: 'Pregled nije dostupan za ovaj tip fajla',
    unavailableDesc:
      'Fajl je bezbedno sačuvan u ovom pregledaču. Preuzmi ga da ga otvoriš u drugoj aplikaciji.',
    downloadFile: 'Preuzmi fajl',
  },
  footer: {
    privacy: 'Čuva se privatno na ovom uređaju. Nalog nije potreban.',
  },
  toasts: {
    saved: 'Izmene su sačuvane.',
    added: (org) => `${org} je dodato u aktivne prijave.`,
    sent: (org) => `Poslato za ${org} — premešteno u Završeno.`,
    viewInDone: 'Vidi u Završeno',
    movedBack: (org) => `${org} je vraćeno u Aktivne.`,
    openActive: 'Otvori Aktivne',
    removed: 'Prijava je uklonjena.',
    samplesCleared: 'Primeri su uklonjeni.',
    fileSaved: (name) => `„${name}“ je sačuvano u biblioteku.`,
    filesSaved: (n) => `${n} fajlova je sačuvano u biblioteku.`,
    docUpdated: 'Dokument je ažuriran.',
    docDeleted: 'Dokument je obrisan.',
  },
  confirm: {
    cancel: 'Otkaži',
    removeAppTitle: 'Ukloniti prijavu?',
    removeAppDesc: (org, role) =>
      `Ukloniti „${org} — ${role}“ i njenu listu zadataka iz Ace Apply? Tvoji fajlovi u biblioteci ostaju netaknuti.`,
    remove: 'Ukloni',
    clearTitle: 'Ukloniti primer prijave?',
    clearDesc: (n) =>
      `Ukloniti ${n} ${
        n === 1 ? 'primer prijavu' : n < 5 ? 'primer prijave' : 'primer prijava'
      }? Sve što si sama dodala ostaje.`,
    clearBtn: 'Ukloni primere',
    deleteDocTitle: 'Obrisati dokument?',
    deleteDocDesc: (name, linked) =>
      linked > 0
        ? `„${name}“ je priložen uz ${linked} ${
            linked === 1 ? 'prijavu' : linked < 5 ? 'prijave' : 'prijava'
          }. Brisanjem se uklanja iz biblioteke i odvaja od prijava.`
        : `Trajno obrisati „${name}“ iz biblioteke pregledača?`,
    deleteBtn: 'Obriši',
  },
  folders: {
    folderLabel: 'Fascikla',
    newTitle: 'Nova fascikla',
    editTitle: 'Izmeni fasciklu',
    subtitle: 'Organizuj prijave u fascikle sa imenom i bojom po svom izboru.',
    nameLabel: 'Naziv fascikle',
    namePlaceholder: 'npr. Letnje prakse, Honorno, Master studije',
    nameRequired: 'Molim te, unesi naziv fascikle.',
    colorLabel: 'Boja',
    previewLabel: 'Pregled',
    previewFallback: 'Nova fascikla',
    createBtn: 'Napravi fasciklu',
    saveBtn: 'Sačuvaj fasciklu',
    deleteBtn: 'Obriši fasciklu',
    deleteTitle: 'Obrisati fasciklu?',
    deleteDesc: (name, count) =>
      count > 0
        ? `Obrisati „${name}“? ${count} ${
            count === 1 ? 'prijava' : count < 5 ? 'prijave' : 'prijava'
          } unutar nje će biti sačuvano bez fascikle.`
        : `Obrisati praznu fasciklu „${name}“?`,
    deleteLinkedHint: (count) =>
      `${count} ${
        count === 1 ? 'prijava će ostati' : count < 5 ? 'prijave će ostati' : 'prijava će ostati'
      } bezbedno sačuvano.`,
    addFolderBtn: 'Nova fascikla',
    editFolderAria: (name) => `Izmeni fasciklu ${name}`,
    uncategorized: 'Bez fascikle',
    allFolders: 'Sve fascikle',
    createdToast: (name) => `Napravljena fascikla „${name}“.`,
    updatedToast: (name) => `Ažurirana fascikla „${name}“.`,
    deletedToast: (name) => `Obrisana fascikla „${name}“.`,
  },
};

export const TRANSLATIONS: Record<LanguageCode, Translations> = {
  en,
  es,
  fr,
  de,
  sk,
  sr,
  ja,
};

export function getLocaleForLanguage(code: LanguageCode): string {
  return LANGUAGE_OPTIONS.find((l) => l.code === code)?.locale ?? 'en-US';
}
