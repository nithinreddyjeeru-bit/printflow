'use client';
import {useState} from 'react';
import {brand} from '@/lib/brand';
import {Auth} from './Auth';
import {Onboarding} from './Onboarding';
import {ShopFinder,CustomerShop,Tracking} from './Customer';
import {Dashboard} from './Dashboard';
import {Admin} from './Admin';
import {Contact,Demo,Info} from './Info';
import {BrandMark,send,useData,Notice} from './ui';

function Invite({token}:{token:string}){
 const{data}=useData('auth/me');
 const[message,setMessage]=useState('');
 return (
  <section className="panel auth-panel">
   <span className="eyebrow">TEAM INVITATION</span>
   <h1>You’re invited to the print desk.</h1>
   <p>Sign in with the invited email address, then accept this invitation to join the shop workspace.</p>
   {data?.user?(
    <div className="actions">
     <button className="btn" onClick={async()=>{try{await send('invite/'+token,{});location.href='/dashboard';}catch(e){setMessage((e as Error).message);}}}>Accept invitation →</button>
    </div>
   ):(
    <div className="actions">
     <a className="btn" href={'/login?next='+encodeURIComponent('/invite/'+token)}>Sign in</a>
     <a className="btn secondary" href={'/register?next='+encodeURIComponent('/invite/'+token)}>Create account</a>
    </div>
   )}
   <Notice tone="error">{message}</Notice>
  </section>
 );
}

export function Portal({route}:{route:string[]}){
 const root=route[0];
 const{data:me}=useData('auth/me');
 let content:React.ReactNode;
 if(root==='login'||root==='register')content=<Auth register={root==='register'}/>;
 else if(root==='onboarding')content=<Onboarding/>;
 else if(root==='print')content=<ShopFinder/>;
 else if(root==='s')content=<CustomerShop slug={route[1]}/>;
 else if(root==='track')content=<Tracking token={route[1]} receipt={route[2]==='receipt'}/>;
 else if(root==='dashboard')content=<Dashboard route={route}/>;
 else if(root==='admin')content=<Admin section={route[1]}/>;
 else if(root==='contact')content=<Contact/>;
 else if(root==='demo')content=<Demo/>;
 else if(root==='invite')content=<Invite token={route[1]}/>;
 else content=<Info page={root}/>;

 const isAdmin=Boolean(me?.user?.admin);

 return (
  <div className="application">
   <header className="app-header no-print">
    <div className="app-header-inner">
     <a className="app-brand" href="/">
      <BrandMark/>
      <span>{brand.name}<small>by {brand.company}</small></span>
     </a>
     <nav aria-label="Application navigation">
      <a className={root==='print'||root==='s'?'nav-active':''} href="/print">Find a shop</a>
      <a className={root==='demo'?'nav-active':''} href="/demo">Demo</a>
      {me?.user?(
       <>
        <a className={root==='dashboard'||root==='onboarding'?'nav-active':''} href="/dashboard">My workspace</a>
        {isAdmin&&<a className={root==='admin'?'nav-active':''} href="/admin">Admin</a>}
        <button className="nav-signout" onClick={async()=>{await send('auth/logout',{});location.href='/';}}>Sign out</button>
       </>
      ):(
       <>
        <a className={root==='login'?'nav-active':''} href="/login">Sign in</a>
        <a className="nav-cta" href="/register">Start Free</a>
       </>
      )}
     </nav>
    </div>
   </header>
   <main className="portal">{content}</main>
   <footer className="app-footer no-print">
    <div className="app-footer-links">
     <a href="/privacy">Privacy</a>
     <a href="/document-policy">Document retention</a>
     <a href="/help">Help</a>
     <a href="/contact">Contact</a>
    </div>
    <span>{brand.name} by {brand.company} · Local pilot</span>
   </footer>
  </div>
 );
}
