'use client';
import { useState } from 'react';
export default function ItemsList({ items, onEdit, onRemove }){
  const [openIndex,setOpenIndex]=useState(-1);
  return (<div className=\"row items-list\">
    <div className=\"head-row\"><span className=\"muted\">{items.length} {items.length>1? 'articles':'article'} • 0% HT</span>
      <span className=\"price\">{fmtEUR(items.reduce((s,it)=>s+(it.qty*it.price),0))}</span></div>
    <div>{items.map((it,idx)=>{ const open=openIndex===idx; return (<div key={idx}>
      <div className=\"line\" onClick={()=> setOpenIndex(open? -1 : idx)}>
        <div><div className=\"title\">{it.name}</div><div className=\"meta\">{it.qty}× {fmtEUR(it.price)} · 0% HT</div></div>
        <div className=\"actions\"><div className=\"price\">{fmtEUR(it.qty*it.price)}</div>
          <button className=\"btn\" onClick={(e)=>{e.stopPropagation(); onEdit&&onEdit(idx); setOpenIndex(idx);}}>Modifier</button>
          <button className=\"btn red\" onClick={(e)=>{e.stopPropagation(); onRemove&&onRemove(idx);}}>🗑️ Supprimer</button></div>
      </div>
      {open && <div className=\"inline-editor\"><InlineEditor item={it} onSubmit={(next)=>{ onEdit&&onEdit(idx,next); setOpenIndex(-1); }} /></div>}
    </div>); })}</div></div>);
}
function fmtEUR(n){ return new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(Number(n||0)); }
function InlineEditor({ item, onSubmit }){
  const [name,setName]=useState(item.name||''); const [desc,setDesc]=useState(item.desc||''); const [unit,setUnit]=useState(item.unit||'pièce'); const [qty,setQty]=useState(item.qty||1); const [price,setPrice]=useState(item.price||0);
  return (<div>
    <div className=\"field\"><label className=\"label\">Nom</label><input value={name} onChange={e=>setName(e.target.value)} /></div>
    <div className=\"field\"><label className=\"label\">Description</label><textarea value={desc} onChange={e=>setDesc(e.target.value)} /></div>
    <div className=\"rowgrid three\"><div className=\"field\"><label className=\"label\">Unité</label><select value={unit} onChange={e=>setUnit(e.target.value)}><option>pièce</option><option>heure</option><option>jour</option><option>kg</option></select></div>
      <div className=\"field\"><label className=\"label\">Quantité</label><input type=\"number\" value={qty} onChange={e=>setQty(Number(e.target.value))} /></div>
      <div className=\"field\"><label className=\"label\">Prix</label><input type=\"number\" value={price} onChange={e=>setPrice(Number(e.target.value))} /></div></div>
    <div className=\"btnline\"><button className=\"btn blue\" onClick={()=> onSubmit && onSubmit({ name, desc, unit, qty, price })}>Mettre à jour</button></div></div>);
}