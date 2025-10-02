'use client';
import {useEffect, useMemo, useState} from 'react';
import PdfPreview from '@/components/PdfPreview';
import PdfModal from '@/components/PdfModal';
import ClientSearchSheet from '@/components/ClientSearchSheet';
import ItemsListComp from '@/components/ItemsList';
import { fmtEUR } from '@/lib/pdf';
import toast from "react-hot-toast";
import {useAddProductItemsMutation} from "@/redux/features/line/lineApi.js";
import {useAddCustomerMutation} from "@/redux/features/customer/customerApi.js";
import ArticleSearchSheet from "@/components/articleSearchSheet.js";
const fmtDate=(d)=> new Intl.DateTimeFormat('fr-FR',{day:'2-digit',month:'short',year:'numeric'}).format(d).replace(/\./g,''); const addDays=(d,days)=>{ const x=new Date(d); x.setDate(x.getDate()+days); return x; };
export default function NewInvoicePage(){
  const [state,setState]=useState({ number:1, date:new Date(), dueDays:8, client:null, selectedArticle:null, items:[], discount:0, notes:'' });
  const dateText=useMemo(()=>fmtDate(new Date(state.date)),[state.date]);
  const currentArticle = useMemo(() => state.selectedArticle, [state.selectedArticle])
  const currentClient = useMemo(() => state.client, [state.client]);
  const dueText=useMemo(()=>fmtDate(addDays(new Date(state.date), state.dueDays)),[state.date,state.dueDays]);
  const totals=useMemo(()=>{ const sub=state.items.reduce((s,it)=> s+(it.qty*it.price),0); const disc=Number(state.discount||0); const total=Math.max(0, sub-disc); return { sub, disc, total }; },[state.items,state.discount]);
  const pdfState={...state, dateText, dueText, subtotal:totals.sub, total:totals.total};
  const [clientOpen,setClientOpen]=useState(false);
  const [articleOpen, setArticleOpen] = useState(false)

  const [addProductItems, { isSuccess, error, data}] = useAddProductItemsMutation()
  const [ addCustomer, {isSuccess: isAddCustomerSuccess, error: errorAddCustomer, data: customerData} ] = useAddCustomerMutation()

  useEffect(() => {
    if (isSuccess){
      toast.success('Document line is add')
    }
    if (error){
      if ('data' in error) {
        console.log(error)
        toast.error(error.data.message)
      } else {
        console.log('An error occurred', error)
      }
    }
  }, [isSuccess, error]);

  useEffect(() => {
    if (isAddCustomerSuccess){
      toast.success('Customer is add successfully!')
    }
    if (errorAddCustomer){
      if ('data' in errorAddCustomer) {
        console.log(errorAddCustomer)
        toast.error(errorAddCustomer.data.message)
      } else {
        console.log('An error occurred', error)
      }
    }
  }, [isAddCustomerSuccess, errorAddCustomer]);

  function saveClientFromForm(){
    const name=document.getElementById('c-name').value.trim();
    if(!name) { alert('Le nom du client est requis.'); return; }

    const email=document.getElementById('c-email').value.trim();
    const address=document.getElementById('c-address').value.trim();
    const country=document.getElementById('c-country').value;

    const vat=document.getElementById('c-vat').value.trim();
    const clientData = { name, email, address, country, vat: parseInt(vat, 10) }
    setState(s=>({...s, client:{ name, email, address: address + (country? ', '+country:''), vat }}));
    const checkbox = document.getElementById('c-savebook')
    if (checkbox.checked){
      console.log({ ... clientData })
      void addCustomer({ ... clientData })
    }
    document.getElementById('sec-client')?.classList.remove('open');
  }
  function resetClientForm(){ ['c-name','c-email','c-address','c-vat'].forEach(id=>document.getElementById(id).value=''); document.getElementById('c-country').value='France'; }
  function addItem(){
    const name=document.getElementById('i-name').value.trim(); if(!name){ alert("Le nom de l'article est requis."); return; }
    const it={ name, desc:document.getElementById('i-desc').value.trim(), unit:document.getElementById('i-unit').value, qty:Number(document.getElementById('i-qty').value||0), price:Number(document.getElementById('i-price').value||0) };
    setState(s=>({...s, items:[...s.items, it]}));
    console.log(it)
    setState(s =>({...s, selectedArticle: null}))
    clearItemForm();
    document.getElementById('sec-item')?.classList.remove('open');
  }

  function saveAll() {
    console.log(state)
    void addProductItems(state)
  }
  function clearItemForm(){ document.getElementById('i-name').value=''; document.getElementById('i-desc').value=''; document.getElementById('i-unit').value='pièce'; document.getElementById('i-qty').value='1'; document.getElementById('i-price').value='0'; }
  function editItemAt(index, next){ if(next){ setState(s=>{ const items=s.items.slice(); items[index]={ ...items[index], ...next }; return { ...s, items }; }); } }
  function removeItemAt(index){ setState(s=>{ const items=s.items.slice(); items.splice(index,1); return { ...s, items }; }); }
  return (<>
    <div className="pagebar"><h1>Facture</h1><div className="spacer" /><button className="btn" onClick={saveAll}>Enregistrer</button><button className="btn primary">Finaliser</button></div>
    <div className="main-grid">
      <main><div className="card">
        <section className="section"><div className="row" id="sec-number">
          <div className="head" onClick={(e)=> e.currentTarget.parentElement.classList.toggle('open')}>
            <div className="left"><span className="plus">＋</span> Numéro de facture</div><div className="chip">#{state.number}</div>
          </div>
          <div className="body"><div className="rowgrid two">
            <div className="field"><label className="label">Numéro</label><input type="number" value={state.number} onChange={e=> setState(s=>({ ...s, number: Number(e.target.value||1) }))} /></div>
            <div className="field"><label className="label">Échéance (jours)</label><input type="number" value={state.dueDays} onChange={e=> setState(s=>({ ...s, dueDays: Number(e.target.value||0) }))} /></div>
          </div></div></div></section>
        <section className="section"><div className="row" id="sec-client">
          <div className="head" onClick={(e)=> e.currentTarget.parentElement.classList.toggle('open')}>
            <div className="left"><span className="plus">＋</span> Informations du client</div>
            <div className="chip" id="chip-client">{state.client?.name || 'Aucun client'}</div>
          </div>
          <div className="body">
            <div className="field"><label className="label">Nom</label>
              <div style={{display:'grid', gridTemplateColumns:'1fr auto', gap:'8px'}}>
                <input type="text" id="c-name" placeholder="" value={currentClient?.name || ''} />
                <button className="btn" onClick={()=> setClientOpen(true)}>🔎</button>
              </div>
            </div>
            <div className="field"><label className="label">E-mail</label><input type="email" id="c-email" placeholder="" value={currentClient?.email || ''} /></div>
            <div className="field"><label className="label">Adresse</label><textarea id="c-address" placeholder="" value={currentClient?.address || ''}></textarea></div>
            <div className="rowgrid two">
              <div className="field"><label className="label">Pays</label><select id="c-country" defaultValue="France"><option value="France">France</option><option>Belgique</option><option>Suisse</option><option>Luxembourg</option></select></div>
              <div className="field"><label className="label">N° TVA UE</label><input type="text" id="c-vat" placeholder="" value={currentClient?.vat || ''} /></div>
            </div>
            <label className="checkbox"><input type="checkbox" id="c-savebook" /> Enregistrer dans le répertoire des clients</label>
            <div className="btnline"><button className="btn blue" onClick={saveClientFromForm}>Enregistrer</button><button className="btn" onClick={resetClientForm}>Réinitialiser</button></div>
          </div></div></section>
        <section className="section" id="items-section">
          {state.items.length>0 && (<ItemsListComp items={state.items} onEdit={(idx,next)=>{ if(next){ editItemAt(idx,next); } }} onRemove={removeItemAt} />)}
          <div className="row" id="sec-item">
            <div className="head" onClick={(e)=> e.currentTarget.parentElement.classList.toggle('open')}>
              <div className="left"><span className="plus">＋</span> Ajouter article</div>
              <div className="chip"><span id="chip-items">{state.items.length} {state.items.length>1?'articles':'article'}</span></div>
            </div>
            <div className="body">

              <div className="field"><label className="label">Nom</label>
                <div style={{display: 'grid', gridTemplateColumns: '1fr auto', gap: '8px'}}>
                  {/*<input type="text" id="i-name" placeholder="par ex. Cappuccino"/>*/}
                  <input type="text" id="i-name" placeholder="par ex. Cappuccino" value={currentArticle?.name || ''}/>
                  <button className="btn" onClick={() => setArticleOpen(true)}>🔎</button>
                </div>

              </div>
              <div className="field">
                <label className="label">Description</label>
                <textarea id="i-desc" placeholder="par ex. origine, matériau, dimension" value={currentArticle?.description || ''}></textarea>
              </div>
              <div className="rowgrid three">
                <div className="field"><label className="label">Unité</label><select id="i-unit">
                  <option>pièce</option>
                  <option>heure</option>
                  <option>jour</option>
                  <option>kg</option>
                </select></div>
                <div className="field"><label className="label">Quantité</label><input type="number" id="i-qty" min="0"
                                                                                       step="0.01" defaultValue="1"/>
                </div>
                <div className="field">
                  <label className="label">Prix</label>
                  <input type="number" id="i-price" min="0" step="0.01" value={currentArticle?.net_unit_price || ''}/>
                </div>
              </div>
              <label className="checkbox"><input type="checkbox" id="i-savecat"/> Enregistrer dans la bibliothèque
                d'articles</label>
              <div className="btnline">
                <button className="btn blue" onClick={addItem}>Enregistrer</button>
                <button className="btn" onClick={clearItemForm}>Supprimer</button>
              </div>
            </div>
          </div>
          <div className="totals-card" id="totals-card">
            <div className="totals">
              <div><span className="k">Sous-total</span> <span className="v">{fmtEUR(totals.sub)}</span></div>
              <div><span className="k">Remise</span> <span className="v">{fmtEUR(state.discount)}</span> <span className="link" onClick={()=>{
              const val = prompt('Montant de la remise (en €) :', state.discount || 0); if(val===null) return;
              const parsed = Number(String(val).replace(',','.')); if(isNaN(parsed)||parsed<0){ alert('Montant invalide'); return; }
              setState(s=>({ ...s, discount: parsed }));
            }}>Ajouter</span></div>
            <div className="total"><span className="k">Montant TTC</span> <span className="v">{fmtEUR(totals.total)}</span></div>
          </div></div>
        </section>
        <section className="section"><div className="row" id="sec-notes">
          <div className="head" onClick={(e)=> e.currentTarget.parentElement.classList.toggle('open')}><div className="left">📝 Ajouter des remarques et des conditions</div></div>
          <div className="body">
            <div className="field"><label className="label">Remarques et conditions</label>
              <textarea id="n-text" placeholder="Saisissez les conditions, les instructions de paiement ou toute autre remarque supplémentaire" defaultValue={state.notes} onChange={e=> setState(s=>({ ...s, notes: e.target.value }))} />
            </div>
            <label className="checkbox"><input type="checkbox" id="n-default" /> Enregistrer comme conditions générales par défaut</label>
            <div className="btnline"><button className="btn blue" onClick={()=>{ const v=document.getElementById('n-text').value.trim(); setState(s=>({ ...s, notes: v })); document.getElementById('sec-notes').classList.remove('open'); }}>Enregistrer</button><button className="btn" onClick={()=>{ document.getElementById('n-text').value=''; setState(s=>({ ...s, notes:'' })); }}>Supprimer</button></div>
          </div></div></section>
      </div></main>
      <aside className="preview">
        <PdfPreview state={pdfState} />
        <div className="card" style={{padding:'12px'}}>
          <div className="cell"><div>💳</div><div><b>Sélectionnez les moyens de paiement</b><br /><small>Paiement en ligne · Virement bancaire</small></div></div>
          <div className="cell" style={{marginTop:8}}><div>⚙️</div><div><b>Modifier les options du document</b><br /><small>Format du prix · Langue</small></div></div>
          <div className="cell" style={{marginTop:8}}><div>📎</div><div><b>Pièces jointes</b><br /><small>0 fichiers</small></div></div>
        </div>
      </aside>
    </div>
    <PdfModal />
    <ClientSearchSheet open={clientOpen} onClose={()=> setClientOpen(false)} onPick={(c)=>{
      setState(s=>({ ...s, client:{ name:c.name, email:c.email, address:[c.addr_line1, c.addr_line2, (c.postal_code && c.city)?(c.postal_code+' '+c.city):'', c.country_code].filter(Boolean).join(', '), vat:c.vat_number || '' } }));
    }} />
    <ArticleSearchSheet open={articleOpen} onClose={()=> setArticleOpen(false)} onPick={(art)=>{
      console.log(art)
      setState(s=>({ ...s, selectedArticle:{ name:art.name, description:art.description,  net_unit_price:art.net_unit_price } }));
    }} />
  </>);
}
