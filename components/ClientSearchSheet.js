'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
export default function ClientSearchSheet({ open, onClose, onPick }){
  const [q,setQ]=useState(''); const [items,setItems]=useState([]);
  useEffect(()=>{ if(!open) return; (async()=>{ try{ const res=await api(`/customers?q=${encodeURIComponent(q)}`); setItems(res.items||[]);}catch(e){console.error(e);} })(); },[open,q]);
  return (<div className={\`sheet ${open ? 'open':''}\`}>
    <div className=\"mask\" onClick={onClose}></div>
    <div className=\"panel\">
      <header>Rechercher un client</header>
      <div style={{padding:'12px'}}><input value={q} onChange={e=>setQ(e.target.value)} placeholder=\"Nom, email…\" style={{width:'100%',padding:'10px 12px',border:'1px solid var(--border)',borderRadius:'12px'}}/></div>
      <div className=\"body\">{items.map(c=>(<div key={c.id} className=\"item\"><div><div style={{fontWeight:600}}>{c.name}</div><div style={{color:'var(--muted)',fontSize:12}}>{c.email||'—'}</div></div><div><button className=\"btn\" onClick={()=>{ onPick&&onPick(c); onClose&&onClose(); }}>Sélectionner</button></div></div>))}
        {items.length===0 && <div style={{color:'var(--muted)'}}>Aucun résultat</div>}
      </div></div></div>);
}