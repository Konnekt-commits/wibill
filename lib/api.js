export const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4000/api/v1';
const DEMO_TOKEN = process.env.NEXT_PUBLIC_DEMO_TOKEN || 'demo';
export async function api(path, opts={}){
  const res = await fetch(`${API_BASE}${path}`,{
    ...opts,
    headers:{'Content-Type':'application/json','Authorization':`Bearer ${DEMO_TOKEN}`,...(opts.headers||{})},
    cache:'no-store'
  });
  if(!res.ok){const text=await res.text();throw new Error(`API ${res.status}: ${text}`);} return res.json();
}