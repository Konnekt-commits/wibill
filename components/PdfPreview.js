'use client';
import { useEffect, useState, useRef } from 'react';
import { buildDoc } from '@/lib/pdf';
export default function PdfPreview({ state }){
  const [url,setUrl]=useState(null); const old=useRef(null);
  useEffect(()=>{ let cancelled=false; (async()=>{
      const pdfMake=(await import('pdfmake/build/pdfmake.js')).default;
      const pdfFonts=(await import('pdfmake/build/vfs_fonts.js')).default;
      if(!pdfMake.vfs) pdfMake.vfs = pdfFonts.pdfMake.vfs;
      const dd = buildDoc(state); const pdf = pdfMake.createPdf(dd);
      pdf.getBlob((blob)=>{ if(cancelled) return; const u = URL.createObjectURL(blob); if(old.current) URL.revokeObjectURL(old.current); old.current=u; setUrl(u); });
  })(); return ()=>{ cancelled=true; if(old.current) URL.revokeObjectURL(old.current); }; }, [JSON.stringify(state)]);
  return (<div className=\"preview-wrap\"><div className=\"preview-canvas\">{url? <iframe src={url} title=\"Aperçu PDF\" /> : <div>Génération PDF…</div>}</div>
    <button className=\"preview-fab\" onClick={()=>{ if(!url) return; const modal=document.getElementById('pdf-modal'); const iframe=document.getElementById('pdf-iframe'); iframe.src=url; modal.classList.add('open'); }}>📄 Aperçu</button></div>);
}