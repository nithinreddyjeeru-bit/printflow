'use client';
import {useState} from 'react';
import {useData,Loading,Notice,send,Status} from './ui';
import {money,plans} from '@/lib/brand';

export function Admin({section=''}:{section?:string}){
 const{data,error,reload}=useData('admin',10000);
 const[message,setMessage]=useState('');
 async function act(path:string,d:unknown){
  try{await send(path,d);setMessage('Saved.');await reload();}
  catch(e){setMessage((e as Error).message);}
 }
 if(!data)return <Loading error={error}/>;

 return (
  <div className="dashboard-layout">
   <aside className="sidebar">
    <span className="eyebrow">MECHEEN ADMINISTRATION</span>
    {['','shops','owners','subscriptions','billing','analytics','storage','support','audit','settings'].map(p=>(
     <a className={section===p?'active':''} href={'/admin/'+p} key={p}>{p||'Overview'}</a>
    ))}
   </aside>

   <section className="workspace">
    <div className="workspace-heading">
     <div>
      <span className="eyebrow">SAAS CONTROL</span>
      <h1 style={{textTransform:'capitalize'}}>{section||'Platform overview'}</h1>
     </div>
    </div>
    <Notice>{message}</Notice>

    <div className="metrics">
     <article><span>Registered shops</span><strong>{data.shops.length}</strong><small>Active & trial tenants</small></article>
     <article><span>Platform orders</span><strong>{data.orders.count}</strong><small>Total print requests</small></article>
     <article><span>Subscription receipts</span><strong>{money(data.billing.reduce((sum:number,b:any)=>sum+b.amount,0))}</strong><small>Verified MECHEEN billing</small></article>
     <article><span>Stored documents</span><strong>{data.storage.count}</strong><small>{(data.storage.bytes/1048576).toFixed(2)} MB on disk</small></article>
    </div>

    {['','shops','subscriptions'].includes(section)&&(
     <div className="panel">
      <span className="eyebrow">TENANT MANAGEMENT</span>
      <h2>Shop access & subscriptions</h2>
      {data.shops.map((s:any)=>(
       <article className="order-document" key={s.id}>
        <div className="actions" style={{marginTop:0}}>
         <div>
          <h3>{s.name}</h3>
          <p>{s.slug} · <span className="pref-chip" style={{display:'inline-flex'}}>{s.plan}</span> · Trial ends {new Date(s.trial_end).toLocaleDateString('en-IN')}</p>
         </div>
         <Status value={s.status}/>
         <Status value={s.subscription}/>
         <button className="btn secondary sm" onClick={()=>act('admin/shop',{id:s.id,status:s.status==='active'?'suspended':'active'})}>
          {s.status==='active'?'Suspend':'Reactivate'} shop
         </button>
        </div>
        <form className="search-row" style={{marginBottom:0}} onSubmit={e=>{
         e.preventDefault();
         const values=Object.fromEntries(new FormData(e.currentTarget));
         void act('admin/shop',{id:s.id,...values});
        }}>
         <select name="plan" aria-label="Subscription plan">
          {plans.map(p=><option value={p.id} key={p.id}>{p.name} · ₹{p.price}</option>)}
         </select>
         <input name="reference" placeholder="Verified subscription payment reference" aria-label="Payment reference" required/>
         <button className="btn sm">Activate 30 days</button>
        </form>
       </article>
      ))}
      {!data.shops.length&&<p className="muted">No registered shops yet.</p>}
     </div>
    )}

    {['billing','analytics'].includes(section)&&(
     <div className="panel">
      <span className="eyebrow">SUBSCRIPTION LEDGER</span>
      <h2>Recorded subscription revenue</h2>
      <p className="muted">These receipts are MECHEEN subscription payments, separate from shop printing revenue.</p>
      {data.billing.map((b:any)=>(
       <div className="order-document" key={b.id}>
        <strong>{money(b.amount)}</strong>
        <p>{new Date(b.created).toLocaleDateString('en-IN')} · Ref: {b.reference}</p>
       </div>
      ))}
      {!data.billing.length&&<p className="muted">No verified subscription payments.</p>}
     </div>
    )}

    {section==='owners'&&(
     <div className="panel">
      <span className="eyebrow">ACCOUNTS</span>
      <h2>Registered owners</h2>
      {data.owners.map((o:any)=>(
       <div className="order-document" key={o.id}>
        <strong>{o.name}</strong>
        <p>{o.email}</p>
       </div>
      ))}
     </div>
    )}

    {section==='support'&&(
     <div className="panel">
      <span className="eyebrow">INBOX</span>
      <h2>Support inbox</h2>
      {data.support.map((t:any)=>(
       <article className="order-document" key={t.id}>
        <div className="actions" style={{marginTop:0}}>
         <h3>{t.subject}</h3>
         <Status value={t.status}/>
        </div>
        <p>{t.name} · {t.email}</p>
        <p>{t.message}</p>
        <form onSubmit={e=>{
         e.preventDefault();
         void act('admin/support',{id:t.id,...Object.fromEntries(new FormData(e.currentTarget))});
        }}>
         <div className="form-grid">
          <select name="status" defaultValue={t.status} aria-label="Ticket status">
           {['Open','In Progress','Waiting for Response','Resolved','Closed'].map(s=><option key={s}>{s}</option>)}
          </select>
         </div>
         <textarea name="reply" placeholder="Reply (visible to signed-in request author)" style={{marginTop:10}}/>
         <div className="actions"><button className="btn sm">Update ticket</button></div>
        </form>
       </article>
      ))}
     </div>
    )}

    {section==='storage'&&(
     <div className="panel">
      <span className="eyebrow">RETENTION WORKER</span>
      <h2>Private document storage</h2>
      <p>{(data.storage.bytes/1048576).toFixed(2)} MB currently stored. Administrator document downloads are not available.</p>
      <div className="pref-chips" style={{margin:'12px 0'}}>
       {data.cleanup.map((c:any)=><span className="pref-chip" key={c.result}>{c.result}: {c.count}</span>)}
      </div>
      <button className="btn" onClick={()=>act('admin/cleanup',{})}>Run eligible cleanup now</button>
      <p className="muted" style={{marginTop:12}}>Automatic cleanup runs every minute while this server is running. Failed deletions are retried.</p>
     </div>
    )}

    {section==='audit'&&(
     <div className="panel table-scroll">
      <span className="eyebrow">SECURITY LOG</span>
      <h2>Audit events</h2>
      <table>
       <thead><tr><th>When</th><th>Action</th><th>Actor</th><th>Target</th></tr></thead>
       <tbody>
        {data.audit.map((a:any)=>(
         <tr key={a.id}><td>{a.created}</td><td><Status value={a.action}/></td><td>{a.actor.slice(0,8)}</td><td>{a.target.slice(0,8)}</td></tr>
        ))}
       </tbody>
      </table>
     </div>
    )}

    {section==='settings'&&(
     <div className="panel">
      <span className="eyebrow">ENVIRONMENT</span>
      <h2>Local pilot configuration</h2>
      <p>Branding: <code>lib/brand.ts</code>. Public URL and data directory: server environment. Supabase, automated billing and external notifications are disabled.</p>
      <p className="muted">Plan entitlement editing and public production deployment are deferred.</p>
     </div>
    )}
   </section>
  </div>
 );
}
