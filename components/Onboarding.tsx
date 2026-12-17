'use client';
import {useEffect,useState} from 'react';
import {defaultRates} from '@/lib/pricing';
import {send,api,Notice,Field} from './ui';

export const initialSettings={accepting:true,outsideHours:true,open:'09:00',close:'21:00',days:['Mon','Tue','Wed','Thu','Fri','Sat'],cash:true,upi:'',public:false};

export function RatesFields({rates,setRates}:{rates:any;setRates:(r:any)=>void}){
 return (
  <>
   <div className="form-section">
    <h3>Base printing & finishing rates</h3>
    <div className="form-grid">
     {[['bw','Black & white / printed side'],['colour','Colour / printed side'],['staple','Stapling / copy'],['spiral','Spiral binding / copy'],['minimum','Minimum order']].map(([key,label])=>(
      <Field key={key} label={label+' (₹)'}>
       <input type="number" min={key==='bw'||key==='colour'?.01:0} step="0.01" value={rates[key]/100} onChange={e=>setRates({...rates,[key]:Math.round(Number(e.target.value)*100)})}/>
      </Field>
     ))}
    </div>
   </div>

   <div className="form-section">
    <h3>Paper sizes & multipliers</h3>
    <div className="form-grid compact">
     {Object.entries(rates.papers).map(([key,value])=>(
      <Field key={key} label={key+' rate multiplier (0 disables)'}>
       <input type="number" min="0" max="10" step="0.1" value={Number(value)} onChange={e=>setRates({...rates,papers:{...rates.papers,[key]:Number(e.target.value)}})}/>
      </Field>
     ))}
    </div>
   </div>

   <div className="form-section">
    <h3>Discounts, tax & supported services</h3>
    <div className="form-grid compact">
     <Field label="Discount threshold (printed sides)"><input type="number" min="1" value={rates.discountAt} onChange={e=>setRates({...rates,discountAt:Number(e.target.value)})}/></Field>
     <Field label="Bulk discount (%)"><input type="number" min="0" max="90" step="0.01" value={rates.discountBps/100} onChange={e=>setRates({...rates,discountBps:Math.round(Number(e.target.value)*100)})}/></Field>
     <Field label="Configured tax (%)"><input type="number" min="0" max="30" step="0.01" value={rates.taxBps/100} onChange={e=>setRates({...rates,taxBps:Math.round(Number(e.target.value)*100)})}/></Field>
    </div>
    <div className="checks">
     {[['colourEnabled','Colour printing'],['duplexEnabled','Double-sided printing'],['stapleEnabled','Stapling'],['spiralEnabled','Spiral binding']].map(([key,label])=>(
      <label className="check" key={key}><input type="checkbox" checked={rates[key]} onChange={e=>setRates({...rates,[key]:e.target.checked})}/>{label}</label>
     ))}
    </div>
   </div>
   <p className="muted">Rates are per printed side. Duplex reduces physical sheets; it does not halve the printing charge. Configure tax only if applicable to your shop.</p>
  </>
 );
}

export function SettingsFields({settings,setSettings}:{settings:any;setSettings:(s:any)=>void}){
 return (
  <>
   <div className="form-section">
    <h3>Hours & UPI</h3>
    <div className="form-grid">
     <Field label="Opening time · Asia/Kolkata"><input type="time" value={settings.open} onChange={e=>setSettings({...settings,open:e.target.value})}/></Field>
     <Field label="Closing time"><input type="time" value={settings.close} onChange={e=>setSettings({...settings,close:e.target.value})}/></Field>
     <Field label="Merchant UPI ID (optional)"><input value={settings.upi} placeholder="shop@bank" onChange={e=>setSettings({...settings,upi:e.target.value})}/></Field>
    </div>
    <div className="checks">
     {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day=>(
      <label className="check" key={day}>
       <input type="checkbox" checked={settings.days.includes(day)} onChange={e=>setSettings({...settings,days:e.target.checked?[...settings.days,day]:settings.days.filter((d:string)=>d!==day)})}/>
       {day}
      </label>
     ))}
    </div>
   </div>

   <div className="form-section">
    <h3>Order availability & directory</h3>
    <div className="checks" style={{flexDirection:'column',gap:4}}>
     {[['accepting','Accept new orders'],['outsideHours','Accept orders outside opening hours'],['cash','Accept cash at counter'],['public','List my shop in public search']].map(([key,label])=>(
      <label className="check" key={key}><input type="checkbox" checked={settings[key]} onChange={e=>setSettings({...settings,[key]:e.target.checked})}/>{label}</label>
     ))}
    </div>
   </div>
  </>
 );
}

export function Onboarding(){
 const[d,setD]=useState({name:'',slug:'',address:'',phone:'',settings:initialSettings,rates:defaultRates});
 const[step,setStep]=useState(0);
 const[ready,setReady]=useState(false);
 const[status,setStatus]=useState('');
 const[busy,setBusy]=useState(false);

 useEffect(()=>{
  api('onboarding').then(x=>{if(x.draft.name!==undefined)setD(x.draft);setReady(true);}).catch(e=>setStatus(e.message));
 },[]);

 useEffect(()=>{
  if(!ready)return;
  const timer=setTimeout(()=>{send('onboarding',d).catch(()=>setStatus('Draft could not be saved. Please retry.'));},600);
  return()=>clearTimeout(timer);
 },[d,ready]);

 return (
  <section className="panel onboarding">
   <span className="eyebrow">SET UP YOUR PRINT SHOP</span>
   <h1>Make it yours.</h1>
   <p className="muted">Your progress saves automatically as a draft.</p>
   <div className="steps">
    {['Business details','Hours & payments','Services & pricing','Review & activate'].map((s,i)=>(
     <button key={s} className={step===i?'active':i<step?'completed':''} onClick={()=>setStep(i)}>
      <span>{i<step?'✓':i+1}</span>
      <span>{i+1}. {s}</span>
     </button>
    ))}
   </div>

   {step===0&&(
    <div className="form-section">
     <h3>Shop identity</h3>
     <div className="form-grid">
      {[['name','Shop name','e.g. Sunshine Print Studio'],['slug','Unique shop code (lowercase)','e.g. sunshine-prints'],['phone','Business phone','10-digit shop phone'],['address','Full address, city and postal code','Street, City, PIN']].map(([key,label,ph])=>(
       <Field key={key} label={label}>
        <input value={(d as any)[key]} placeholder={ph} onChange={e=>setD({...d,[key]:e.target.value})} required/>
       </Field>
      ))}
     </div>
    </div>
   )}

   {step===1&&<SettingsFields settings={d.settings} setSettings={settings=>setD({...d,settings})}/>}
   {step===2&&<RatesFields rates={d.rates} setRates={rates=>setD({...d,rates})}/>}

   {step===3&&(
    <div className="form-section">
     <span className="eyebrow">READY TO LAUNCH</span>
     <h2>{d.name||'Your shop'}</h2>
     <p>{d.address||'Address not entered yet'} · {d.phone||'Phone not entered'}</p>
     <div className="pref-chips" style={{margin:'12px 0'}}>
      <span className="pref-chip">Portal: /s/{d.slug||'shop-code'}</span>
      <span className="pref-chip">Hours: {d.settings.open}–{d.settings.close}</span>
      <span className="pref-chip">14-day free trial</span>
     </div>
     <p>Your 14-day trial starts on activation. No payment details or automatic charges.</p>
     <Notice>Use the QR from your dashboard after setup. A phone can reach this local server only when it is accessible on the same network and the public URL is configured.</Notice>
    </div>
   )}

   <Notice tone="error">{status}</Notice>
   <div className="actions">
    {step>0&&<button className="btn secondary" onClick={()=>setStep(step-1)}>← Back</button>}
    {step<3?(
     <button className="btn" onClick={()=>setStep(step+1)}>Continue →</button>
    ):(
     <button className="btn" disabled={busy} onClick={async()=>{
      setBusy(true);
      try{await send('shops',d);location.href='/dashboard/qr';}
      catch(e){setStatus((e as Error).message);setBusy(false);}
     }}>Activate shop & trial →</button>
    )}
   </div>
  </section>
 );
}
