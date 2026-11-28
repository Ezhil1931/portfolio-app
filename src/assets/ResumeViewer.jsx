import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/TextLayer.css';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import { FiX, FiDownload, FiChevronLeft, FiChevronRight, FiZoomIn, FiZoomOut } from 'react-icons/fi';
import { supabase } from '../lib/supabase';
import './style/ResumeViewer.css';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
).toString();

const FALLBACK_URL = '/resume.pdf';
const FILE_NAME = 'Ezhil-Arasan-Resume.pdf';

// Supabase Storage forces a download with ?download=<name>; local files use the download attribute
const downloadHref = (url) =>
    url.includes('/storage/v1/object/public/') ? `${url}?download=${FILE_NAME}` : url;

const MIN_ZOOM = 0.6;
const MAX_ZOOM = 2;

function ResumeViewer({ onClose }) {
    const [pages, setPages] = useState(0);
    const [page, setPage] = useState(1);
    const [zoom, setZoom] = useState(1);
    const [width, setWidth] = useState(0);
    const [url, setUrl] = useState(null);
    const bodyRef = useRef(null);

    // Resume link lives in the Supabase "resume" table (one row)
    useEffect(() => {
        let alive = true;
        supabase.from('resume').select('url').eq('id', 1).eq('is_active', true).maybeSingle()
            .then(({ data }) => { if (alive) setUrl(data?.url || FALLBACK_URL); })
            .catch(() => { if (alive) setUrl(FALLBACK_URL); });
        return () => { alive = false; };
    }, []);

    // Close on Escape, blur the page behind
    useEffect(() => {
        document.body.classList.add('modal-open');
        const onKey = (e) => {
            if (e.key === 'Escape') onClose();
            if (e.key === 'ArrowRight') setPage((p) => Math.min(p + 1, pages || p));
            if (e.key === 'ArrowLeft') setPage((p) => Math.max(p - 1, 1));
        };
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.classList.remove('modal-open');
            window.removeEventListener('keydown', onKey);
        };
    }, [onClose, pages]);

    // Fit the page to the available width
    useEffect(() => {
        const el = bodyRef.current;
        if (!el) return;
        const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    // Back to the top of the page when switching pages
    useEffect(() => {
        bodyRef.current?.scrollTo({ top: 0 });
    }, [page]);

    const pageWidth = Math.max(Math.min(width - 32, 820) * zoom, 200);

    return createPortal(
        <div className='rv-backdrop' onClick={(e) => e.target === e.currentTarget && onClose()}>
            <div className='rv-modal' role='dialog' aria-modal='true' aria-label='Resume'>
                <div className='rv-toolbar'>
                    <h2 className='rv-title'>Resume</h2>

                    <div className='rv-group rv-pages'>
                        <button className='rv-icon' onClick={() => setPage((p) => p - 1)} disabled={page <= 1} aria-label='Previous page'>
                            <FiChevronLeft />
                        </button>
                        <span className='rv-count'>{pages ? `${page} / ${pages}` : '– / –'}</span>
                        <button className='rv-icon' onClick={() => setPage((p) => p + 1)} disabled={!pages || page >= pages} aria-label='Next page'>
                            <FiChevronRight />
                        </button>
                    </div>

                    <div className='rv-group rv-zoom'>
                        <button className='rv-icon' onClick={() => setZoom((z) => Math.max(MIN_ZOOM, +(z - 0.2).toFixed(1)))} disabled={zoom <= MIN_ZOOM} aria-label='Zoom out'>
                            <FiZoomOut />
                        </button>
                        <span className='rv-count'>{Math.round(zoom * 100)}%</span>
                        <button className='rv-icon' onClick={() => setZoom((z) => Math.min(MAX_ZOOM, +(z + 0.2).toFixed(1)))} disabled={zoom >= MAX_ZOOM} aria-label='Zoom in'>
                            <FiZoomIn />
                        </button>
                    </div>

                    <div className='rv-actions'>
                        <a className='btn btn-sm btn-primary' href={downloadHref(url || FALLBACK_URL)} download={FILE_NAME}>
                            <FiDownload /> <span className='rv-dl-text'>Download</span>
                        </a>
                        <button className='rv-icon rv-close' onClick={onClose} aria-label='Close'>
                            <FiX />
                        </button>
                    </div>
                </div>

                <div className='rv-body' ref={bodyRef}>
                    {!url && <p className='rv-msg'><span className='load'></span> Loading resume…</p>}
                    {url && <Document
                        file={url}
                        onLoadSuccess={({ numPages }) => setPages(numPages)}
                        loading={<p className='rv-msg'><span className='load'></span> Loading resume…</p>}
                        error={
                            <p className='rv-msg'>
                                Could not load the resume.{' '}
                                <a href={downloadHref(url)} download={FILE_NAME}>Download it instead</a>.
                            </p>
                        }
                    >
                        {width > 0 && (
                            <div className='rv-page'>
                                <Page pageNumber={page} width={pageWidth} loading='' />
                            </div>
                        )}
                    </Document>}
                </div>
            </div>
        </div>,
        document.body
    );
}

export default ResumeViewer;
