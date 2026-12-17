'use client';
import {useEffect,useState} from 'react';
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer,CartesianGrid} from 'recharts';
import {money,brand,plans} from '@/lib/brand';
import {transitions} from '@/lib/pricing';
import {api,send,useData,Loading,Notice,Status,Field,PreferenceChips,OrderStepper,downloadText} from './ui';
import {RatesFields,SettingsFields} from './Onboarding';
import {Preview} from './Customer';
import {Contact} from './Info';

const nav:[string,string,string][]=[
 ['','Overview','M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],
 ['orders','Live orders','M4 6h16M4 12h16M4 18h10'],
 ['queue','Print queue','M4 4h5v16H4zM10 4h5v12h-5zM16 4h4v8h-4z'],
 ['history','Order history','M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0z'],
 ['pricing','Services & pricing','M7 7h10M7 12h6m-2 9l-7-7V5a2 2 0 0 1 2-2h9l7 7-9 9z'],
 ['payments','Payments','M3 7h18v10H3zM3 10h18'],
 ['revenue','Revenue','M4 20h16M7 16V10M12 16V6M17 16v-3'],
 ['qr','QR centre','M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3h-3zM17 17h3v3h-3z'],
 ['team','Team','M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8m11 10v-2a4 4 0 0 0-3-3.87m-4-12a4 4 0 0 1 0 7.75'],
 ['subscription','Subscription','M12 2l3 6 6.5.9-4.7 4.6 1.1 6.5L12 17l-5.9 3 1.1-6.5L2.5 8.9 9 8z'],
 ['settings','Settings','M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm7.4-3a7.5 7.5 0 0 0-.1-1l2-1.5-2-3.4-2.4 1a7.4 7.4 0 0 0-1.7-1l-.4-2.5h-4l-.4 2.5a7.4 7.4 0 0 0-1.7 1l-2.4-1-2 3.4 2 1.5a7.5 7.5 0 0 0 0 2l-2 1.5 2 3.4 2.4-1a7.4 7.4 0 0 0 1.7 1l.4 2.5h4l.4-2.5a7.4 7.4 0 0 0 1.7-1l2.4 1 2-3.4-2-1.5c.1-.3.1-.7.1-1z'],
 ['support','Help & support','M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z']
];

function NavIcon({d}:{d:string}){
 return (
  <svg className="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
   <path d={d}/>
  </svg>
 );
}

export function Dashboard({route}:{route:string[]}){
 const{data:me,error}=useData('auth/me');
 const[sid,setSid]=useState('');
 useEffect(()=>{if(me?.shops?.length)setSid(me.shops[0].id);},[me]);
 if(!me)return <Loading error={error}/>;
 if(!me.shops.length){
  return (
   <section className="panel panel-lime">
    <span className="eyebrow">SHOP ONBOARDING</span>
    <h1>Your print shop starts here.</h1>
    <p>Set up your business details, services and printing rates to launch your customer QR portal.</p>
    <a className="btn dark" href="/onboarding">Set up shop →</a>
   </section>
  );
 }
 return (
  <div className="dashboard-layout">
   <aside className="sidebar">
    <span className="eyebrow">YOUR WORKSPACE</span>
    <select aria-label="Choose shop" value={sid} onChange={e=>setSid(e.target.value)}>
     {me.shops.map((s:any)=><option key={s.id} value={s.id}>{s.name}</option>)}
    </select>
    {nav.map(([slug,title,icon])=>(
     <a className={(route[1]||'')===slug?'active':''} key={slug} href={'/dashboard/'+slug}>
      <NavIcon d={icon}/>
      <span>{title}</span>
     </a>
    ))}
   </aside>
   {sid&&<DashboardContent sid={sid} section={route[1]||''} orderId={route[2]}/>}
  </div>
 );
}

function DashboardContent({sid,section,orderId}:{sid:string;section:string;orderId?:string}){
 const{data:shop,error}=useData('shops/'+sid);
 const{data:orders,error:ordersError,reload}=useData('shops/'+sid+'/orders',5000);
 const[filter,setFilter]=useState('');
 const[query,setQuery]=useState('');
 const[from,setFrom]=useState('');
 const[to,setTo]=useState('');

 if(!shop||!orders)return <Loading error={error||ordersError}/>;
 if(section==='orders'&&orderId)return <OrderDetail oid={orderId} role={shop.role}/>;
 if(section==='pricing'||section==='services'||section==='settings')return <ShopEditor shop={shop} settings={section==='settings'}/>;
 if(section==='qr')return <QrCentre shop={shop}/>;
 if(section==='team')return <Team shop={shop}/>;
 if(section==='support')return <section><Contact/><SupportHistory/></section>;
 if(section==='subscription'){
  const activePlan=plans.find(p=>p.id===shop.plan);
  return (
   <section className="panel">
    <span className="eyebrow">YOUR SUBSCRIPTION</span>
    <h1>{activePlan?.name} plan</h1>
    <div className="actions">
     <Status value={shop.subscription}/>
     {activePlan&&<span className="pref-chip">₹{activePlan.price} / month · up to {activePlan.staff} staff</span>}
    </div>
    <div className="form-section" style={{marginTop:16}}>
     <p><strong>Trial ends:</strong> {new Date(shop.trial_end).toLocaleDateString('en-IN')}</p>
     {shop.renewal&&<p><strong>Paid access through:</strong> {new Date(shop.renewal).toLocaleDateString('en-IN')}</p>}
     <p className="muted">No automatic charges. Contact the platform administrator to renew. A verified subscription payment activates 30 days of access.</p>
    </div>
    <a href="/dashboard/support" className="btn">Request renewal →</a>
   </section>
  );
 }
 if(['branches','customers','notifications'].includes(section)){
  return (
   <section className="panel">
    <span className="eyebrow">PLANNED WORKSPACE</span>
    <h1>{section}</h1>
    <p>This advanced workspace is planned. Live order updates are available in the print queue.</p>
    <a className="btn" href="/dashboard/queue">Open queue →</a>
   </section>
  );
 }

 const filtered=orders.filter((o:any)=>
  (!filter||o.status===filter)&&
  (!query||('PF-'+String(o.number).padStart(4,'0')+' '+o.customer).toLowerCase().includes(query.toLowerCase()))&&
  (!from||o.created.slice(0,10)>=from)&&
  (!to||o.created.slice(0,10)<=to)&&
  (!(section==='history')||['Completed','Cancelled','Rejected'].includes(o.status))
 );
 const revenue=filtered.filter((o:any)=>o.payment==='Paid').reduce((s:number,o:any)=>s+o.total,0);
 const pending=filtered.filter((o:any)=>!['Completed','Cancelled','Rejected'].includes(o.status));
 const outstanding=filtered.filter((o:any)=>o.payment!=='Paid'&&!['Cancelled','Rejected'].includes(o.status)).reduce((s:number,o:any)=>s+o.total,0);
 const chart=Array.from({length:7},(_,i)=>{
  const date=new Date(Date.now()-(6-i)*86400000).toISOString().slice(0,10);
  return {day:date.slice(5),revenue:orders.filter((o:any)=>o.paymentRecord?.created.slice(0,10)===date).reduce((s:number,o:any)=>s+o.total/100,0)};
 });

 return (
  <section className="workspace">
   <div className="workspace-heading">
    <div>
     <span className="eyebrow">{shop.name} / WORKSPACE</span>
     <h1>{nav.find(x=>x[0]===section)?.[1]||'Overview'}</h1>
    </div>
    <div className="actions" style={{margin:0}}>
     <a className="btn secondary sm" href="/dashboard/qr">Shop QR</a>
     <a className="btn secondary sm" href={'/s/'+shop.slug}>Customer portal ↗</a>
    </div>
   </div>

   <div className="metrics">
    <article>
     <span>Orders</span>
     <strong>{filtered.length}</strong>
     <small>Matching current filter</small>
    </article>
    <article>
     <span>Active requests</span>
     <strong>{pending.length}</strong>
     <small>Awaiting print or pickup</small>
    </article>
    {['owner','manager'].includes(shop.role)&&(
     <>
      <article>
       <span>Verified revenue</span>
       <strong>{money(revenue)}</strong>
       <small>Paid orders in view</small>
      </article>
      <article>
       <span>Outstanding</span>
       <strong>{money(outstanding)}</strong>
       <small>Unpaid active orders</small>
      </article>
     </>
    )}
   </div>

   {['','revenue'].includes(section)&&['owner','manager'].includes(shop.role)&&(
    <div className="panel">
     <div className="panel-head">
      <div>
       <span className="eyebrow">REVENUE SNAPSHOT</span>
       <h2>Verified revenue · last 7 days</h2>
      </div>
      <span className="pref-chip">INR (₹)</span>
     </div>
     <div style={{height:240,width:'100%',minWidth:0}}>
      <ResponsiveContainer width="100%" height="100%">
       <BarChart data={chart}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0e5"/>
        <XAxis dataKey="day" tick={{fontSize:11,fill:'#6c745f'}} axisLine={false} tickLine={false}/>
        <YAxis tick={{fontSize:11,fill:'#6c745f'}} axisLine={false} tickLine={false}/>
        <Tooltip formatter={v=>'₹'+v} contentStyle={{borderRadius:12,border:'1px solid #dfe5d4',boxShadow:'0 8px 24px rgba(0,0,0,0.08)'}}/>
        <Bar dataKey="revenue" fill="#a8df36" radius={[8,8,0,0]}/>
       </BarChart>
      </ResponsiveContainer>
     </div>
     <p className="muted" style={{marginBottom:0}}>Actual verified payments only. Revenue is not profit.</p>
    </div>
   )}

   <div className="panel">
    <div className="filters">
     <input aria-label="Search orders" placeholder="Search PF-0001 or customer nickname" value={query} onChange={e=>setQuery(e.target.value)}/>
     <select aria-label="Filter status" value={filter} onChange={e=>setFilter(e.target.value)}>
      <option value="">All statuses</option>
      {Object.keys(transitions).map(s=><option key={s}>{s}</option>)}
     </select>
     <input aria-label="From date" type="date" value={from} onChange={e=>setFrom(e.target.value)}/>
     <input aria-label="To date" type="date" value={to} onChange={e=>setTo(e.target.value)}/>
     <button className="btn secondary" onClick={()=>{
      const lines=[['Order','Created','Status','Payment','Amount INR'],...filtered.map((o:any)=>['PF-'+o.number,o.created,o.status,o.payment,(o.total/100).toFixed(2)])];
      downloadText(lines.map(row=>row.map((x:any)=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\n'),'orders.csv');
     }}>Export CSV</button>
    </div>

    {!filtered.length?(
     <div className="empty-state">
      <span>✦</span>
      <h2>Your desk is clear.</h2>
      <p>Share your shop QR to receive the first printing request.</p>
      <a className="btn" href="/dashboard/qr">Open QR centre →</a>
     </div>
    ):section==='queue'?(
     <div className="kanban">
      {['Submitted','Accepted','In Queue','Printing','Ready','Completed'].map(status=>{
       const items=filtered.filter((o:any)=>o.status===status);
       return (
        <div key={status}>
         <div className="kanban-head">
          <h3>{status}</h3>
          <span className="kanban-count">{items.length}</span>
         </div>
         {items.map((o:any)=>(
          <a className="queue-item" href={'/dashboard/orders/'+o.id} key={o.id}>
           <strong>PF-{String(o.number).padStart(4,'0')}</strong>
           <p>{o.customer||'Guest'} · {o.documents.length} {o.documents.length===1?'file':'files'}</p>
           <b>{money(o.total)}</b>
          </a>
         ))}
         {!items.length&&<p className="queue-empty">No orders</p>}
        </div>
       );
      })}
     </div>
    ):(
     <div className="table-scroll">
      <table>
       <thead>
        <tr><th>Order</th><th>Customer</th><th>Files</th><th>Submitted</th><th>Status</th><th>Payment</th><th>Total</th></tr>
       </thead>
       <tbody>
        {filtered.map((o:any)=>(
         <tr key={o.id}>
          <td><a href={'/dashboard/orders/'+o.id}>PF-{String(o.number).padStart(4,'0')}</a></td>
          <td>{o.customer||'Guest'}</td>
          <td>{o.documents.length}</td>
          <td>{new Date(o.created).toLocaleString('en-IN')}</td>
          <td><Status value={o.status}/></td>
          <td><Status value={o.payment}/></td>
          <td><strong>{money(o.total)}</strong></td>
         </tr>
        ))}
       </tbody>
      </table>
     </div>
    )}
   </div>

   <div className="actions">
    <span className="muted">Updates every 5 seconds.</span>
    <button className="text-button" onClick={()=>reload()}>Refresh now</button>
   </div>
  </section>
 );
}

function OrderDetail({oid,role}:{oid:string;role:string}){
 const{data:o,error,reload}=useData('orders/'+oid,5000);
 const[message,setMessage]=useState('');
 const[reason,setReason]=useState('');
 const[method,setMethod]=useState('cash');
 const[reference,setReference]=useState('');
 const[verified,setVerified]=useState(false);
 const[preview,setPreview]=useState<any>(null);
 const[jobs,setJobs]=useState<Record<string,string>>({});
 const[busy,setBusy]=useState(false);

 async function act(fn:()=>Promise<void>){
  setBusy(true);
  setMessage('');
  try{await fn();await reload();}
  catch(e){setMessage((e as Error).message);}
  finally{setBusy(false);}
 }

 if(!o)return <Loading error={error}/>;
 const process=['owner','manager','operator'].includes(role);
 const pay=['owner','manager','cashier'].includes(role);

 return (
  <section className="workspace">
   <a className="order-back" href="/dashboard/orders">← Back to orders</a>
   <h1>PF-{String(o.number).padStart(4,'0')}</h1>
   <Status value={o.status}/>
   <Status value={o.payment}/>
   <p>{o.customer||'Guest'} · <strong>{money(o.total)}</strong> · {o.documents.length} {o.documents.length===1?'document':'documents'}</p>

   <OrderStepper status={o.status}/>

   {o.instructions&&<p className="notice"><strong>Customer instructions:</strong> {o.instructions}</p>}
   <Notice tone="error">{message}</Notice>

   <div className="panel">
    <div className="panel-head">
     <div>
      <span className="eyebrow">OPERATOR CHECKLIST</span>
      <h2>Documents & printing</h2>
     </div>
    </div>
    {o.documents.map((d:any)=>{
     const docJobs=o.printJobs.filter((j:any)=>j.file_id===d.id);
     const isImg=d.mime&&d.mime.startsWith('image/');
     return (
      <article className="order-document" key={d.id}>
       <div className="document-card-head" style={{marginBottom:8}}>
        <span className={'file-type-pill'+(isImg?' img':'')}>{isImg?'IMG':'PDF'}</span>
        <h3>{d.name}</h3>
       </div>
       <PreferenceChips preferences={d.preferences} pages={d.pages}/>
       {d.deleted?<Notice>Document deleted under the retention policy.</Notice>:process&&(
        <div className="actions">
         <button className="btn secondary sm" onClick={()=>setPreview(d)}>Preview</button>
         <button className="btn secondary sm" disabled={o.status!=='Printing'||busy} onClick={()=>act(async()=>{
          const job=await send('orders/'+o.id+'/print',{fileId:d.id});
          setJobs({...jobs,[d.id]:job.id});
          setPreview(d);
         })}>Start print attempt</button>
         {jobs[d.id]&&(
          <>
           <button className="btn sm" disabled={busy} onClick={()=>act(async()=>{
            await send('orders/'+o.id+'/print',{fileId:d.id,jobId:jobs[d.id],result:'succeeded'});
            setJobs({...jobs,[d.id]:''});
           })}>Confirm physical print succeeded</button>
           <button className="btn secondary sm" disabled={busy} onClick={()=>act(async()=>{
            await send('orders/'+o.id+'/print',{fileId:d.id,jobId:jobs[d.id],result:'failed'});
            setJobs({...jobs,[d.id]:''});
           })}>Print failed</button>
          </>
         )}
        </div>
       )}
       <div className="actions" style={{margin:'6px 0 0'}}>
        {docJobs.length?docJobs.map((j:any,idx:number)=><Status key={idx} value={j.result}/>):<span className="muted">No print attempts recorded</span>}
       </div>
      </article>
     );
    })}
    <Notice>Open the document using the preview’s browser-print link. Select the physical printer and verify every requested setting. Closing a print dialog never marks a document as printed.</Notice>
   </div>

   {process&&(
    <div className="panel">
     <span className="eyebrow">WORKFLOW TRANSITION</span>
     <h2>Update order</h2>
     <Field label="Reason (required for rejection, cancellation, hold or failure)">
      <input value={reason} placeholder="Optional for normal progress; required for hold/cancel/reject" onChange={e=>setReason(e.target.value)}/>
     </Field>
     <div className="actions">
      {transitions[o.status]?.map(status=>(
       <button className={'btn '+(status==='Ready'||status==='Completed'?'':'secondary')} key={status} disabled={busy} onClick={()=>act(async()=>{
        await send('orders/'+o.id+'/status',{status,version:o.version,reason});
       })}>{status}</button>
      ))}
      {!transitions[o.status]?.length&&<span className="muted">Order is in a final state.</span>}
     </div>
    </div>
   )}

   {pay&&o.payment!=='Paid'&&(
    <div className="panel">
     <span className="eyebrow">COUNTER VERIFICATION</span>
     <h2>Verify payment · {money(o.total)}</h2>
     <div className="form-grid">
      <Field label="Payment method">
       <select value={method} onChange={e=>setMethod(e.target.value)}>
        <option value="cash">Cash</option>
        <option value="upi">UPI</option>
       </select>
      </Field>
      <Field label="Transaction reference (required for UPI)">
       <input value={reference} placeholder={method==='upi'?'UPI ref / UTR number':'Optional receipt note'} onChange={e=>setReference(e.target.value)}/>
      </Field>
     </div>
     <label className="check">
      <input type="checkbox" checked={verified} onChange={e=>setVerified(e.target.checked)}/>
      I independently verified that the full payment was received.
     </label>
     <div className="actions">
      <button className="btn" disabled={!verified||busy} onClick={()=>act(async()=>{
       await send('orders/'+o.id+'/payment',{method,reference,confirmed:true});
      })}>Record verified payment</button>
     </div>
    </div>
   )}

   {o.paymentRecord&&(
    <div className="panel">
     <span className="eyebrow">PAYMENT VERIFIED</span>
     <h2>Payment receipt</h2>
     <div className="receipt-banner">
      PF-{String(o.number).padStart(4,'0')} · <strong>{money(o.total)}</strong> · {o.paymentRecord.method.toUpperCase()}
      {o.paymentRecord.reference?` · Ref: ${o.paymentRecord.reference}`:''}
     </div>
     <button className="btn secondary" onClick={()=>window.print()}>Print / save receipt</button>
    </div>
   )}

   <div className="panel">
    <span className="eyebrow">AUDIT TRAIL</span>
    <h2>Order history</h2>
    <ol className="timeline">
     {o.history.map((h:any,i:number)=>(
      <li key={i}>
       <strong>{h.status}</strong>
       <span>{new Date(h.created).toLocaleString('en-IN')}</span>
       {h.reason&&<p>{h.reason}</p>}
      </li>
     ))}
    </ol>
   </div>
   {preview&&<Preview file={preview} close={()=>setPreview(null)}/>}
  </section>
 );
}

function ShopEditor({shop,settings}:{shop:any;settings:boolean}){
 const[value,setValue]=useState(settings?shop.settings:shop.rates);
 const[message,setMessage]=useState('');
 const[isError,setIsError]=useState(false);
 if(shop.role!=='owner')return <Notice>Only the shop owner can change these settings.</Notice>;
 return (
  <section className="panel">
   <span className="eyebrow">{shop.name} / CONFIGURATION</span>
   <h1>{settings?'Shop settings':'Services & pricing'}</h1>
   {settings?<SettingsFields settings={value} setSettings={setValue}/>:<RatesFields rates={value} setRates={setValue}/>}
   <Notice tone={isError?'error':'success'}>{message}</Notice>
   <button className="btn" onClick={async()=>{
    setIsError(false);
    try{
     await send('shops/'+shop.id+'/'+(settings?'settings':'pricing'),value,undefined,'PUT');
     setMessage('Saved. Historical order prices remain unchanged.');
    }catch(e){
     setIsError(true);
     setMessage((e as Error).message);
    }
   }}>Save changes</button>
  </section>
 );
}

function QrCentre({shop}:{shop:any}){
 const{data,error}=useData('shops/'+shop.id+'/qr');
 const[message,setMessage]=useState('');
 if(!data)return <Loading error={error}/>;
 return (
  <section className="panel qr-poster">
   <span className="eyebrow">{shop.name}</span>
   <h1>SCAN. UPLOAD. PRINT.</h1>
   <div className="qr-frame">
    <img src={data.image} width={280} height={280} alt={'QR code for '+shop.name}/>
   </div>
   <div>
    <ol>
     <li>Scan this QR code with your phone camera.</li>
     <li>Upload your PDF or image documents.</li>
     <li>Select your printing preferences & price.</li>
     <li>Track live status and collect your prints.</li>
    </ol>
   </div>
   <div className="qr-url-pill">{data.url}</div>
   <p className="muted">Powered by {brand.name} by {brand.company}</p>
   <div className="actions no-print">
    <a className="btn" href={data.image} download={shop.slug+'-qr.png'}>Download PNG</a>
    <a className="btn secondary" href={'/api/shops/'+shop.id+'/qr?format=svg'}>Download SVG</a>
    <button className="btn secondary" onClick={()=>window.print()}>Print / save A4 poster</button>
    <button className="btn secondary" onClick={async()=>{
     try{await navigator.clipboard.writeText(data.url);setMessage('Customer URL copied.');}
     catch{setMessage('Copy the customer URL shown above.');}
    }}>Copy link</button>
   </div>
   <Notice tone={message?'success':'info'}>{message}</Notice>
   <p className="muted no-print">This QR opens the configured server URL. Localhost links work on this computer only.</p>
  </section>
 );
}

function Team({shop}:{shop:any}){
 const{data,error,reload}=useData(shop.role==='owner'?'shops/'+shop.id+'/team':null);
 const[email,setEmail]=useState('');
 const[role,setRole]=useState('operator');
 const[message,setMessage]=useState('');
 if(shop.role!=='owner')return <Notice>Only the owner can manage staff.</Notice>;
 return (
  <section className="panel">
   <span className="eyebrow">STAFF ACCESS</span>
   <h1>Your team.</h1>
   <p>Invitations expire in 48 hours. The invited person must sign in using the matching email.</p>
   <form className="form-section" onSubmit={async e=>{
    e.preventDefault();
    try{
     const result=await send('shops/'+shop.id+'/team',{email,role});
     setMessage(result.message+' '+result.url);
     setEmail('');
    }catch(e){setMessage((e as Error).message);}
   }}>
    <div className="form-grid">
     <Field label="Staff email"><input type="email" value={email} placeholder="staff@printshop.com" onChange={e=>setEmail(e.target.value)} required/></Field>
     <Field label="Role">
      <select value={role} onChange={e=>setRole(e.target.value)}>
       <option value="operator">Print operator</option>
       <option value="manager">Manager</option>
       <option value="cashier">Cashier</option>
      </select>
     </Field>
    </div>
    <button className="btn">Create invitation →</button>
   </form>
   <Notice>{message||error}</Notice>
   {data?.map((m:any)=>(
    <div className="order-document actions" key={m.id}>
     <div>
      <strong>{m.name}</strong>
      <p>{m.email} · <span className="pref-chip" style={{display:'inline-flex'}}>{m.role}</span></p>
     </div>
     <Status value={m.active?'Active':'Suspended'}/>
     <button className="btn secondary sm" onClick={async()=>{
      try{await send('shops/'+shop.id+'/team',{id:m.id,active:!m.active},undefined,'PATCH');await reload();}
      catch(e){setMessage((e as Error).message);}
     }}>{m.active?'Revoke access':'Reactivate'}</button>
    </div>
   ))}
  </section>
 );
}

function SupportHistory(){
 const{data}=useData('support');
 return (
  <section className="panel">
   <span className="eyebrow">TICKET HISTORY</span>
   <h2>Your support requests</h2>
   {!data?.length&&<p className="muted">No requests yet.</p>}
   {data?.map((t:any)=>(
    <article className="order-document" key={t.id}>
     <div className="actions" style={{marginTop:0}}>
      <h3>{t.subject}</h3>
      <Status value={t.status}/>
     </div>
     <p>{t.message}</p>
     {t.replies.map((r:any,i:number)=><p className="notice" key={i}>{r.message}</p>)}
    </article>
   ))}
  </section>
 );
}
