'use client'
import { useEffect, useState, useRef } from 'react'
import { buildDoc } from '@/lib/pdf';

/** Charge pdfMake de manière fiable (UMD) et s'assure que pdfMake.vfs est défini. */
async function loadPdfMake() {
    if (typeof window === 'undefined') throw new Error('No window');

    // Déjà prêt ?
    if (window.pdfMake?.vfs) return window.pdfMake;

    // 1) Charger le cœur pdfmake (UMD -> expose window.pdfMake)
    try {

        await import('pdfmake/build/pdfmake.min.js');

    } catch {
        await import('pdfmake/build/pdfmake.js');
    }

    // 2) Charger les polices virtuelles (side-effect -> remplit window.pdfMake.vfs)
    try {
        await import('pdfmake/build/vfs_fonts.js');

    } catch (e) {
        // fallback éventuel si le .js n’est pas résolu
        console.log('the error is:', e)
        await import('pdfmake/build/vfs_fonts');
    }

    // 3) Dernier filet de sécurité : si vfs toujours vide, tenter ESM et copier la vfs
    if (!window.pdfMake?.vfs) {
        try {
            const mod = await import('pdfmake/build/vfs_fonts');
            const vfs =
                mod?.default?.pdfMake?.vfs ||
                mod?.default ||
                undefined;
            if (vfs) window.pdfMake.vfs = vfs;
        } catch (e) {
            /* ignore */
            console.log('some error')
        }
    }

    if (!window.pdfMake?.vfs) {
        // -> Si tu vois cette erreur, c’est que le module fonts n’a pas été chargé.
        // Vérifie que "pdfmake" est bien installé et que ce fichier s’exécute côté client.
        throw new Error('VFS_NOT_FOUND');
    }
    return window.pdfMake;
}

export default function PdfPreview({ state }) {
    const [url, setUrl] = useState(null);
    const oldUrl = useRef(null);

    useEffect(() => {
        let cancelled = false;

        (async () => {
            try {
                const pdfMake = await loadPdfMake();

                const dd = buildDoc(state);            // ta docDefinition
                const pdf = pdfMake.createPdf(dd);     // crée le PDF

                pdf.getBlob((blob) => {
                    if (cancelled) return;
                    const newUrl = URL.createObjectURL(blob);
                    if (oldUrl.current) URL.revokeObjectURL(oldUrl.current);
                    oldUrl.current = newUrl;
                    setUrl(newUrl);
                });
            } catch (e) {
                console.error('PDF preview error:', e);
                setUrl(null);
            }
        })();

        return () => {
            cancelled = true;
            if (oldUrl.current) URL.revokeObjectURL(oldUrl.current);
        };
    }, [JSON.stringify(state)]);

    return (
        <div className="preview-wrap">
            <div className="preview-canvas">
                {url ? <iframe src={url} title="Aperçu PDF" /> : <div>Génération PDF…</div>}
            </div>
            <button
                className="preview-fab"
                onClick={() => {
                    if (!url) return;
                    const modal = document.getElementById('pdf-modal');
                    const iframe = document.getElementById('pdf-iframe');
                    if (iframe) iframe.src = url;
                    if (modal) modal.classList.add('open');
                }}
            >
                📄 Aperçu
            </button>
        </div>
    );
}
