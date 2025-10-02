'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import toast from "react-hot-toast";
import {useGetAllCustomerQuery, useSearchCustomerMutation} from "@/redux/features/customer/customerApi.js";
export default function ClientSearchSheet({ open, onClose, onPick }){
  const [q,setQ]=useState('');
  const [items,setItems]=useState([]);
  const [isRun, setIsRun] = useState(false)

  const[searchCustomer, {data,isSuccess, error}] = useSearchCustomerMutation()

  useEffect(()=>{
    if(!open) return;
    if(isRun === false){
      console.log('length satisfied', isRun)
      searchCustomer(q)
      setIsRun((pre) => true)
    }
    if(isSuccess){
      console.log('data satisfied', data)
      setItems(data.result||[])
      setIsRun((pre) => false)
      return
    }
    if (error){
      console.log('error satisfied')
      if ('data' in error) {
        console.log(error)
        toast.error(error.data.message)
      } else {
        console.log('An error occurred', error)
      }
    }
    },[open,q, isSuccess, error]);
  return (
      <div
          className={`sheet ${open ? 'open':''}`}
      >
        <div className="mask" onClick={onClose}></div>
        <div className="panel">
          <header>Rechercher un client</header>
          <div style={{padding:'12px'}}>
            <input
                value={q}
                onChange={e=>setQ(e.target.value)}
                placeholder="Nom, email…"
                style={{width:'100%',padding:'10px 12px',border:'1px solid var(--border)',borderRadius:'12px'}}/>
          </div>
          <div className="body">
            {
              items.map(c=>(
                  <div key={c.id} className="item"><div>
                    <div style={{fontWeight:600}}>{c.name}</div>
                    <div style={{color:'var(--muted)',fontSize:12}}>
                      {c.email||'—'}
                    </div>
                  </div>
                    <div>
                      <button
                          className="btn"
                          onClick={()=>{
                            onPick&&onPick(c);
                            onClose&&onClose(); }}>
                        Sélectionner
                      </button>
                    </div>
                  </div>))}
            {
              items.length===0 && <div style={{color:'var(--muted)'}}>
                  Aucun résultat<
                  /div>}
          </div>
        </div>
      </div>)
}
