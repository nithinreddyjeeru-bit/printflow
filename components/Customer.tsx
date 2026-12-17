'use client';
import {useEffect,useRef,useState} from 'react';
import {defaultPreferences,Preferences} from '@/lib/pricing';
import {money,brand} from '@/lib/brand';
import {api,send,useData,Notice,Field,Loading,Status,PreferenceChips,OrderStepper,fileBlob} from './ui';

export function ShopFinder(){
 const[query,setQuery]=useState('');
 const[shops,setShops]=useState<any[]>([]);
 const[status,setStatus]=useState('');
 const[searching,setSearching]=useState(false);
 const[scanning,setScanning]=useState(false);
 const video=useRef<HTMLVideoElement>(null);
 const stream=useRef<MediaStream|null>(null);
 const interval=useRef<ReturnType<typeof setInterval>|null>(null);

 function stop(){
  stream.current?.getTracks().forEach(t=>t.stop());
  if(interval.current)clearInterval(interval.current);
  setScanning(false);
 }

 useEffect(()=>()=>{
  stream.current?.getTracks().forEach(t=>t.stop());
  if(interval.current)clearInterval(interval.current);
 },[]);

 function resolveScan(raw:string){
  let slug=raw;
  if(raw.startsWith('http')){
   const u=new URL(raw);
   if(u.origin!==location.origin||!/^\/s\/[a-z0-9-]+\/?$/.test(u.pathname))throw Error('Scan a shop QR from this PrintFlow server.');
   slug=u.pathname.split('/')[2];
  }
  if(!/^[a-z0-9-]+$/.test(slug))throw Error('Invalid shop code.');
  location.href='/s/'+slug;
 }

 return (
  <section className="panel finder">
   <span className="eyebrow">FROM YOUR PHONE TO PAPER</span>
   <h1>Where are we printing?</h1>
   <p>Enter the shop code on the print counter, scan its QR code, or search participating shops.</p>
   <div className="finder-steps" aria-hidden="true">
    <div className="finder-step"><span>01 / FIND</span><strong>Enter code or scan QR</strong><p>Connect directly to the shop desk.</p></div>
    <div className="finder-step"><span>02 / CUSTOMIZE</span><strong>Upload & pick settings</strong><p>See your verified price upfront.</p></div>
    <div className="finder-step"><span>03 / COLLECT</span><strong>Track live status</strong><p>Pick up prints with your order ID.</p></div>
   </div>
   <form className="search-row" onSubmit={async e=>{
    e.preventDefault();
    setStatus('');
    setSearching(true);
    try{
     if(query.startsWith('http')){resolveScan(query);return;}
     const result=await api('shops?q='+encodeURIComponent(query));
     setShops(result);
     if(!result.length)setStatus('No participating shop found. Check the code with your print shop.');
    }catch(e){
     setStatus((e as Error).message);
    }finally{
     setSearching(false);
    }
   }}>
    <input aria-label="Shop code or name" placeholder="e.g. sri-sai-xerox or shop name" value={query} onChange={e=>setQuery(e.target.value)} required/>
    <button className="btn" disabled={searching}>{searching?'Searching…':'Find shop →'}</button>
   </form>
   <div className="actions">
    <button className="btn secondary" onClick={async()=>{
     try{
      if(!('BarcodeDetector' in window))throw Error('QR scanning is not supported in this browser. Use your phone camera or enter the shop code.');
      stream.current=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
      setScanning(true);
      setTimeout(async()=>{
       if(!video.current)return;
       video.current.srcObject=stream.current;
       await video.current.play();
       const detector=new (window as any).BarcodeDetector({formats:['qr_code']});
       interval.current=setInterval(async()=>{
        try{
         const results=await detector.detect(video.current);
         if(results[0]){stop();resolveScan(results[0].rawValue);}
        }catch(e){setStatus((e as Error).message);}
       },700);
      },100);
     }catch(e){
      stop();
      setStatus((e as Error).message);
     }
    }}>Scan shop QR</button>
    <span className="muted">No app download or customer account required.</span>
   </div>
   {scanning&&(
    <div className="camera-box">
     <video ref={video} muted playsInline className="camera"/>
     <div className="actions">
      <span className="muted">Point camera at the shop QR poster…</span>
      <button className="btn secondary sm" onClick={stop}>Stop camera</button>
     </div>
    </div>
   )}
   <Notice tone={status?'error':'info'}>{status}</Notice>
   {!!shops.length&&(
    <div className="shop-results">
     {shops.map(s=>(
      <a key={s.id} className="shop-result-card" href={'/s/'+s.slug}>
       <div>
        <h2>{s.name} →</h2>
        <p>{s.address}</p>
        <Status value={s.available?'Open':s.availability}/>
       </div>
       <span className="btn sm">Open desk</span>
      </a>
     ))}
    </div>
   )}
  </section>
 );
}

export function PreferencesFields({value,onChange,pages,rates}:{value:Preferences;onChange:(p:Preferences)=>void;pages:number;rates:any}){
 const set=(key:string,v:unknown)=>onChange({...value,[key]:v});
 return (
  <div className="form-grid compact">
   <Field label={`Pages (1–${pages})`}>
    <input value={value.range} placeholder="All pages, or 1-3, 5" onChange={e=>set('range',e.target.value)}/>
   </Field>
   <Field label="Copies">
    <input type="number" min="1" max="100" value={value.copies} onChange={e=>set('copies',Number(e.target.value))}/>
   </Field>
   <Field label="Colour">
    <select value={value.colour} onChange={e=>set('colour',e.target.value)}>
     <option value="bw">Black & white</option>
     {rates.colourEnabled&&<option value="colour">Colour</option>}
    </select>
   </Field>
   <Field label="Paper">
    <select value={value.paper} onChange={e=>set('paper',e.target.value)}>
     {Object.keys(rates.papers).filter(k=>rates.papers[k]>0).map(k=><option key={k}>{k}</option>)}
    </select>
   </Field>
   <Field label="Printing sides">
    <select value={String(value.duplex)} onChange={e=>set('duplex',e.target.value==='true')}>
     <option value="false">Single-sided</option>
     {rates.duplexEnabled&&<option value="true">Double-sided</option>}
    </select>
   </Field>
   <Field label="Orientation">
    <select value={value.orientation} onChange={e=>set('orientation',e.target.value)}>
     <option value="portrait">Portrait</option>
     <option value="landscape">Landscape</option>
    </select>
   </Field>
   <Field label="Pages per printed side">
    <select value={value.perSheet} onChange={e=>set('perSheet',Number(e.target.value))}>
     {[1,2,4].map(n=><option key={n}>{n}</option>)}
    </select>
   </Field>
   <Field label="Finishing">
    <select value={value.finishing} onChange={e=>set('finishing',e.target.value)}>
     <option value="none">None</option>
     {rates.stapleEnabled&&<option value="staple">Stapling</option>}
     {rates.spiralEnabled&&<option value="spiral">Spiral binding</option>}
    </select>
   </Field>
   <label className="check">
    <input type="checkbox" checked={value.fit} onChange={e=>set('fit',e.target.checked)}/>
    Fit to page
   </label>
  </div>
 );
}

export function Preview({file,credential,close}:{file:any;credential?:string;close:()=>void}){
 const frame=useRef<HTMLIFrameElement>(null);
 const[url,setUrl]=useState('');
 const[error,setError]=useState('');
 useEffect(()=>{
  let object='';
  let active=true;
  fileBlob(file.id,credential).then(u=>{
   object=u;
   if(active)setUrl(u);
   else URL.revokeObjectURL(u);
  }).catch(e=>setError(e.message));
  return()=>{active=false;if(object)URL.revokeObjectURL(object);};
 },[file.id,credential]);

 return (
  <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={'Preview '+file.name}>
   <section className="preview-panel">
    <div className="actions">
     <h2>{file.name}</h2>
     <button className="btn secondary" autoFocus onClick={close}>Close preview</button>
    </div>
    <Notice tone="error">{error}</Notice>
    {!url&&!error&&<div className="loading-row"><span className="spinner" aria-hidden="true"/><p>Loading document preview…</p></div>}
    {url&&(file.mime==='application/pdf'?<iframe ref={frame} title={file.name} src={url}/>:<img alt={file.name} src={url}/>)}
    {url&&(
     <div className="actions">
      <button className="btn" onClick={()=>{
       try{
        if(file.mime==='application/pdf'){
         frame.current?.contentWindow?.print();
        }else{
         const img=document.querySelector('.preview-panel img') as HTMLImageElement;
         const w=window.open('','_blank');
         if(!w)throw Error();
         w.opener=null;
         const copy=w.document.createElement('img');
         copy.style.cssText='max-width:100%;max-height:95vh';
         copy.onload=()=>w.print();
         copy.src=img.src;
         w.document.body.append(copy);
        }
       }catch{
        setError('Open the document in a new tab and use the browser Print command.');
       }
      }}>Print document</button>
      <a href={url} target="_blank" rel="noreferrer" className="btn secondary">Open in new tab ↗</a>
     </div>
    )}
    <p className="muted">Verify pages, copies, paper, colour and duplex in the printer dialog. Physical output must be confirmed by the operator.</p>
   </section>
  </div>
 );
}

export function CustomerShop({slug}:{slug:string}){
 const{data:shop,error}=useData('public-shop/'+slug);
 const[session,setSession]=useState<any>(null);
 const[files,setFiles]=useState<any[]>([]);
 const[message,setMessage]=useState('');
 const[progress,setProgress]=useState('');
 const[progressPct,setProgressPct]=useState(0);
 const[dragging,setDragging]=useState(false);
 const[quote,setQuote]=useState<any>(null);
 const[busy,setBusy]=useState(false);
 const[preview,setPreview]=useState<any>(null);
 const[customer,setCustomer]=useState('');
 const[instructions,setInstructions]=useState('');
 const[retention,setRetention]=useState(false);
 const request=useRef<XMLHttpRequest|null>(null);
 const submission=useRef({idempotency:'',trackingToken:''});

 useEffect(()=>{
  const key='pf-upload-'+slug;
  try{
   const saved=sessionStorage.getItem(key);
   if(saved){
    const s=JSON.parse(saved);
    if(s.expires>Date.now()){setSession(s.session);setFiles(s.files);}
   }
  }catch{}
 },[slug]);

 useEffect(()=>{
  if(session)sessionStorage.setItem('pf-upload-'+slug,JSON.stringify({session,files,expires:Date.now()+90*60000}));
 },[session,files,slug]);

 useEffect(()=>{setQuote(null);},[files,customer,instructions]);
 useEffect(()=>()=>request.current?.abort(),[]);

 async function upload(incoming:FileList|null){
  if(!incoming||!shop)return;
  const selected=Array.from(incoming);
  setBusy(true);
  setMessage('');
  setProgressPct(0);
  try{
   let s=session;
   if(!s){s=await send('shops/'+shop.id+'/upload-session',{});setSession(s);}
   for(const file of selected){
    if(files.length+selected.length>10)throw Error('Maximum 10 documents per order.');
    const form=new FormData();
    form.append('file',file);
    const result:any=await new Promise((resolve,reject)=>{
     const xhr=new XMLHttpRequest();
     request.current=xhr;
     xhr.open('POST','/api/files');
     xhr.setRequestHeader('Authorization','Bearer '+s.token);
     xhr.upload.onprogress=e=>{
      const pct=e.lengthComputable?Math.round(e.loaded/e.total*100):0;
      setProgressPct(pct);
      setProgress(`${file.name}: ${e.lengthComputable?pct+'%':'uploading…'}`);
     };
     xhr.onload=()=>{
      try{
       const data=JSON.parse(xhr.responseText);
       if(xhr.status>=400)reject(Error(data.error));
       else resolve(data);
      }catch{reject(Error('Upload failed. Please retry.'));}
     };
     xhr.onerror=()=>reject(Error('Network error. Re-select this file to retry.'));
     xhr.onabort=()=>reject(Error('Upload cancelled.'));
     xhr.send(form);
    });
    setFiles(prev=>[...prev,{...result,preferences:{...defaultPreferences,paper:Object.keys(shop.rates.papers).find(k=>shop.rates.papers[k]>0)||'A4'}}]);
   }
  }catch(e){
   setMessage((e as Error).message);
  }finally{
   setBusy(false);
   setProgress('');
   setProgressPct(0);
  }
 }

 if(!shop)return <Loading error={error}/>;
 const payload={documents:files.map(f=>({id:f.id,preferences:f.preferences})),version:shop.version,customer,instructions,retention};

 return (
  <>
   <section className="shop-hero">
    <div>
     <span className="eyebrow">PRINTING AT</span>
     <h1>{shop.name}</h1>
     <p>{shop.address} · {shop.phone}</p>
     <div className="shop-hero-meta">
      <Status value={shop.available?'Accepting orders':'Currently unavailable'}/>
      <span className="pref-chip">No account needed</span>
      {shop.rates.colourEnabled&&<span className="pref-chip">Colour available</span>}
      {shop.rates.duplexEnabled&&<span className="pref-chip">Double-sided</span>}
      {shop.rates.spiralEnabled&&<span className="pref-chip">Spiral binding</span>}
     </div>
    </div>
    <div className="shop-rate-pill">
     <span>Starting from</span>
     <strong>{money(shop.rates.bw)} <small style={{fontSize:12,fontWeight:500}}>/ side</small></strong>
    </div>
   </section>

   {!shop.available?<Notice>{shop.availability}</Notice>:(
    <div className="checkout-layout">
     <section>
      <div className="panel">
       <span className="eyebrow">01 / UPLOAD DOCUMENTS</span>
       <h2>Your files, ready for paper.</h2>
       <label
        className={'upload-drop'+(dragging?' dragging':'')}
        onDragOver={e=>{e.preventDefault();setDragging(true);}}
        onDragLeave={()=>setDragging(false)}
        onDrop={e=>{e.preventDefault();setDragging(false);if(!busy)void upload(e.dataTransfer.files);}}
       >
        <span className="upload-badge" aria-hidden="true">↑</span>
        <strong>Choose documents or drop them here</strong>
        <span>PDF, JPG, JPEG or PNG · up to 50 MB each · 10 files max</span>
        <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" disabled={busy} onChange={e=>{void upload(e.target.files);e.target.value='';}}/>
       </label>
       {progress&&(
        <div>
         <Notice>{progress}</Notice>
         <div className="upload-progress-bar" aria-hidden="true"><div style={{width:progressPct+'%'}}/></div>
        </div>
       )}
       {busy&&<button className="btn secondary sm" onClick={()=>request.current?.abort()}>Cancel upload</button>}
       <Notice tone="error">{message}</Notice>
      </div>

      {files.map((f,i)=>{
       const isImg=f.mime&&f.mime.startsWith('image/');
       return (
        <article className="panel document-card" key={f.id}>
         <div className="actions">
          <div className="document-card-head">
           <span className={'file-type-pill'+(isImg?' img':'')}>{isImg?'IMG':'PDF'}</span>
           <div>
            <h3>{f.name}</h3>
            <p>{f.pages} {f.pages===1?'page':'pages'} · {(f.size/1024).toFixed(0)} KB</p>
           </div>
          </div>
          <button className="btn secondary sm" onClick={()=>setPreview(f)}>Preview</button>
          <button className="text-button danger" disabled={busy} onClick={async()=>{
           try{
            await api('files/'+f.id,{method:'DELETE'},session.token);
            setFiles(files.filter(x=>x.id!==f.id));
           }catch(e){setMessage((e as Error).message);}
          }}>Remove</button>
         </div>
         <PreferencesFields value={f.preferences} pages={f.pages} rates={shop.rates} onChange={preferences=>setFiles(files.map(x=>x.id===f.id?{...x,preferences}:x))}/>
         {i===0&&files.length>1&&(
          <button className="text-button" onClick={()=>setFiles(files.map(x=>({...x,preferences:{...f.preferences,range:''}})))}>
           Apply these settings to all documents (all pages)
          </button>
         )}
        </article>
       );
      })}
     </section>

     <aside className="panel checkout-summary">
      <div className="panel-head">
       <div>
        <span className="eyebrow">02 / REVIEW & CONFIRM</span>
        <h2>A little less waiting.</h2>
       </div>
       <span className="pref-chip">{files.length} {files.length===1?'file':'files'}</span>
      </div>
      <Field label="Name or nickname (optional)">
       <input value={customer} maxLength={100} placeholder="So the counter can call your name" onChange={e=>setCustomer(e.target.value)}/>
      </Field>
      <Field label="Instructions (optional)">
       <textarea value={instructions} maxLength={1000} placeholder="Any special note for the operator" onChange={e=>setInstructions(e.target.value)}/>
      </Field>
      <button className="btn secondary full" disabled={!files.length||busy} onClick={async()=>{
       try{setQuote(await send('quote',payload,session.token));setMessage('');}
       catch(e){setMessage((e as Error).message);}
      }}>Calculate verified price</button>

      {quote&&(
       <div className="quote">
        <p>Printed sides <b>{quote.sides}</b></p>
        <p>Physical sheets <b>{quote.sheets}</b></p>
        <p>Printing & finishing <b>{money(quote.subtotal)}</b></p>
        <p>Discount <b>−{money(quote.discount)}</b></p>
        {quote.minimumAdjustment>0&&<p>Minimum adjustment <b>{money(quote.minimumAdjustment)}</b></p>}
        <p>Configured tax <b>{money(quote.tax)}</b></p>
        <h3>Total <b>{money(quote.total)}</b></h3>
       </div>
      )}

      <label className="check">
       <input type="checkbox" checked={retention} onChange={e=>setRetention(e.target.checked)}/>
       <span>I understand the <a href="/document-policy">document retention policy</a>.</span>
      </label>
      <p className="muted">Files are private. Terminal-order files expire after 24 hours; unresolved files after 7 days. Pay directly to the shop.</p>
      <button className="btn full" disabled={!quote||!retention||busy} onClick={async()=>{
       setBusy(true);
       try{
        if(!submission.current.idempotency){
         submission.current={
          idempotency:Array.from(crypto.getRandomValues(new Uint8Array(16))).map(n=>n.toString(16).padStart(2,'0')).join(''),
          trackingToken:Array.from(crypto.getRandomValues(new Uint8Array(32))).map(n=>n.toString(16).padStart(2,'0')).join('')
         };
        }
        const result=await send('orders',{...payload,...submission.current},session.token);
        sessionStorage.removeItem('pf-upload-'+slug);
        localStorage.setItem('pf-last-tracking',result.trackingToken);
        location.href='/track/'+result.trackingToken;
       }catch(e){
        setMessage((e as Error).message);
        setBusy(false);
       }
      }}>Confirm order →</button>
     </aside>
    </div>
   )}
   {preview&&<Preview file={preview} credential={session.token} close={()=>setPreview(null)}/>}
  </>
 );
}

export function Tracking({token,receipt=false}:{token:string;receipt?:boolean}){
 const{data:order,error,reload}=useData('track/'+token,5000);
 const[message,setMessage]=useState('');
 if(!order)return <Loading error={error}/>;
 if(receipt&&!order.paymentRecord)return <Notice>A receipt becomes available after the shop verifies payment.</Notice>;

 return (
  <section className={'panel tracking '+(receipt?'receipt':'')}>
   <div className="tracking-head">
    <div>
     <span className="eyebrow">{receipt?'PAYMENT RECEIPT':'YOUR PRINT REQUEST'}</span>
     <h1>{brand.name} · PF-{String(order.number).padStart(4,'0')}</h1>
     <h2>{order.shop.name}</h2>
     <p className="muted">{order.shop.address} · {new Date(order.created).toLocaleString('en-IN',{timeZone:brand.timezone})}</p>
    </div>
    <div>
     <Status value={order.status}/>
     <Status value={order.payment}/>
    </div>
   </div>

   {!receipt&&<OrderStepper status={order.status}/>}

   <div className="quote">
    <p>Printing & finishing <b>{money(order.quote.subtotal)}</b></p>
    <p>Discount <b>−{money(order.quote.discount)}</b></p>
    <p>Tax <b>{money(order.quote.tax)}</b></p>
    <h3>Total <b>{money(order.total)}</b></h3>
   </div>

   <h3>Documents ({order.documents.length})</h3>
   <ul className="tracking-doc-list">
    {order.documents.map((d:any)=>(
     <li key={d.id}>
      <strong>{d.name}{d.deleted?' · File deleted':''}</strong>
      <PreferenceChips preferences={d.preferences}/>
     </li>
    ))}
   </ul>

   {order.paymentRecord&&(
    <div className="receipt-banner">
     Verified {order.paymentRecord.method.toUpperCase()} payment: {money(order.paymentRecord.amount)} · Receipt PF-{String(order.number).padStart(4,'0')} · {new Date(order.paymentRecord.created).toLocaleString('en-IN')}
     {order.paymentRecord.reference?` · Ref: ${order.paymentRecord.reference}`:''}
    </div>
   )}

   {receipt?(
    <>
     <p className="muted">This is a payment receipt, not a tax invoice.</p>
     <button className="btn no-print" onClick={()=>window.print()}>Print / Save PDF</button>
    </>
   ):(
    <>
     <h3>Order timeline</h3>
     <ol className="timeline">
      {order.history.map((h:any,i:number)=>(
       <li key={i}>
        <strong>{h.status}</strong>
        <span>{new Date(h.created).toLocaleString('en-IN',{timeZone:brand.timezone})}</span>
        {h.reason&&<p>{h.reason}</p>}
       </li>
      ))}
     </ol>
     <Notice>Keep this private tracking link. Anyone who has it can view this order.</Notice>
     <div className="actions">
      {order.paymentRecord&&<a className="btn" href={'/track/'+token+'/receipt'}>View receipt →</a>}
      {!order.paymentRecord&&order.shop.payments.upi&&(
       <a className="btn secondary" href={'upi://pay?pa='+encodeURIComponent(order.shop.payments.upi)+'&pn='+encodeURIComponent(order.shop.name)+'&am='+(order.total/100).toFixed(2)+'&cu=INR&tn='+encodeURIComponent('PF-'+order.number)}>
        Pay shop via UPI (staff must verify)
       </a>
      )}
      {order.status==='Submitted'&&(
       <button className="btn secondary" onClick={async()=>{
        try{await send('track/'+token,{});await reload();}
        catch(e){setMessage((e as Error).message);}
       }}>Cancel request</button>
      )}
     </div>
     <Notice tone="error">{message}</Notice>
    </>
   )}
  </section>
 );
}
