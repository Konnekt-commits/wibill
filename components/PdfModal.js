'use client';
export default function PdfModal(){
  return (
      <div
          className={'modal'}
          id="pdf-modal"
          aria-hidden="true"
      >
        <div
            className="backdrop"
            data-close
            onClick={()=>{
              document.getElementById('pdf-modal').classList.remove('open') }}
        >
        </div>
    <div className="dialog" role="dialog" aria-modal="true">
      <button
          className="close"
          title="Fermer"
          data-close
          onClick={()=>{
            document.getElementById('pdf-modal').classList.remove('open')
            const iframe=document.getElementById('pdf-iframe');
            iframe.src='about:blank'; }}>×</button>
      <div className="content">
        <iframe
            id="pdf-iframe"
            title="PDF complet">

        </iframe>
      </div>
    </div>
      </div>);

}
