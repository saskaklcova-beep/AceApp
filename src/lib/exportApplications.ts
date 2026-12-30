import {jsPDF} from 'jspdf';
import type {Translations} from '../i18n';
import type {Application, Folder, LibraryDocumentMeta} from '../types';
import {FOLDER_VISUALS} from './categoryTheme';
import {parseLocalDateKey, toLocalDateKey} from './dateUtils';

export interface ExportPayload {
  applications: Application[];
  folders: Folder[];
  documents: LibraryDocumentMeta[];
  locale: string;
  t: Translations;
}

export interface GoogleDocExportResult {
  id: string;
  name: string;
  webViewLink: string;
}

export class GoogleAuthExpiredError extends Error {
  constructor(message = 'Google session expired. Please sign in again.') {
    super(message);
    this.name = 'GoogleAuthExpiredError';
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeHttpUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return '';
  } catch {
    return '';
  }
}

function formatDate(dateKey: string | undefined, locale: string): string {
  if (!dateKey) return '';
  const d = parseLocalDateKey(dateKey);
  if (Number.isNaN(d.getTime())) return dateKey;
  return d.toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function sortActive(apps: Application[]): Application[] {
  return [...apps].sort((a, b) => {
    if (a.deadline && b.deadline) return a.deadline.localeCompare(b.deadline);
    if (a.deadline) return -1;
    if (b.deadline) return 1;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

function sortSubmitted(apps: Application[]): Application[] {
  return [...apps].sort((a, b) =>
    (b.submittedAt || '').localeCompare(a.submittedAt || '')
  );
}

function getFolderColorHex(folder: Folder | null): string {
  return folder ? FOLDER_VISUALS[folder.color].swatchHex : '#694B54';
}

function getExportFileTitle(): string {
  return `Ace Apply - Applications (${toLocalDateKey(new Date())})`;
}

export function buildExportSummaryHtml(payload: ExportPayload): string {
  const {applications, folders, documents, locale, t} = payload;
  const folderMap = new Map(folders.map((f) => [f.id, f]));
  const docMap = new Map(documents.map((d) => [d.id, d]));

  const activeApps = sortActive(
    applications.filter((a) => a.lifecycle === 'active')
  );
  const submittedApps = sortSubmitted(
    applications.filter((a) => a.lifecycle === 'submitted')
  );
  const exportedOn = new Date().toLocaleDateString(locale, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const renderAppBlock = (app: Application, isSubmitted: boolean): string => {
    const folder = app.folderId ? folderMap.get(app.folderId) ?? null : null;
    const folderName = folder ? folder.name : t.folders.uncategorized;
    const accentHex = getFolderColorHex(folder);
    const totalTasks = app.checklist.length;
    const doneTasks = app.checklist.filter((c) => c.completed).length;
    const safeUrl = app.url ? safeHttpUrl(app.url) : '';
    const attachedNames = app.attachedDocIds
      .map((id) => docMap.get(id)?.name)
      .filter((name): name is string => Boolean(name));

    const metaParts: string[] = [escapeHtml(folderName)];
    if (isSubmitted) {
      if (app.submittedAt) {
        metaParts.push(
          `${escapeHtml(t.progress.sentLabel)} ${escapeHtml(
            formatDate(app.submittedAt, locale)
          )}`
        );
      }
      metaParts.push(
        escapeHtml(t.outcomes[app.outcome ?? 'Submitted / Awaiting Reply'])
      );
    } else {
      if (app.deadline) {
        metaParts.push(
          `${escapeHtml(t.modal.deadline)}: ${escapeHtml(
            formatDate(app.deadline, locale)
          )}`
        );
      }
      metaParts.push(
        escapeHtml(
          app.workStatus === 'In Progress'
            ? t.card.inProgress
            : t.card.notStarted
        )
      );
    }

    const checklistHtml =
      totalTasks > 0
        ? `<p style="margin:8px 0 4px;font-size:10pt;font-weight:bold;color:#4B1121;">${escapeHtml(
            t.card.checklist
          )} (${doneTasks}/${totalTasks})</p>
          <ul style="margin:0 0 6px 18px;padding:0;font-size:10pt;color:#2D1A20;">
            ${app.checklist
              .map(
                (item) =>
                  `<li style="margin:2px 0;list-style:none;">${
                    item.completed ? '☑' : '☐'
                  } ${
                    item.completed
                      ? `<span style="color:#694B54;text-decoration:line-through;">${escapeHtml(
                          item.text
                        )}</span>`
                      : escapeHtml(item.text)
                  }</li>`
              )
              .join('')}
          </ul>`
        : '';

    const notesHtml = app.notes
      ? `<p style="margin:6px 0 4px;font-size:10pt;color:#3D262D;"><b>${escapeHtml(
          t.modal.notes
        )}:</b> ${escapeHtml(app.notes).replace(/\n/g, '<br/>')}</p>`
      : '';

    const followUpHtml =
      isSubmitted && app.followUpNotes
        ? `<p style="margin:6px 0 4px;font-size:10pt;color:#3D262D;"><b>${escapeHtml(
            t.progress.followUpNotes
          )}:</b> ${escapeHtml(app.followUpNotes).replace(/\n/g, '<br/>')}</p>`
        : '';

    const docsHtml =
      attachedNames.length > 0
        ? `<p style="margin:6px 0 2px;font-size:9.5pt;color:#694B54;"><b>${escapeHtml(
            t.card.documents
          )}:</b> ${attachedNames.map(escapeHtml).join(', ')}</p>`
        : '';

    const linkHtml = safeUrl
      ? `<p style="margin:2px 0 6px;font-size:9.5pt;"><a href="${escapeHtml(
          safeUrl
        )}" style="color:#7A1833;text-decoration:underline;">${escapeHtml(
          safeUrl
        )}</a></p>`
      : '';

    return `
      <div style="border-left:4px solid ${accentHex};background:#FCF8F9;padding:12px 16px;margin:12px 0;">
        <p style="margin:0;font-size:9pt;color:${accentHex};font-weight:bold;">${metaParts.join(
      ' · '
    )}</p>
        <h3 style="margin:3px 0 2px;font-size:14pt;color:#241016;font-family:Georgia,serif;">${escapeHtml(
          app.organization
        )}</h3>
        <p style="margin:0 0 4px;font-size:11pt;color:#5C414A;">${escapeHtml(
          app.role
        )}</p>
        ${linkHtml}
        ${notesHtml}
        ${checklistHtml}
        ${followUpHtml}
        ${docsHtml}
      </div>
    `;
  };

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(getExportFileTitle())}</title>
</head>
<body style="font-family:Arial,sans-serif;color:#241016;line-height:1.45;">
  <div style="background:#4B1121;color:#FFF6F7;padding:20px 24px;margin-bottom:18px;">
    <h1 style="margin:0;font-family:Georgia,serif;font-size:24pt;font-weight:normal;">Ace Apply</h1>
    <p style="margin:4px 0 0;font-size:10.5pt;color:#F0D4DB;">${escapeHtml(
      t.active.subtitle
    )} · ${escapeHtml(exportedOn)}</p>
  </div>

  <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
    <tr>
      <td style="border:1px solid #ECDCE1;background:#FFFFFF;padding:10px 14px;width:33%;">
        <p style="margin:0;font-size:8.5pt;color:#694B54;"><b>TOTAL</b></p>
        <p style="margin:2px 0 0;font-size:18pt;font-family:Georgia,serif;color:#4B1121;"><b>${
          applications.length
        }</b></p>
      </td>
      <td style="border:1px solid #ECDCE1;background:#FFFFFF;padding:10px 14px;width:33%;">
        <p style="margin:0;font-size:8.5pt;color:#694B54;"><b>${escapeHtml(
          t.nav.active.toUpperCase()
        )}</b></p>
        <p style="margin:2px 0 0;font-size:18pt;font-family:Georgia,serif;color:#8C5206;"><b>${
          activeApps.length
        }</b></p>
      </td>
      <td style="border:1px solid #ECDCE1;background:#FFFFFF;padding:10px 14px;width:34%;">
        <p style="margin:0;font-size:8.5pt;color:#694B54;"><b>${escapeHtml(
          t.progress.doneTitle.toUpperCase()
        )}</b></p>
        <p style="margin:2px 0 0;font-size:18pt;font-family:Georgia,serif;color:#165443;"><b>${
          submittedApps.length
        }</b></p>
      </td>
    </tr>
  </table>

  <h2 style="font-family:Georgia,serif;font-size:16pt;color:#4B1121;border-bottom:2px solid #ECDCE1;padding-bottom:4px;margin:20px 0 10px;">
    ${escapeHtml(t.nav.active)} (${activeApps.length})
  </h2>
  ${
    activeApps.length > 0
      ? activeApps.map((app) => renderAppBlock(app, false)).join('')
      : `<p style="color:#694B54;font-style:italic;">—</p>`
  }

  <h2 style="font-family:Georgia,serif;font-size:16pt;color:#165443;border-bottom:2px solid #ECDCE1;padding-bottom:4px;margin:24px 0 10px;">
    ${escapeHtml(t.nav.progress)} (${submittedApps.length})
  </h2>
  ${
    submittedApps.length > 0
      ? submittedApps.map((app) => renderAppBlock(app, true)).join('')
      : `<p style="color:#694B54;font-style:italic;">—</p>`
  }

  <p style="margin-top:24px;font-size:8.5pt;color:#8F747D;text-align:center;">
    ${escapeHtml(t.footer.privacy)}
  </p>
</body>
</html>`;
}

export async function exportApplicationsToGoogleDoc(
  payload: ExportPayload,
  accessToken: string
): Promise<GoogleDocExportResult> {
  const title = getExportFileTitle();
  const html = buildExportSummaryHtml(payload);

  const boundary = `ace_apply_${Date.now().toString(36)}`;
  const metadata = {
    name: title,
    mimeType: 'application/vnd.google-apps.document',
  };

  const multipartBody = [
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    JSON.stringify(metadata),
    `--${boundary}`,
    'Content-Type: text/html; charset=UTF-8',
    '',
    html,
    `--${boundary}--`,
  ].join('\r\n');

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: multipartBody,
    }
  );

  if (res.status === 401) {
    throw new GoogleAuthExpiredError();
  }

  if (!res.ok) {
    let message = `Google Drive request failed (${res.status}).`;
    try {
      const errJson = (await res.json()) as {error?: {message?: string}};
      if (errJson?.error?.message) {
        message = errJson.error.message;
      }
    } catch {
      // keep default message
    }
    throw new Error(message);
  }

  const data = (await res.json()) as {
    id: string;
    name?: string;
    webViewLink?: string;
  };

  return {
    id: data.id,
    name: data.name || title,
    webViewLink:
      data.webViewLink || `https://docs.google.com/document/d/${data.id}/edit`,
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function isLatin1Safe(payload: ExportPayload): boolean {
  const chunks: string[] = [
    payload.t.active.subtitle,
    payload.t.nav.active,
    payload.t.nav.progress,
    payload.t.card.checklist,
    payload.t.card.documents,
    payload.t.card.inProgress,
    payload.t.card.notStarted,
    payload.t.modal.deadline,
    payload.t.modal.notes,
    payload.t.progress.sentLabel,
    payload.t.progress.followUpNotes,
    payload.t.folders.uncategorized,
    payload.t.footer.privacy,
    ...payload.folders.map((f) => f.name),
    ...payload.documents.map((d) => d.name),
    ...payload.applications.flatMap((a) => [
      a.organization,
      a.role,
      a.notes,
      a.followUpNotes ?? '',
      ...a.checklist.map((c) => c.text),
      payload.t.outcomes[a.outcome ?? 'Submitted / Awaiting Reply'],
    ]),
  ];
  const combined = chunks.join('');
  // Standard PDF WinAnsi fonts only support code points <= 0xFF cleanly
  for (let i = 0; i < combined.length; i += 1) {
    if (combined.charCodeAt(i) > 0xff) {
      return false;
    }
  }
  return true;
}

function exportVectorPdf(payload: ExportPayload, filename: string): void {
  const {applications, folders, documents, locale, t} = payload;
  const folderMap = new Map(folders.map((f) => [f.id, f]));
  const docMap = new Map(documents.map((d) => [d.id, d]));

  const activeApps = sortActive(
    applications.filter((a) => a.lifecycle === 'active')
  );
  const submittedApps = sortSubmitted(
    applications.filter((a) => a.lifecycle === 'submitted')
  );

  const doc = new jsPDF({unit: 'pt', format: 'a4'});
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 42;
  const contentW = pageW - margin * 2;
  const bottomLimit = pageH - 48;
  let y = 0;

  // Bordeaux header banner on page 1
  doc.setFillColor(75, 17, 33);
  doc.rect(0, 0, pageW, 92, 'F');
  doc.setTextColor(255, 246, 247);
  doc.setFont('times', 'bolditalic');
  doc.setFontSize(26);
  doc.text('Ace Apply', margin, 44);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(240, 212, 219);
  const exportedDate = new Date().toLocaleDateString(locale, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  doc.text(`${t.active.subtitle}  |  ${exportedDate}`, margin, 66);

  y = 112;

  // Summary strip
  const boxGap = 10;
  const boxW = (contentW - boxGap * 2) / 3;
  const stats: Array<{label: string; value: number; color: [number, number, number]}> = [
    {label: 'TOTAL', value: applications.length, color: [75, 17, 33]},
    {label: t.nav.active.toUpperCase(), value: activeApps.length, color: [140, 82, 6]},
    {label: t.progress.doneTitle.toUpperCase(), value: submittedApps.length, color: [22, 84, 67]},
  ];
  stats.forEach((st, idx) => {
    const bx = margin + idx * (boxW + boxGap);
    doc.setFillColor(252, 248, 249);
    doc.setDrawColor(236, 220, 225);
    doc.roundedRect(bx, y, boxW, 50, 6, 6, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(105, 75, 84);
    doc.text(st.label, bx + 12, y + 17);
    doc.setFont('times', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(...st.color);
    doc.text(String(st.value), bx + 12, y + 39);
  });
  y += 74;

  const ensureSpace = (needed: number) => {
    if (y + needed > bottomLimit) {
      doc.addPage();
      y = margin;
    }
  };

  const drawSectionHeading = (title: string, color: [number, number, number]) => {
    ensureSpace(44);
    doc.setFont('times', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(...color);
    doc.text(title, margin, y);
    y += 6;
    doc.setDrawColor(236, 220, 225);
    doc.setLineWidth(1.2);
    doc.line(margin, y, margin + contentW, y);
    y += 14;
  };

  const drawAppCard = (app: Application, isSubmitted: boolean) => {
    const folder = app.folderId ? folderMap.get(app.folderId) ?? null : null;
    const folderName = folder ? folder.name : t.folders.uncategorized;
    const [ar, ag, ab] = hexToRgb(getFolderColorHex(folder));
    const innerX = margin + 16;
    const innerW = contentW - 28;
    const safeUrl = app.url ? safeHttpUrl(app.url) : '';
    const attachedNames = app.attachedDocIds
      .map((id) => docMap.get(id)?.name)
      .filter((n): n is string => Boolean(n));

    const metaParts: string[] = [folderName];
    if (isSubmitted) {
      if (app.submittedAt) {
        metaParts.push(
          `${t.progress.sentLabel} ${formatDate(app.submittedAt, locale)}`
        );
      }
      metaParts.push(t.outcomes[app.outcome ?? 'Submitted / Awaiting Reply']);
    } else {
      if (app.deadline) {
        metaParts.push(`${t.modal.deadline}: ${formatDate(app.deadline, locale)}`);
      }
      metaParts.push(
        app.workStatus === 'In Progress' ? t.card.inProgress : t.card.notStarted
      );
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    const metaLines = doc.splitTextToSize(metaParts.join('  |  '), innerW) as string[];
    doc.setFont('times', 'bold');
    doc.setFontSize(13.5);
    const orgLines = doc.splitTextToSize(app.organization, innerW) as string[];
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    const roleLines = doc.splitTextToSize(app.role, innerW) as string[];
    const urlLines = safeUrl
      ? (doc.splitTextToSize(safeUrl, innerW) as string[])
      : [];
    const notesLines = app.notes
      ? (doc.splitTextToSize(`${t.modal.notes}: ${app.notes}`, innerW) as string[])
      : [];
    const followLines =
      isSubmitted && app.followUpNotes
        ? (doc.splitTextToSize(
            `${t.progress.followUpNotes}: ${app.followUpNotes}`,
            innerW
          ) as string[])
        : [];
    const docLines =
      attachedNames.length > 0
        ? (doc.splitTextToSize(
            `${t.card.documents}: ${attachedNames.join(', ')}`,
            innerW
          ) as string[])
        : [];

    const taskLineLists = app.checklist.map((item) => ({
      completed: item.completed,
      lines: doc.splitTextToSize(item.text, innerW - 14) as string[],
    }));

    const estHeight =
      14 +
      metaLines.length * 11 +
      orgLines.length * 16 +
      roleLines.length * 12 +
      (urlLines.length > 0 ? urlLines.length * 11 + 4 : 0) +
      (notesLines.length > 0 ? notesLines.length * 12 + 6 : 0) +
      (taskLineLists.length > 0
        ? 16 + taskLineLists.reduce((acc, tl) => acc + tl.lines.length * 11.5 + 2, 0)
        : 0) +
      (followLines.length > 0 ? followLines.length * 12 + 6 : 0) +
      (docLines.length > 0 ? docLines.length * 11 + 6 : 0) +
      10;

    if (estHeight < bottomLimit - margin) {
      ensureSpace(estHeight);
    } else {
      ensureSpace(64);
    }

    const startY = y;
    const cardH = Math.min(estHeight, bottomLimit - startY);
    doc.setFillColor(252, 248, 249);
    doc.setDrawColor(236, 220, 225);
    doc.setLineWidth(0.75);
    doc.roundedRect(margin, startY, contentW, cardH, 5, 5, 'FD');

    doc.setFillColor(ar, ag, ab);
    doc.rect(margin, startY, 4.5, cardH, 'F');

    let cy = startY + 14;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(ar, ag, ab);
    doc.text(metaLines, innerX, cy);
    cy += metaLines.length * 11 + 2;

    doc.setFont('times', 'bold');
    doc.setFontSize(13.5);
    doc.setTextColor(36, 16, 22);
    doc.text(orgLines, innerX, cy);
    cy += orgLines.length * 15;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(92, 65, 74);
    doc.text(roleLines, innerX, cy);
    cy += roleLines.length * 12;

    if (urlLines.length > 0 && safeUrl) {
      doc.setFontSize(8.5);
      doc.setTextColor(122, 24, 51);
      doc.text(urlLines, innerX, cy);
      doc.link(innerX, cy - 8, Math.min(innerW, doc.getTextWidth(urlLines[0])), urlLines.length * 11, {
        url: safeUrl,
      });
      cy += urlLines.length * 11 + 4;
    }

    if (notesLines.length > 0) {
      cy += 2;
      doc.setFontSize(9);
      doc.setTextColor(61, 38, 45);
      doc.text(notesLines, innerX, cy);
      cy += notesLines.length * 12 + 4;
    }

    if (taskLineLists.length > 0) {
      const doneCount = app.checklist.filter((c) => c.completed).length;
      cy += 2;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(75, 17, 33);
      doc.text(
        `${t.card.checklist} (${doneCount}/${app.checklist.length})`,
        innerX,
        cy
      );
      cy += 11;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      for (const task of taskLineLists) {
        if (cy + 14 > bottomLimit) break;
        doc.setDrawColor(task.completed ? 31 : 178, task.completed ? 110 : 155, task.completed ? 89 : 163);
        if (task.completed) {
          doc.setFillColor(31, 110, 89);
          doc.roundedRect(innerX, cy - 7, 7.5, 7.5, 1.5, 1.5, 'FD');
          doc.setDrawColor(255, 255, 255);
          doc.setLineWidth(1.1);
          doc.line(innerX + 1.5, cy - 3.3, innerX + 3.2, cy - 1.6);
          doc.line(innerX + 3.2, cy - 1.6, innerX + 6.1, cy - 5.1);
          doc.setLineWidth(0.75);
          doc.setTextColor(125, 102, 110);
        } else {
          doc.setFillColor(255, 255, 255);
          doc.roundedRect(innerX, cy - 7, 7.5, 7.5, 1.5, 1.5, 'FD');
          doc.setTextColor(36, 16, 22);
        }
        doc.text(task.lines, innerX + 12, cy);
        cy += task.lines.length * 11.5 + 2;
      }
    }

    if (followLines.length > 0 && cy + 12 <= bottomLimit) {
      cy += 3;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(61, 38, 45);
      doc.text(followLines, innerX, cy);
      cy += followLines.length * 12 + 3;
    }

    if (docLines.length > 0 && cy + 10 <= bottomLimit) {
      cy += 2;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(105, 75, 84);
      doc.text(docLines, innerX, cy);
    }

    y = startY + cardH + 12;
  };

  drawSectionHeading(
    `${t.nav.active} (${activeApps.length})`,
    [75, 17, 33]
  );
  if (activeApps.length === 0) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(10);
    doc.setTextColor(105, 75, 84);
    doc.text('-', margin, y);
    y += 24;
  } else {
    activeApps.forEach((app) => drawAppCard(app, false));
  }

  y += 6;
  drawSectionHeading(
    `${t.nav.progress} (${submittedApps.length})`,
    [22, 84, 67]
  );
  if (submittedApps.length === 0) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(10);
    doc.setTextColor(105, 75, 84);
    doc.text('-', margin, y);
    y += 24;
  } else {
    submittedApps.forEach((app) => drawAppCard(app, true));
  }

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(143, 116, 125);
    doc.text(t.footer.privacy, margin, pageH - 22);
    doc.text(`${p} / ${totalPages}`, pageW - margin, pageH - 22, {
      align: 'right',
    });
  }

  doc.save(filename);
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];
  for (const para of paragraphs) {
    if (!para) {
      lines.push('');
      continue;
    }
    let line = '';
    // Character-aware fallback also handles Japanese/CJK without spaces
    const tokens = /\s/.test(para) ? para.split(/(\s+)/) : Array.from(para);
    for (const token of tokens) {
      const candidate = line + token;
      if (ctx.measureText(candidate).width <= maxWidth || !line) {
        line = candidate;
      } else {
        lines.push(line.trimEnd());
        line = token.trimStart();
      }
    }
    if (line) lines.push(line.trimEnd());
  }
  return lines;
}

async function exportUnicodeCanvasPdf(
  payload: ExportPayload,
  filename: string
): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const {applications, folders, documents, locale, t} = payload;
  const folderMap = new Map(folders.map((f) => [f.id, f]));
  const docMap = new Map(documents.map((d) => [d.id, d]));

  const activeApps = sortActive(
    applications.filter((a) => a.lifecycle === 'active')
  );
  const submittedApps = sortSubmitted(
    applications.filter((a) => a.lifecycle === 'submitted')
  );

  // A4 logical dimensions at 96dpi rendered at 2x for crisp output
  const W = 794;
  const H = 1123;
  const SCALE = 2;
  const MARGIN = 56;
  const CONTENT_W = W - MARGIN * 2;
  const BOTTOM = H - 64;

  const pages: HTMLCanvasElement[] = [];
  let canvas = document.createElement('canvas');
  let ctx = canvas.getContext('2d')!;
  let y = 0;

  const newPage = (first: boolean) => {
    canvas = document.createElement('canvas');
    canvas.width = W * SCALE;
    canvas.height = H * SCALE;
    ctx = canvas.getContext('2d')!;
    ctx.scale(SCALE, SCALE);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);
    pages.push(canvas);

    if (first) {
      ctx.fillStyle = '#4B1121';
      ctx.fillRect(0, 0, W, 120);
      ctx.fillStyle = '#FFF6F7';
      ctx.font = 'italic 600 36px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('Ace Apply', MARGIN, 58);

      const exportedDate = new Date().toLocaleDateString(locale, {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
      ctx.fillStyle = '#F0D4DB';
      ctx.font = '400 13px "DM Sans", sans-serif';
      ctx.fillText(`${t.active.subtitle} · ${exportedDate}`, MARGIN, 86);
      y = 148;
    } else {
      y = MARGIN;
    }
  };

  newPage(true);

  const ensureSpace = (needed: number) => {
    if (y + needed > BOTTOM) {
      newPage(false);
    }
  };

  // Summary strip
  const gap = 14;
  const boxW = (CONTENT_W - gap * 2) / 3;
  const stats = [
    {label: 'TOTAL', value: applications.length, color: '#4B1121'},
    {label: t.nav.active.toUpperCase(), value: activeApps.length, color: '#8C5206'},
    {label: t.progress.doneTitle.toUpperCase(), value: submittedApps.length, color: '#165443'},
  ];
  stats.forEach((st, idx) => {
    const bx = MARGIN + idx * (boxW + gap);
    ctx.fillStyle = '#FCF8F9';
    ctx.strokeStyle = '#ECDCE1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bx, y, boxW, 66, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#694B54';
    ctx.font = '600 10px "DM Sans", sans-serif';
    ctx.fillText(st.label, bx + 16, y + 22);

    ctx.fillStyle = st.color;
    ctx.font = '600 28px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(String(st.value), bx + 16, y + 52);
  });
  y += 96;

  const drawSection = (title: string, color: string) => {
    ensureSpace(56);
    ctx.fillStyle = color;
    ctx.font = '600 22px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(title, MARGIN, y);
    y += 10;
    ctx.fillStyle = '#ECDCE1';
    ctx.fillRect(MARGIN, y, CONTENT_W, 2);
    y += 18;
  };

  const drawApp = (app: Application, isSubmitted: boolean) => {
    const folder = app.folderId ? folderMap.get(app.folderId) ?? null : null;
    const folderName = folder ? folder.name : t.folders.uncategorized;
    const accent = getFolderColorHex(folder);
    const innerX = MARGIN + 20;
    const innerW = CONTENT_W - 36;
    const safeUrl = app.url ? safeHttpUrl(app.url) : '';
    const attachedNames = app.attachedDocIds
      .map((id) => docMap.get(id)?.name)
      .filter((n): n is string => Boolean(n));

    const metaParts = [folderName];
    if (isSubmitted) {
      if (app.submittedAt) {
        metaParts.push(`${t.progress.sentLabel} ${formatDate(app.submittedAt, locale)}`);
      }
      metaParts.push(t.outcomes[app.outcome ?? 'Submitted / Awaiting Reply']);
    } else {
      if (app.deadline) {
        metaParts.push(`${t.modal.deadline}: ${formatDate(app.deadline, locale)}`);
      }
      metaParts.push(app.workStatus === 'In Progress' ? t.card.inProgress : t.card.notStarted);
    }

    ctx.font = '600 10.5px "DM Sans", sans-serif';
    const metaLines = wrapCanvasText(ctx, metaParts.join(' · '), innerW);
    ctx.font = '600 20px "Cormorant Garamond", Georgia, serif';
    const orgLines = wrapCanvasText(ctx, app.organization, innerW);
    ctx.font = '400 12.5px "DM Sans", sans-serif';
    const roleLines = wrapCanvasText(ctx, app.role, innerW);
    const urlLines = safeUrl ? wrapCanvasText(ctx, safeUrl, innerW) : [];
    const noteLines = app.notes
      ? wrapCanvasText(ctx, `${t.modal.notes}: ${app.notes}`, innerW)
      : [];
    const followLines =
      isSubmitted && app.followUpNotes
        ? wrapCanvasText(ctx, `${t.progress.followUpNotes}: ${app.followUpNotes}`, innerW)
        : [];
    const docLines =
      attachedNames.length > 0
        ? wrapCanvasText(ctx, `${t.card.documents}: ${attachedNames.join(', ')}`, innerW)
        : [];
    const taskRows = app.checklist.map((c) => ({
      completed: c.completed,
      lines: wrapCanvasText(ctx, `${c.completed ? '☑' : '☐'} ${c.text}`, innerW),
    }));

    const cardH =
      20 +
      metaLines.length * 14 +
      orgLines.length * 24 +
      roleLines.length * 17 +
      (urlLines.length ? urlLines.length * 15 + 4 : 0) +
      (noteLines.length ? noteLines.length * 16 + 8 : 0) +
      (taskRows.length
        ? 22 + taskRows.reduce((s, r) => s + r.lines.length * 16 + 2, 0)
        : 0) +
      (followLines.length ? followLines.length * 16 + 8 : 0) +
      (docLines.length ? docLines.length * 15 + 8 : 0) +
      14;

    if (cardH < BOTTOM - MARGIN) {
      ensureSpace(cardH);
    } else {
      ensureSpace(80);
    }

    const sy = y;
    const drawH = Math.min(cardH, BOTTOM - sy);
    ctx.fillStyle = '#FCF8F9';
    ctx.strokeStyle = '#ECDCE1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(MARGIN, sy, CONTENT_W, drawH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.fillRect(MARGIN, sy, 6, drawH);

    let cy = sy + 20;
    ctx.fillStyle = accent;
    ctx.font = '600 10.5px "DM Sans", sans-serif';
    metaLines.forEach((l) => {
      ctx.fillText(l, innerX, cy);
      cy += 14;
    });

    cy += 4;
    ctx.fillStyle = '#241016';
    ctx.font = '600 20px "Cormorant Garamond", Georgia, serif';
    orgLines.forEach((l) => {
      ctx.fillText(l, innerX, cy);
      cy += 24;
    });

    ctx.fillStyle = '#5C414A';
    ctx.font = '400 12.5px "DM Sans", sans-serif';
    roleLines.forEach((l) => {
      ctx.fillText(l, innerX, cy);
      cy += 17;
    });

    if (urlLines.length) {
      ctx.fillStyle = '#7A1833';
      ctx.font = '400 11px "DM Sans", sans-serif';
      urlLines.forEach((l) => {
        ctx.fillText(l, innerX, cy);
        cy += 15;
      });
      cy += 4;
    }

    if (noteLines.length) {
      cy += 4;
      ctx.fillStyle = '#3D262D';
      ctx.font = '400 11.5px "DM Sans", sans-serif';
      noteLines.forEach((l) => {
        if (cy > BOTTOM - 16) return;
        ctx.fillText(l, innerX, cy);
        cy += 16;
      });
      cy += 4;
    }

    if (taskRows.length && cy < BOTTOM - 26) {
      const done = app.checklist.filter((c) => c.completed).length;
      cy += 4;
      ctx.fillStyle = '#4B1121';
      ctx.font = '600 11.5px "DM Sans", sans-serif';
      ctx.fillText(`${t.card.checklist} (${done}/${app.checklist.length})`, innerX, cy);
      cy += 17;

      ctx.font = '400 11.5px "DM Sans", sans-serif';
      taskRows.forEach((row) => {
        ctx.fillStyle = row.completed ? '#7D666E' : '#241016';
        row.lines.forEach((l) => {
          if (cy > BOTTOM - 16) return;
          ctx.fillText(l, innerX, cy);
          cy += 16;
        });
        cy += 2;
      });
    }

    if (followLines.length && cy < BOTTOM - 20) {
      cy += 4;
      ctx.fillStyle = '#3D262D';
      ctx.font = '400 11.5px "DM Sans", sans-serif';
      followLines.forEach((l) => {
        if (cy > BOTTOM - 16) return;
        ctx.fillText(l, innerX, cy);
        cy += 16;
      });
    }

    if (docLines.length && cy < BOTTOM - 16) {
      cy += 4;
      ctx.fillStyle = '#694B54';
      ctx.font = '400 11px "DM Sans", sans-serif';
      docLines.forEach((l) => {
        if (cy > BOTTOM - 16) return;
        ctx.fillText(l, innerX, cy);
        cy += 15;
      });
    }

    y = sy + drawH + 16;
  };

  drawSection(`${t.nav.active} (${activeApps.length})`, '#4B1121');
  if (activeApps.length === 0) {
    ctx.fillStyle = '#694B54';
    ctx.font = 'italic 12px "DM Sans", sans-serif';
    ctx.fillText('—', MARGIN, y);
    y += 28;
  } else {
    activeApps.forEach((a) => drawApp(a, false));
  }

  y += 10;
  drawSection(`${t.nav.progress} (${submittedApps.length})`, '#165443');
  if (submittedApps.length === 0) {
    ctx.fillStyle = '#694B54';
    ctx.font = 'italic 12px "DM Sans", sans-serif';
    ctx.fillText('—', MARGIN, y);
    y += 28;
  } else {
    submittedApps.forEach((a) => drawApp(a, true));
  }

  // Footers
  const pdf = new jsPDF({unit: 'pt', format: 'a4'});
  const pw = pdf.internal.pageSize.getWidth();
  const ph = pdf.internal.pageSize.getHeight();
  pages.forEach((pg, idx) => {
    const pCtx = pg.getContext('2d')!;
    pCtx.fillStyle = '#8F747D';
    pCtx.font = '400 10px "DM Sans", sans-serif';
    pCtx.fillText(t.footer.privacy, MARGIN, H - 28);
    const label = `${idx + 1} / ${pages.length}`;
    const tw = pCtx.measureText(label).width;
    pCtx.fillText(label, W - MARGIN - tw, H - 28);

    if (idx > 0) pdf.addPage();
    pdf.addImage(pg.toDataURL('image/png'), 'PNG', 0, 0, pw, ph, undefined, 'FAST');
  });

  pdf.save(filename);
}

export async function exportApplicationsToPdf(
  payload: ExportPayload
): Promise<string> {
  const filename = `Ace-Apply-Applications-${toLocalDateKey(new Date())}.pdf`;
  if (isLatin1Safe(payload)) {
    exportVectorPdf(payload, filename);
  } else {
    await exportUnicodeCanvasPdf(payload, filename);
  }
  return filename;
}
