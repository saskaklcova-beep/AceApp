import {createElement, Fragment, type ReactNode} from 'react';
import type {LibraryDocumentRecord} from '../types';

export type PreviewKind =
  | 'pdf'
  | 'docx'
  | 'image'
  | 'csv'
  | 'rtf'
  | 'text'
  | 'audio'
  | 'video'
  | 'unsupported';

export interface DetectedDocument {
  kind: PreviewKind;
  resolvedMime: string;
}

const EXTENSION_MIME_MAP: Record<string, string> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  doc: 'application/msword',
  odt: 'application/vnd.oasis.opendocument.text',
  rtf: 'application/rtf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  bmp: 'image/bmp',
  avif: 'image/avif',
  heic: 'image/heic',
  txt: 'text/plain',
  md: 'text/markdown',
  csv: 'text/csv',
  tsv: 'text/tab-separated-values',
  json: 'application/json',
  xml: 'application/xml',
  html: 'text/html',
  htm: 'text/html',
  log: 'text/plain',
  tex: 'text/plain',
  yaml: 'text/plain',
  yml: 'text/plain',
  ini: 'text/plain',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  m4a: 'audio/mp4',
  ogg: 'audio/ogg',
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
};

function getExtension(name: string | undefined): string {
  if (!name) return '';
  const idx = name.lastIndexOf('.');
  if (idx === -1 || idx === name.length - 1) return '';
  return name.slice(idx + 1).toLowerCase();
}

export function inferMimeType(fileName: string, rawType?: string): string {
  const cleaned = (rawType ?? '').trim().toLowerCase();
  if (cleaned && cleaned !== 'application/octet-stream') {
    return cleaned;
  }
  const ext = getExtension(fileName);
  return EXTENSION_MIME_MAP[ext] ?? (cleaned || 'application/octet-stream');
}

function getAscii(bytes: Uint8Array, start: number, end: number): string {
  let out = '';
  for (let i = start; i < Math.min(end, bytes.length); i += 1) {
    out += String.fromCharCode(bytes[i]);
  }
  return out;
}

export async function detectDocumentKind(
  record: LibraryDocumentRecord
): Promise<DetectedDocument> {
  const blobName =
    typeof File !== 'undefined' && record.blob instanceof File
      ? record.blob.name
      : '';
  const ext = getExtension(record.name) || getExtension(blobName);
  const rawMime = inferMimeType(
    record.name || blobName,
    record.mimeType || record.blob.type
  );

  let header = new Uint8Array();
  try {
    const buf = await record.blob.slice(0, 16).arrayBuffer();
    header = new Uint8Array(buf);
  } catch {
    header = new Uint8Array();
  }

  // Magic-byte sniffing works even if the file was renamed without its extension
  if (getAscii(header, 0, 5) === '%PDF-') {
    return {kind: 'pdf', resolvedMime: 'application/pdf'};
  }
  if (
    header.length >= 4 &&
    header[0] === 0x89 &&
    header[1] === 0x50 &&
    header[2] === 0x4e &&
    header[3] === 0x47
  ) {
    return {kind: 'image', resolvedMime: 'image/png'};
  }
  if (
    header.length >= 3 &&
    header[0] === 0xff &&
    header[1] === 0xd8 &&
    header[2] === 0xff
  ) {
    return {kind: 'image', resolvedMime: 'image/jpeg'};
  }
  if (getAscii(header, 0, 4) === 'GIF8') {
    return {kind: 'image', resolvedMime: 'image/gif'};
  }
  if (
    getAscii(header, 0, 4) === 'RIFF' &&
    getAscii(header, 8, 12) === 'WEBP'
  ) {
    return {kind: 'image', resolvedMime: 'image/webp'};
  }
  if (header.length >= 2 && header[0] === 0x42 && header[1] === 0x4d) {
    return {kind: 'image', resolvedMime: 'image/bmp'};
  }
  if (getAscii(header, 0, 5) === '{\\rtf') {
    return {kind: 'rtf', resolvedMime: 'application/rtf'};
  }

  const isZip =
    header.length >= 4 &&
    header[0] === 0x50 &&
    header[1] === 0x4b &&
    (header[2] === 0x03 || header[2] === 0x05 || header[2] === 0x07);

  if (
    rawMime ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    ext === 'docx' ||
    (isZip && rawMime.includes('word'))
  ) {
    return {
      kind: 'docx',
      resolvedMime:
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    };
  }

  if (rawMime === 'application/pdf' || ext === 'pdf') {
    return {kind: 'pdf', resolvedMime: 'application/pdf'};
  }

  if (
    rawMime.startsWith('image/') ||
    ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp', 'avif'].includes(ext)
  ) {
    return {
      kind: 'image',
      resolvedMime: rawMime.startsWith('image/')
        ? rawMime
        : EXTENSION_MIME_MAP[ext] ?? 'image/png',
    };
  }

  if (
    rawMime.startsWith('audio/') ||
    ['mp3', 'wav', 'm4a', 'ogg'].includes(ext)
  ) {
    return {
      kind: 'audio',
      resolvedMime: rawMime.startsWith('audio/')
        ? rawMime
        : EXTENSION_MIME_MAP[ext] ?? 'audio/mpeg',
    };
  }

  if (rawMime.startsWith('video/') || ['mp4', 'webm', 'mov'].includes(ext)) {
    return {
      kind: 'video',
      resolvedMime: rawMime.startsWith('video/')
        ? rawMime
        : EXTENSION_MIME_MAP[ext] ?? 'video/mp4',
    };
  }

  if (rawMime === 'application/rtf' || rawMime === 'text/rtf' || ext === 'rtf') {
    return {kind: 'rtf', resolvedMime: 'application/rtf'};
  }

  if (
    rawMime === 'text/csv' ||
    rawMime === 'text/tab-separated-values' ||
    ext === 'csv' ||
    ext === 'tsv'
  ) {
    return {
      kind: 'csv',
      resolvedMime:
        ext === 'tsv' || rawMime === 'text/tab-separated-values'
          ? 'text/tab-separated-values'
          : 'text/csv',
    };
  }

  if (
    rawMime.startsWith('text/') ||
    [
      'application/json',
      'application/xml',
      'application/javascript',
    ].includes(rawMime) ||
    [
      'txt',
      'md',
      'json',
      'xml',
      'html',
      'htm',
      'log',
      'tex',
      'yaml',
      'yml',
      'ini',
    ].includes(ext)
  ) {
    return {kind: 'text', resolvedMime: rawMime};
  }

  return {kind: 'unsupported', resolvedMime: rawMime};
}

export function extractRtfText(raw: string): string {
  // Lightweight RTF-to-plain-text converter for simple resumes/letters
  let output = raw
    .replace(/\\par[d]?/g, '\n')
    .replace(/\\line/g, '\n')
    .replace(/\\tab/g, '\t')
    .replace(/\\'([0-9a-fA-F]{2})/g, (_, hex: string) =>
      String.fromCharCode(parseInt(hex, 16))
    )
    .replace(/\{\\(?:fonttbl|colortbl|stylesheet|info|pict|header|footer)[^{}]*\}/gi, '')
    .replace(/\\[a-z]+-?\d* ?/gi, '')
    .replace(/[{}]/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (!output) output = raw.slice(0, 20000);
  return output.slice(0, 40000);
}

export function parseDelimitedRows(
  text: string,
  delimiter: ',' | '\t',
  maxRows = 200
): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && next === '\n') i += 1;
      row.push(cell);
      if (row.some((c) => c.trim().length > 0)) {
        rows.push(row);
      }
      row = [];
      cell = '';
      if (rows.length >= maxRows) return rows;
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    if (row.some((c) => c.trim().length > 0)) {
      rows.push(row);
    }
  }

  return rows;
}

const SKIP_TAGS = new Set([
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'svg',
  'math',
  'noscript',
]);

const SAFE_DATA_IMAGE_RE =
  /^data:image\/(png|jpeg|jpg|gif|webp|bmp);base64,[a-z0-9+/=\s]+$/i;

function convertNode(node: Node, key: string): ReactNode {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) {
    return null;
  }

  const el = node as Element;
  const tag = el.tagName.toLowerCase();
  if (SKIP_TAGS.has(tag)) {
    return null;
  }

  const children: ReactNode[] = [];
  el.childNodes.forEach((child, idx) => {
    const converted = convertNode(child, `${key}-${idx}`);
    if (converted !== null && converted !== undefined && converted !== '') {
      children.push(converted);
    }
  });

  switch (tag) {
    case 'br':
      return createElement('br', {key});
    case 'hr':
      return createElement('hr', {
        key,
        className: 'my-5 border-[#ECDCE1]',
      });
    case 'h1':
      return createElement(
        'h1',
        {
          key,
          className:
            'font-display text-3xl font-semibold text-[#241016] mt-6 mb-2.5 leading-tight',
        },
        children
      );
    case 'h2':
      return createElement(
        'h2',
        {
          key,
          className:
            'font-display text-2xl font-semibold text-[#241016] mt-5 mb-2 leading-tight',
        },
        children
      );
    case 'h3':
    case 'h4':
    case 'h5':
    case 'h6':
      return createElement(
        tag,
        {
          key,
          className: 'text-base font-bold text-[#241016] mt-4 mb-1.5',
        },
        children
      );
    case 'p':
      return createElement(
        'p',
        {key, className: 'text-[14px] leading-[1.68] text-[#2D1A20] my-2.5'},
        children.length > 0 ? children : '\u00A0'
      );
    case 'strong':
    case 'b':
      return createElement('strong', {key, className: 'font-semibold'}, children);
    case 'em':
    case 'i':
      return createElement('em', {key, className: 'italic'}, children);
    case 'u':
      return createElement('u', {key, className: 'underline underline-offset-2'}, children);
    case 's':
    case 'del':
      return createElement('s', {key, className: 'line-through'}, children);
    case 'sup':
      return createElement('sup', {key}, children);
    case 'sub':
      return createElement('sub', {key}, children);
    case 'ul':
      return createElement(
        'ul',
        {key, className: 'list-disc pl-6 my-2.5 space-y-1 text-[14px] text-[#2D1A20]'},
        children
      );
    case 'ol':
      return createElement(
        'ol',
        {key, className: 'list-decimal pl-6 my-2.5 space-y-1 text-[14px] text-[#2D1A20]'},
        children
      );
    case 'li':
      return createElement('li', {key, className: 'leading-relaxed'}, children);
    case 'blockquote':
      return createElement(
        'blockquote',
        {
          key,
          className:
            'border-l-2 border-[#C87A82] pl-4 my-3 italic text-[#5C414A]',
        },
        children
      );
    case 'pre':
      return createElement(
        'pre',
        {
          key,
          className:
            'bg-[#F9F3F5] border border-[#ECDCE1] rounded-lg p-3 my-3 text-xs font-mono overflow-x-auto whitespace-pre-wrap',
        },
        children
      );
    case 'code':
      return createElement(
        'code',
        {key, className: 'font-mono text-[0.9em] bg-[#F7EFF2] px-1 py-0.5 rounded'},
        children
      );
    case 'table':
      return createElement(
        'div',
        {key, className: 'overflow-x-auto my-4'},
        createElement(
          'table',
          {
            className:
              'w-full border-collapse text-xs text-left border border-[#E5CFD6]',
          },
          children
        )
      );
    case 'thead':
      return createElement('thead', {key, className: 'bg-[#F9F1F4]'}, children);
    case 'tbody':
      return createElement('tbody', {key}, children);
    case 'tr':
      return createElement(
        'tr',
        {key, className: 'border-b border-[#ECDCE1]'},
        children
      );
    case 'th':
      return createElement(
        'th',
        {
          key,
          className:
            'px-3 py-2 font-semibold text-[#241016] border-r border-[#ECDCE1] last:border-r-0 align-top',
        },
        children
      );
    case 'td':
      return createElement(
        'td',
        {
          key,
          className:
            'px-3 py-2 text-[#2D1A20] border-r border-[#ECDCE1] last:border-r-0 align-top',
        },
        children
      );
    case 'a': {
      const href = (el.getAttribute('href') ?? '').trim();
      let safe = '';
      if (/^mailto:[^\s]+$/i.test(href)) {
        safe = href;
      } else {
        try {
          const parsed = new URL(href);
          if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
            safe = parsed.href;
          }
        } catch {
          safe = '';
        }
      }
      if (!safe) {
        return createElement(Fragment, {key}, children);
      }
      return createElement(
        'a',
        {
          key,
          href: safe,
          target: '_blank',
          rel: 'noopener noreferrer',
          className:
            'text-[#7A1833] underline underline-offset-2 hover:text-[#4B1121]',
        },
        children
      );
    }
    case 'img': {
      const src = el.getAttribute('src') ?? '';
      if (!SAFE_DATA_IMAGE_RE.test(src)) {
        return null;
      }
      return createElement('img', {
        key,
        src,
        alt: el.getAttribute('alt') ?? '',
        className: 'max-w-full h-auto my-3 rounded border border-[#ECDCE1]',
      });
    }
    default:
      return createElement(Fragment, {key}, children);
  }
}

export function renderSafeHtmlToReact(html: string): ReactNode[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const nodes: ReactNode[] = [];
  doc.body.childNodes.forEach((child, idx) => {
    const converted = convertNode(child, `docx-${idx}`);
    if (converted !== null && converted !== undefined && converted !== '') {
      nodes.push(converted);
    }
  });
  return nodes;
}
