import {useEffect, useRef, useState, type ReactNode} from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Loader2,
  RotateCcw,
  Table2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {Translations} from '../i18n';
import {formatFileSize} from '../lib/dateUtils';
import {getDocumentRecord} from '../lib/db';
import {
  detectDocumentKind,
  extractRtfText,
  parseDelimitedRows,
  renderSafeHtmlToReact,
  type PreviewKind,
} from '../lib/documentPreview';
import type {
  PDFDocumentLoadingTask,
  PDFDocumentProxy,
  RenderTask,
} from 'pdfjs-dist';
import type {LibraryDocumentRecord} from '../types';

interface DocumentPreviewModalProps {
  documentId: string | null;
  t: Translations;
  onClose: () => void;
}


const MIN_ZOOM = 0.6;
const MAX_ZOOM = 2.0;
const ZOOM_STEP = 0.2;

function PdfPageCanvas({
  pdf,
  pageNumber,
  scale,
  containerWidth,
  onRegister,
}: {
  pdf: PDFDocumentProxy;
  pageNumber: number;
  scale: number;
  containerWidth: number;
  onRegister: (page: number, el: HTMLDivElement | null) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [pageError, setPageError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let renderTask: RenderTask | null = null;
    setPageError(false);

    pdf
      .getPage(pageNumber)
      .then((page) => {
        if (cancelled) return;
        const canvas = canvasRef.current;
        if (!canvas) return;

        const baseViewport = page.getViewport({scale: 1});
        const fitWidth = Math.max(260, Math.min(containerWidth - 40, 860));
        const fitScale = fitWidth / baseViewport.width;
        const cssScale = fitScale * scale;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const cssViewport = page.getViewport({scale: cssScale});
        const renderViewport = page.getViewport({scale: cssScale * dpr});

        canvas.width = Math.max(1, Math.floor(renderViewport.width));
        canvas.height = Math.max(1, Math.floor(renderViewport.height));
        canvas.style.width = `${Math.floor(cssViewport.width)}px`;
        canvas.style.height = `${Math.floor(cssViewport.height)}px`;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        renderTask = page.render({
          canvas,
          viewport: renderViewport,
        });
        return renderTask.promise;
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (
          err &&
          typeof err === 'object' &&
          'name' in err &&
          (err as {name: string}).name === 'RenderingCancelledException'
        ) {
          return;
        }
        setPageError(true);
      });

    return () => {
      cancelled = true;
      if (renderTask) {
        try {
          renderTask.cancel();
        } catch {
          // ignore cancellation errors
        }
      }
    };
  }, [pdf, pageNumber, scale, containerWidth]);

  return (
    <div
      ref={(el) => onRegister(pageNumber, el)}
      className="mx-auto bg-white rounded-md shadow-[0_6px_26px_-8px_rgba(24,4,10,0.35)] border border-[#E5D5DA] overflow-hidden w-fit max-w-none"
    >
      {pageError ? (
        <div className="px-8 py-12 text-xs text-[#694B54]">
          Unable to render page {pageNumber}.
        </div>
      ) : (
        <canvas ref={canvasRef} className="block" />
      )}
    </div>
  );
}

export function DocumentPreviewModal({
  documentId,
  t,
  onClose,
}: DocumentPreviewModalProps) {
  const [record, setRecord] = useState<LibraryDocumentRecord | null>(null);
  const [kind, setKind] = useState<PreviewKind>('unsupported');
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [pdfPages, setPdfPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [docxNodes, setDocxNodes] = useState<ReactNode[] | null>(null);
  const [textPreview, setTextPreview] = useState<string | null>(null);
  const [csvRows, setCsvRows] = useState<string[][] | null>(null);
  const [csvAsTable, setCsvAsTable] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [containerWidth, setContainerWidth] = useState(780);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const pageRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const measure = () => {
      if (el.clientWidth > 0) setContainerWidth(el.clientWidth);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [documentId, loading]);

  useEffect(() => {
    if (!documentId) {
      setRecord(null);
      setKind('unsupported');
      setObjectUrl(null);
      setPdfDoc(null);
      setPdfPages(0);
      setCurrentPage(1);
      setDocxNodes(null);
      setTextPreview(null);
      setCsvRows(null);
      setZoom(1);
      setError(null);
      return;
    }

    let cancelled = false;
    let activeUrl: string | null = null;
    let loadingTask: PDFDocumentLoadingTask | null = null;

    setLoading(true);
    setError(null);
    setPdfDoc(null);
    setPdfPages(0);
    setCurrentPage(1);
    setDocxNodes(null);
    setTextPreview(null);
    setCsvRows(null);
    setCsvAsTable(true);
    setZoom(1);
    pageRefs.current.clear();

    getDocumentRecord(documentId)
      .then(async (doc) => {
        if (cancelled) return;
        if (!doc) {
          setError(t.preview.notFound);
          setLoading(false);
          return;
        }

        const detected = await detectDocumentKind(doc);
        if (cancelled) return;

        setRecord(doc);
        setKind(detected.kind);

        const typedBlob =
          doc.blob.type === detected.resolvedMime
            ? doc.blob
            : new Blob([doc.blob], {type: detected.resolvedMime});
        activeUrl = URL.createObjectURL(typedBlob);
        setObjectUrl(activeUrl);

        if (detected.kind === 'pdf') {
          const [pdfjs, workerMod] = await Promise.all([
            import('pdfjs-dist'),
            import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
          ]);
          if (cancelled) return;
          pdfjs.GlobalWorkerOptions.workerSrc = workerMod.default;
          const bytes = new Uint8Array(await doc.blob.arrayBuffer());
          if (cancelled) return;

          const task = pdfjs.getDocument({data: bytes});
          loadingTask = task;
          const pdf = await task.promise;
          if (cancelled) {
            void task.destroy().catch(() => {});
            return;
          }
          setPdfDoc(pdf);
          setPdfPages(pdf.numPages);
          setCurrentPage(1);
        } else if (detected.kind === 'docx') {
          const mammothMod = await import('mammoth');
          const mammoth = mammothMod.default ?? mammothMod;
          const arrayBuffer = await doc.blob.arrayBuffer();
          if (cancelled) return;
          try {
            const result = await mammoth.convertToHtml({arrayBuffer});
            if (cancelled) return;
            const rendered = renderSafeHtmlToReact(result.value);
            if (rendered.length > 0) {
              setDocxNodes(rendered);
            } else {
              const raw = await mammoth.extractRawText({arrayBuffer});
              if (!cancelled) setTextPreview(raw.value || '');
            }
          } catch {
            const raw = await mammoth.extractRawText({arrayBuffer});
            if (!cancelled) setTextPreview(raw.value || '');
          }
        } else if (detected.kind === 'csv') {
          const raw = await doc.blob.text();
          if (cancelled) return;
          const delimiter =
            detected.resolvedMime === 'text/tab-separated-values' ? '\t' : ',';
          setTextPreview(raw.slice(0, 50000));
          setCsvRows(parseDelimitedRows(raw.slice(0, 120000), delimiter, 200));
        } else if (detected.kind === 'rtf') {
          const raw = await doc.blob.text();
          if (!cancelled) setTextPreview(extractRtfText(raw));
        } else if (detected.kind === 'text') {
          const raw = await doc.blob.text();
          if (!cancelled) setTextPreview(raw.slice(0, 50000));
        }

        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setError(t.preview.loadError);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
      if (loadingTask) {
        void loadingTask.destroy().catch(() => {});
      }
      if (activeUrl) {
        URL.revokeObjectURL(activeUrl);
      }
    };
  }, [documentId, t.preview.loadError, t.preview.notFound]);

  useEffect(() => {
    if (!documentId) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === '+' || e.key === '=') {
        setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))));
      } else if (e.key === '-') {
        setZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [documentId, onClose]);

  const handleScroll = () => {
    if (kind !== 'pdf' || !viewportRef.current || pdfPages <= 1) return;
    const viewTop = viewportRef.current.getBoundingClientRect().top + 140;
    let active = 1;
    for (let p = 1; p <= pdfPages; p += 1) {
      const node = pageRefs.current.get(p);
      if (!node) continue;
      if (node.getBoundingClientRect().top <= viewTop) {
        active = p;
      } else {
        break;
      }
    }
    setCurrentPage(active);
  };

  const jumpToPage = (target: number) => {
    const clamped = Math.max(1, Math.min(pdfPages, target));
    setCurrentPage(clamped);
    const node = pageRefs.current.get(clamped);
    node?.scrollIntoView({behavior: 'smooth', block: 'start'});
  };

  if (!documentId) return null;

  const handleDownload = () => {
    if (!objectUrl || !record) return;
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = record.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const supportsZoom = kind === 'pdf' || kind === 'image';
  const zoomPct = Math.round(zoom * 100);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-2.5 sm:p-5 bg-[#18040A]/65 dark:bg-black/75 backdrop-blur-[3px] overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-doc-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#250B13] border border-[#ECDCE1] dark:border-[#522130] shadow-[0_28px_64px_-20px_rgba(16,2,6,0.72)] overflow-hidden animate-gentle-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top accent stripe */}
        <div
          className="h-1.5 w-full shrink-0 bg-gradient-to-r from-[#8B1E3D] via-[#B34B69] to-[#6B132C]"
          aria-hidden="true"
        />

        {/* Header */}
        <div className="px-4 sm:px-5 py-3 border-b border-[#ECDCE1] dark:border-[#4A1E2C] flex items-center justify-between gap-3 bg-[#FCF8F9] dark:bg-[#1E080F] shrink-0">
          <div className="min-w-0 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#F7E6EB] dark:bg-[#401522] text-[#7A1833] dark:text-[#F4A7BE] flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <h2
                id="preview-doc-title"
                className="font-display text-xl sm:text-2xl font-semibold text-[#241016] dark:text-[#FFF2F4] truncate leading-tight"
              >
                {record?.name || t.library.preview}
              </h2>
              {record && (
                <p className="text-[11px] text-[#694B54] dark:text-[#D1AEB9] tabular-nums truncate">
                  {t.docTags[record.tag]} · {formatFileSize(record.size)}
                  {kind === 'pdf' && pdfPages > 0
                    ? ` · ${pdfPages} ${pdfPages === 1 ? 'page' : 'pages'}`
                    : ''}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {record && objectUrl && (
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E5CFD6] dark:border-[#522130] bg-white dark:bg-[#2E0F18] text-xs font-semibold text-[#241016] dark:text-[#FFF2F4] hover:border-[#7A1833] hover:bg-[#F7E6EB] dark:hover:bg-[#401522] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-[#7A1833] dark:text-[#F4A7BE]" />
                <span className="hidden sm:inline">{t.library.download}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="p-1.5 rounded-full text-[#694B54] dark:text-[#D1AEB9] hover:text-[#241016] dark:hover:text-white hover:bg-[#F5EBEF] dark:hover:bg-[#3A1622] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Viewer controls bar (when PDF / Image / CSV) */}
        {!loading &&
          !error &&
          record &&
          (supportsZoom || (kind === 'csv' && csvRows && csvRows.length > 0)) && (
            <div className="px-4 py-2 border-b border-[#ECDCE1] dark:border-[#4A1E2C] bg-white dark:bg-[#220A11] flex flex-wrap items-center justify-between gap-2 text-xs text-[#694B54] dark:text-[#D1AEB9] shrink-0">
              <div className="flex items-center gap-1.5">
                {kind === 'pdf' && pdfPages > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => jumpToPage(currentPage - 1)}
                      disabled={currentPage <= 1}
                      aria-label="Previous page"
                      className="p-1 rounded-lg border border-[#E5CFD6] dark:border-[#522130] hover:bg-[#F7E6EB] dark:hover:bg-[#3A1622] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-1.5 font-semibold text-[#241016] dark:text-[#FFF2F4] tabular-nums">
                      {currentPage} / {pdfPages}
                    </span>
                    <button
                      type="button"
                      onClick={() => jumpToPage(currentPage + 1)}
                      disabled={currentPage >= pdfPages}
                      aria-label="Next page"
                      className="p-1 rounded-lg border border-[#E5CFD6] dark:border-[#522130] hover:bg-[#F7E6EB] dark:hover:bg-[#3A1622] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}

                {kind === 'csv' && csvRows && csvRows.length > 0 && (
                  <div className="inline-flex rounded-lg border border-[#E5CFD6] dark:border-[#522130] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setCsvAsTable(true)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 font-semibold cursor-pointer ${
                        csvAsTable
                          ? 'bg-[#7A1833] text-white'
                          : 'bg-transparent hover:bg-[#F7E6EB] dark:hover:bg-[#3A1622]'
                      }`}
                    >
                      <Table2 className="w-3 h-3" />
                      <span>Table</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCsvAsTable(false)}
                      className={`px-2.5 py-1 font-semibold cursor-pointer ${
                        !csvAsTable
                          ? 'bg-[#7A1833] text-white'
                          : 'bg-transparent hover:bg-[#F7E6EB] dark:hover:bg-[#3A1622]'
                      }`}
                    >
                      Raw
                    </button>
                  </div>
                )}
              </div>

              {supportsZoom && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setZoom((z) =>
                        Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2)))
                      )
                    }
                    disabled={zoom <= MIN_ZOOM}
                    aria-label="Zoom out"
                    className="p-1 rounded-lg border border-[#E5CFD6] dark:border-[#522130] hover:bg-[#F7E6EB] dark:hover:bg-[#3A1622] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-11 text-center font-semibold text-[#241016] dark:text-[#FFF2F4] tabular-nums">
                    {zoomPct}%
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setZoom((z) =>
                        Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2)))
                      )
                    }
                    disabled={zoom >= MAX_ZOOM}
                    aria-label="Zoom in"
                    className="p-1 rounded-lg border border-[#E5CFD6] dark:border-[#522130] hover:bg-[#F7E6EB] dark:hover:bg-[#3A1622] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  {zoom !== 1 && (
                    <button
                      type="button"
                      onClick={() => setZoom(1)}
                      aria-label="Reset zoom"
                      className="ml-1 p-1 rounded-lg border border-[#E5CFD6] dark:border-[#522130] hover:bg-[#F7E6EB] dark:hover:bg-[#3A1622] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

        {/* Content viewport */}
        <div
          ref={viewportRef}
          onScroll={handleScroll}
          className="flex-1 min-h-0 overflow-auto overscroll-contain bg-[#F3EAED] dark:bg-[#140409] p-4 sm:p-6"
        >
          {loading && (
            <div className="h-full flex flex-col items-center justify-center gap-2.5 text-sm text-[#694B54] dark:text-[#D1AEB9]">
              <Loader2 className="w-5 h-5 animate-spin text-[#7A1833] dark:text-[#F4A7BE]" />
              <span>{t.preview.opening}</span>
            </div>
          )}

          {!loading && error && (
            <div className="h-full flex items-center justify-center">
              <div className="text-center max-w-sm p-6 rounded-2xl bg-white dark:bg-[#250B13] border border-[#ECDCE1] dark:border-[#522130]">
                <p className="text-sm font-medium text-[#A62F1F] dark:text-[#F4A696]">
                  {error}
                </p>
              </div>
            </div>
          )}

          {!loading && !error && record && objectUrl && (
            <>
              {kind === 'pdf' && pdfDoc && (
                <div className="space-y-4 pb-2 min-w-fit mx-auto">
                  {Array.from({length: pdfPages}, (_, idx) => idx + 1).map(
                    (pageNum) => (
                      <PdfPageCanvas
                        key={pageNum}
                        pdf={pdfDoc}
                        pageNumber={pageNum}
                        scale={zoom}
                        containerWidth={containerWidth}
                        onRegister={(p, el) => {
                          if (el) pageRefs.current.set(p, el);
                          else pageRefs.current.delete(p);
                        }}
                      />
                    )
                  )}
                </div>
              )}

              {kind === 'docx' && docxNodes && (
                <article className="mx-auto max-w-[780px] bg-white text-[#241016] rounded-lg border border-[#E5D5DA] shadow-[0_10px_30px_-12px_rgba(24,4,10,0.3)] px-7 sm:px-12 py-8 sm:py-11">
                  {docxNodes}
                </article>
              )}

              {kind === 'image' && (
                <div className="min-h-full flex items-center justify-center">
                  <img
                    src={objectUrl}
                    alt={record.name}
                    style={
                      zoom === 1
                        ? undefined
                        : {width: `${Math.round(zoom * 100)}%`, maxWidth: 'none'}
                    }
                    className={`rounded-lg border border-[#E5D5DA] dark:border-[#4A1E2C] bg-white shadow-[0_10px_30px_-12px_rgba(24,4,10,0.32)] object-contain ${
                      zoom === 1 ? 'max-w-full max-h-[72vh]' : 'h-auto'
                    }`}
                  />
                </div>
              )}

              {kind === 'audio' && (
                <div className="h-full flex items-center justify-center">
                  <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#250B13] border border-[#ECDCE1] dark:border-[#522130] p-6 text-center shadow-sm">
                    <FileText className="w-8 h-8 text-[#7A1833] dark:text-[#F4A7BE] mx-auto mb-3" />
                    <p className="font-display text-xl font-semibold text-[#241016] dark:text-[#FFF2F4] mb-4 truncate">
                      {record.name}
                    </p>
                    <audio controls src={objectUrl} className="w-full" />
                  </div>
                </div>
              )}

              {kind === 'video' && (
                <div className="h-full flex items-center justify-center">
                  <video
                    controls
                    src={objectUrl}
                    className="max-w-full max-h-[72vh] rounded-xl border border-[#E5D5DA] dark:border-[#522130] bg-black shadow-lg"
                  />
                </div>
              )}

              {kind === 'csv' && csvAsTable && csvRows && csvRows.length > 0 && (
                <div className="mx-auto max-w-full bg-white dark:bg-[#250B13] rounded-xl border border-[#E5D5DA] dark:border-[#522130] overflow-auto shadow-sm">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-[#F9EFF2] dark:bg-[#340E1A] sticky top-0">
                      <tr>
                        {csvRows[0].map((header, i) => (
                          <th
                            key={`h-${i}`}
                            className="px-3 py-2 font-semibold text-[#241016] dark:text-[#FFF2F4] border-b border-r border-[#ECDCE1] dark:border-[#4A1E2C] last:border-r-0 whitespace-nowrap"
                          >
                            {header || `Column ${i + 1}`}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {csvRows.slice(1).map((row, rIdx) => (
                        <tr
                          key={`r-${rIdx}`}
                          className="odd:bg-white even:bg-[#FCF8F9] dark:odd:bg-[#250B13] dark:even:bg-[#1E080F]"
                        >
                          {csvRows[0].map((_, cIdx) => (
                            <td
                              key={`c-${rIdx}-${cIdx}`}
                              className="px-3 py-2 text-[#2D1A20] dark:text-[#E9CED6] border-b border-r border-[#F0E3E7] dark:border-[#3D1622] last:border-r-0 align-top"
                            >
                              {row[cIdx] ?? ''}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {((kind === 'csv' && (!csvAsTable || !csvRows || csvRows.length === 0)) ||
                kind === 'text' ||
                kind === 'rtf' ||
                (kind === 'docx' && !docxNodes && textPreview !== null)) &&
                textPreview !== null && (
                  <pre className="mx-auto max-w-[820px] rounded-xl border border-[#E5D5DA] dark:border-[#522130] bg-white dark:bg-[#250B13] p-6 sm:p-8 text-[13px] leading-relaxed text-[#241016] dark:text-[#F6E8EC] whitespace-pre-wrap break-words font-mono shadow-sm">
                    {textPreview || 'This document is empty.'}
                  </pre>
                )}

              {kind === 'unsupported' && (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center max-w-sm py-10 px-6 rounded-2xl bg-white dark:bg-[#250B13] border border-[#ECDCE1] dark:border-[#522130] shadow-sm">
                    <FileText
                      className="w-9 h-9 text-[#7A1833] dark:text-[#F4A7BE] mx-auto mb-3"
                      strokeWidth={1.5}
                    />
                    <p className="font-display text-2xl font-semibold text-[#241016] dark:text-[#FFF2F4]">
                      {t.preview.unavailableTitle}
                    </p>
                    <p className="mt-2 text-sm text-[#694B54] dark:text-[#D1AEB9]">
                      {t.preview.unavailableDesc}
                    </p>
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="cta-bordeaux mt-5 inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-sm font-semibold cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>{t.preview.downloadFile}</span>
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
