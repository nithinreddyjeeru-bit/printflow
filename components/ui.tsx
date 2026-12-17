'use client';
import {useEffect,useState,useCallback,useId,cloneElement,isValidElement} from 'react';

export async function api(path:string,options:RequestInit={},credential?:string){
 const headers=new Headers(options.headers);
 if(options.body&&!(options.body instanceof FormData))headers.set('Content-Type','application/json');
 if(credential)headers.set('Authorization','Bearer '+credential);
 const response=await fetch('/api/'+path,{...options,headers,cache:'no-store'});
 const data=await response.json();
 if(!response.ok)throw Error(data.error||'Request failed.');
 return data;
}

export const send=(path:string,data:unknown,credential?:string,method='POST')=>api(path,{method,body:JSON.stringify(data)},credential);

export function useData(path:string|null,interval=0){
 const[data,setData]=useState<any>(null);
 const[error,setError]=useState('');
 const reload=useCallback(async()=>{
  if(!path)return;
  try{
   setData(await api(path));
   setError('');
  }catch(e){
   setError((e as Error).message);
  }
 },[path]);
 useEffect(()=>{
  setData(null);
  void reload();
  if(interval){
   const timer=setInterval(reload,interval);
   return()=>clearInterval(timer);
  }
 },[reload,interval]);
 return {data,error,reload};
}

export function BrandMark(){
 return (
  <svg className="pf-logo-svg" viewBox="0 0 46 42" aria-hidden="true">
   <path d="M14 3h17c16 0 16 27 1 27H18l5-15H9C5 15 7 3 14 3Z" fill="#202123"/>
   <path d="M9 20h21L20 35C8 48-5 28 9 20Z" fill="#a8df36"/>
  </svg>
 );
}

export function Notice({children,tone='info'}:{children:React.ReactNode;tone?:'info'|'error'|'success'}){
 return children?<p className={'notice'+(tone!=='info'?' notice-'+tone:'')} role="status">{children}</p>:null;
}

export function Field({label,hint,children}:{label:string;hint?:string;children:React.ReactNode}){
 const id=useId();
 return (
  <label className="field" htmlFor={id}>
   <span id={id+'-label'}>{label}</span>
   {isValidElement(children)?cloneElement(children as React.ReactElement<{id:string;'aria-labelledby':string}>,{id,'aria-labelledby':id+'-label'}):children}
   {hint&&<small className="field-hint">{hint}</small>}
  </label>
 );
}

export function Loading({error}:{error?:string}){
 return (
  <div className="panel loading-panel">
   <div className="loading-row" role="status">
    {!error&&<span className="spinner" aria-hidden="true"/>}
    <p>{error||'Loading your workspace…'}</p>
   </div>
   {error?<a className="btn secondary" href="/login">Sign in or try again →</a>:<div className="skeleton-lines" aria-hidden="true"><span/><span/><span/></div>}
  </div>
 );
}

export function Status({value}:{value:string}){
 return <span className={'status status-'+value.toLowerCase().replaceAll(' ','-')}>{value}</span>;
}

export function PreferenceChips({preferences,pages}:{preferences:any;pages?:number}){
 const finishing=preferences.finishing==='staple'?'Stapled':preferences.finishing==='spiral'?'Spiral binding':'No finishing';
 const items=[
  ...(pages?[`${pages} ${pages===1?'page':'pages'}`]:[]),
  preferences.range?`Pages ${preferences.range}`:'All pages',
  `${preferences.copies} ${preferences.copies===1?'copy':'copies'}`,
  preferences.colour==='colour'?'Colour':'B&W',
  preferences.paper,
  preferences.duplex?'Double-sided':'Single-sided',
  preferences.orientation==='landscape'?'Landscape':'Portrait',
  `${preferences.perSheet}/side`,
  finishing,
  ...(preferences.fit===false?['Actual size']:[])
 ];
 return (
  <div className="pref-chips">
   {items.map((item,i)=><span className="pref-chip" key={i}>{item}</span>)}
  </div>
 );
}

const stages=['Submitted','Accepted','In Queue','Printing','Ready','Completed'];

export function OrderStepper({status}:{status:string}){
 const idx=stages.indexOf(status);
 if(idx===-1){
  return (
   <div className={'stepper-alert stepper-'+status.toLowerCase().replaceAll(' ','-')}>
    <Status value={status}/>
    <span>{status==='On Hold'?'Order is temporarily paused by the print shop.':status==='Failed'?'Printing encountered an issue and needs attention.':'This order has been closed.'}</span>
   </div>
  );
 }
 return (
  <ol className="order-stepper" aria-label="Order progress">
   {stages.map((step,i)=>{
    const isCompleted=status==='Completed'&&i===idx;
    const state=i<idx||isCompleted?'done':i===idx?'current':'upcoming';
    return (
     <li className={'stepper-step '+state} key={step}>
      <span className="stepper-dot" aria-hidden="true">{i<idx||isCompleted?'✓':i+1}</span>
      <span className="stepper-label">{step}</span>
     </li>
    );
   })}
  </ol>
 );
}

export function downloadText(text:string,name:string,mime='text/csv'){
 const u=URL.createObjectURL(new Blob([text],{type:mime}));
 const a=document.createElement('a');
 a.href=u;
 a.download=name;
 a.click();
 setTimeout(()=>URL.revokeObjectURL(u),1000);
}

export async function fileBlob(id:string,credential?:string){
 const r=await fetch('/api/files/'+id,{headers:credential?{Authorization:'Bearer '+credential}:{}});
 if(!r.ok)throw Error((await r.json()).error);
 return URL.createObjectURL(await r.blob());
}
