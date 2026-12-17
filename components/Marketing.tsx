'use client';
import {useState} from 'react';
import {brand,plans} from '@/lib/brand';
import './marketing.css';

const art=(name:string)=><img src={'/assets/'+name+'.webp'} alt="" loading="lazy"/>;

function QR(){
 return (
  <svg viewBox="0 0 84 84" role="img" aria-label="Illustrative QR symbol">
   <rect width="84" height="84" rx="8" fill="white"/>
   {[[8,8],[50,8],[8,50]].map(([x,y])=>(
    <g key={x+','+y}>
     <rect x={x} y={y} width="26" height="26" rx="3" fill="#191A1D"/>
     <rect x={x+6} y={y+6} width="14" height="14" fill="white"/>
     <rect x={x+10} y={y+10} width="6" height="6" fill="#191A1D"/>
    </g>
   ))}
   <path d="M41 9v31h32v7H41v28h8V54h8v21h8V54h11M8 41h25M72 64h4" stroke="#191A1D" strokeWidth="6" fill="none"/>
  </svg>
 );
}

function Lock(){
 return (
  <div className="m-lock-art" aria-hidden="true">
   <div className="m-paper"><span/><span/><span/><i>✓</i></div>
   <div className="m-lock"><b/><span>●</span></div>
  </div>
 );
}

function Settings(){
 return (
  <div className="m-settings">
   <div><span>Copies</span><b>− &nbsp; 02 &nbsp; +</b></div>
   <div><span>Colour</span><b>● Black & white</b></div>
   <div><span>Paper</span><b>A4 &nbsp;⌄</b></div>
   <div><span>Double-sided</span><i/></div>
  </div>
 );
}

const initial=[
 {id:'042',name:'Project-report.pdf',settings:'A4 · B&W · 2 copies',status:'New',price:'₹80'},
 {id:'041',name:'Portfolio.pdf',settings:'A4 · Colour · 1 copy',status:'Printing',price:'₹120'},
 {id:'040',name:'Resume.pdf',settings:'A4 · B&W · 3 copies',status:'Ready',price:'₹12'}
];

const faqs=[
 ['Do I need to download an app?','No. Scan a participating shop’s QR code and open its portal in your browser.'],
 ['Do customers need an account?','No. Submit your documents as a guest and keep your private tracking link.'],
 ['Which files can I print?','PDF, JPG, JPEG and PNG. Upload up to 10 files, with a maximum of 50 MB per file.'],
 ['Will it work with my existing printer?','The shop opens the document in the browser print dialog, selects its printer and confirms the result. Silent printing is not enabled.'],
 ['How are documents deleted?','Files expire 24 hours after completion or cancellation, and after 7 days for unresolved orders. Cleanup runs while the server is online and resumes at startup.'],
 ['What happens after the free trial?','The trial lasts 14 days. Continued access requires a plan activated after verified payment. There are no automatic charges.']
];

function Heading({kicker,title,copy}:{kicker:string;title:React.ReactNode;copy?:React.ReactNode}){
 return (
  <div className="m-heading">
   <div><span className="m-kicker">{kicker}</span><h2>{title}</h2></div>
   {copy&&<p>{copy}</p>}
  </div>
 );
}

export function Marketing(){
 const[orders,setOrders]=useState(initial);
 const[tab,setTab]=useState('All orders');
 const[navView,setNavView]=useState('Live orders');
 const[open,setOpen]=useState<number|null>(0);
 const[toast,setToast]=useState('');

 return (
  <div className="m-home">
   <section className="m-section" id="how-it-works">
    <Heading kicker="A SMALL SCAN. A BIG DIFFERENCE." title={<>Phone to paper.<br/>In four little steps.</>} copy={<>No app downloads. No endless messages.<br/>Just your files, printed your way.</>}/>
    <div className="m-steps">
     {[['Scan','Open your shop’s QR code.'],['Upload','Drop in your documents.'],['Customize','Pick your pages, copies and colour.'],['Collect','Track your order. Pick up your prints.']].map(([title,copy],i)=>(
      <article key={title}>
       <div className={'m-step-art step-'+i}>{i===0?<div className="m-qr-object"><QR/></div>:i===1?art('file-card-fan'):i===2?<Settings/>:art('mini-printer')}</div>
       <span className="m-step-number">0{i+1}</span>
       <h3>{title}</h3>
       <p>{copy}</p>
       {i<3&&<svg className="m-step-arrow" viewBox="0 0 90 30" aria-hidden="true"><path d="M4 21Q34-9 79 15m-12-9 13 9-14 5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>}
      </article>
     ))}
    </div>
   </section>

   <section className="m-showcase" id="dashboard">
    <Heading kicker="MEET YOUR NEW PRINT DESK" title={<>A busy shop.<br/>A beautifully calm dashboard.</>} copy={<>Every file. Every preference. Every order.<br/><a href="/demo">Explore the interactive demo ↗</a></>}/>
    <div className="m-dashboard">
     <aside>
      <b>{brand.name}<em>WORKSPACE</em></b>
      {[['Overview','◫ Overview'],['Live orders','▤ Live orders'],['Print queue','▥ Print queue'],['Revenue','↗ Revenue'],['Shop QR','▦ Shop QR']].map(([key,label])=>(
       <span role="button" tabIndex={0} className={navView===key?'selected':''} key={key} onClick={()=>{setNavView(key);setToast('Viewing sample '+key.toLowerCase()+'.');}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setNavView(key);setToast('Viewing sample '+key.toLowerCase()+'.');}}}>{label}</span>
      ))}
      <small>Sample shop<br/>Sunshine Print Studio</small>
     </aside>
     <div className="m-dash-main">
      <div className="m-dash-top">
       <div><small>GOOD MORNING, SUNSHINE</small><h3>Let’s make a great print day.</h3></div>
       <span className="m-sample">● Sample data</span>
      </div>
      <div className="m-widgets">
       <div><span>Orders today</span><strong>24 <small>↗ 6 new</small></strong><div className="m-bars">{[25,45,36,65,50,80,68,100].map((h,i)=><i key={i} style={{height:h+'%'}}/>)}</div></div>
       <div><span>In the queue</span><strong>{String(orders.filter(o=>o.status!=='Ready').length).padStart(2,'0')}</strong><p>Everything in its place.</p></div>
       <div><span>Sample verified revenue</span><strong>₹1,840</strong><p>Today’s recorded payments</p></div>
      </div>
      <div className="m-order-toolbar">
       <h4>Incoming orders <span>{orders.length}</span></h4>
       <div role="tablist" aria-label="Sample order filter">
        {['All orders','New','Printing','Ready'].map(t=><button role="tab" aria-selected={tab===t} key={t} onClick={()=>setTab(t)}>{t}</button>)}
       </div>
      </div>
      <div className="m-order-table">
       <div className="m-table-head"><span>DOCUMENT / ORDER</span><span>PRINT PREFERENCES</span><span>STATUS</span><span>AMOUNT</span><span/></div>
       {orders.filter(o=>tab==='All orders'||o.status===tab).map(o=>(
        <div className="m-order-row" key={o.id}>
         <div><i>PDF</i><span><b>{o.name}</b><small>PF-{o.id} · Sample customer</small></span></div>
         <span>{o.settings}</span>
         <span className={'m-pill '+o.status.toLowerCase()}>{o.status}</span>
         <b>{o.price}</b>
         <button aria-label={'Advance sample order '+o.id} disabled={o.status==='Ready'} onClick={()=>{
          const next=o.status==='New'?'Printing':'Ready';
          setOrders(orders.map(x=>x.id===o.id?{...x,status:next}:x));
          setToast('Sample order PF-'+o.id+' moved to '+next+'.');
         }}>{o.status==='Ready'?'✓':'→'}</button>
        </div>
       ))}
       {!orders.some(o=>tab==='All orders'||o.status===tab)&&<p className="m-empty">All clear in this view.</p>}
      </div>
      <div className="m-demo-bottom">
       <span role="status">{toast||'Try the filters or advance a sample order →'}</span>
       <button onClick={()=>{setOrders(initial);setTab('All orders');setNavView('Live orders');setToast('Demo reset.');}}>Reset demo ↺</button>
      </div>
     </div>
    </div>
    <p className="m-showcase-note">Isolated sample data. No real orders or payments are created.</p>
   </section>

   <section className="m-section" id="features">
    <Heading kicker="SMALL DETAILS. SMOOTHER DAYS." title={<>All the good stuff.<br/>In one place.</>} copy={<>Built for the person printing.<br/>And the people behind the counter.</>}/>
    <div className="m-bento">
     <article className="m-feature m-wide m-lime"><div><span className="m-icon">01 / CONNECT</span><h3>QR-Based Uploads</h3><p>One scan connects your customer<br/>directly to your print desk.</p></div><div className="m-upload-mini"><QR/><span>↑ &nbsp; assignment.pdf <b>✓</b></span><span>↑ &nbsp; resume.pdf <b>✓</b></span></div></article>
     <article className="m-feature m-queue"><span className="m-icon">02 / ORGANIZE</span><h3>Smart Print Queue</h3><p>Keep every request in order.</p>{art('queue-tokens')}</article>
     <article className="m-feature m-settings-card"><span className="m-icon">03 / PERSONALIZE</span><h3>Flexible Print Settings</h3><p>The little details, handled upfront.</p><Settings/></article>
     <article className="m-feature m-dark"><span className="m-icon">04 / PROTECT</span><h3>Secure Document Storage</h3><p>Private files. Authorized shop access.</p><Lock/></article>
     <article className="m-feature m-tracking"><span className="m-icon">05 / STAY UPDATED</span><h3>Live Order Tracking</h3><p>A private link. One less “is it ready?”</p><div className="m-track"><span>PF-0042 <b>Ready to collect</b></span><div>✓<i/>✓<i/>✓<i/>●</div><small>Received &nbsp; &nbsp; Printing &nbsp; &nbsp; Ready</small></div></article>
     <article className="m-feature m-wide m-revenue"><div><span className="m-icon">06 / UNDERSTAND</span><h3>Revenue Analytics</h3><p>A clear view of verified payments.</p><small>Illustrative chart · sample data</small></div><div className="m-chart"><strong>₹1,840 <small>Today</small></strong><div>{[32,53,42,76,61,90,73].map((h,i)=><i key={i} style={{height:h+'%'}}><span>{['M','T','W','T','F','S','S'][i]}</span></i>)}</div></div></article>
    </div>
   </section>

   <section className="m-section m-comparison">
    <Heading kicker="SAME PRINTS. A BETTER WAY." title="Leave the back-and-forth behind."/>
    <div className="m-compare-grid">
     {[['The traditional way','Share your personal number','Send files through chat','Repeat every print instruction','Ask “is it ready?” again'],['The '+brand.name+' way','Scan your shop’s QR','Upload straight to the queue','Set preferences once','Follow your private tracking link']].map(([title,...items],i)=>(
      <article key={title}>
       <div className="m-compare-illustration" aria-hidden="true">{art(i ? 'mini-printer' : 'file-card-fan')}</div><div className="m-compare-title"><span>{i?'✦':'↶'}</span><h3>{title}</h3></div>
       {items.map(t=><p key={t}><i>{i?'✓':'×'}</i>{t}</p>)}
       {i?<div className="m-ready">✓ &nbsp; Your prints are ready. <span>PF-0042</span></div>:<div className="m-chat"><span>“Which file was it?”</span><span>“2 copies, black & white…”</span></div>}
      </article>
     ))}
    </div>
   </section>

   <section className="m-privacy" id="privacy">
    <Lock/>
    <div>
     <span className="m-kicker">YOUR FILES STAY YOURS</span>
     <h2>Print it. Collect it.<br/>We’ll handle the cleanup.</h2>
     <div className="m-privacy-points"><span>✓ Private local storage</span><span>✓ Restricted shop access</span><span>✓ Scheduled file deletion</span></div>
     <p>Files expire 24 hours after completion or cancellation. Cleanup runs while the server is online and resumes at startup. Downloads and printed copies are managed by the shop.</p>
     <a href="/document-policy">Read the retention policy ↗</a>
    </div>
   </section>

   <section className="m-section" id="pricing">
    <Heading kicker="A LITTLE INVESTMENT. A LOT LESS ADMIN." title="Your shop. Your pace. Your plan." copy={<>Start with a 14-day trial.<br/>No automatic charges.</>}/>
    <div className="m-mobile-plan-features"><b>Included in every plan</b><p>Shop QR & uploads · Print queue & settings · Order tracking · Verified payments & receipts · Order history & revenue</p></div><div className="m-pricing">
     {plans.map((p,i)=>(
      <article className={i===1?'featured':''} key={p.id}>
       <div className="m-plan-title"><h3>{p.name}</h3>{i===1&&<span>ROOM TO GROW</span>}</div>
       <p>{['For your first digital print desk.','For a growing shop and team.','For a larger printing team.'][i]}</p>
       <div className="m-price">₹{p.price}<small>/ month</small></div>
       <a className="m-button" href={'/register?plan='+p.id}>Start Free Trial <span>↗</span></a>
       <ul>
        <li>✓ Shop QR & customer uploads</li>
        <li>✓ Queue, settings & order tracking</li>
        <li>✓ Verified payments & receipts</li>
        <li>✓ {p.staff} staff {p.staff===1?'account':'accounts'}</li>
        <li>✓ Order history & revenue view</li>
       </ul>
       {i===2&&<small>Multi-branch tools are planned.</small>}
      </article>
     ))}
    </div>
    <p className="m-pricing-note">Proposed prices. Paid access requires verified administrator activation. Printing charges are set separately by each shop.</p>
   </section>

   <section className="m-faq" id="faqs">
    <div>
     <span className="m-kicker">GOOD QUESTION.</span>
     <h2>A few things<br/>worth knowing.</h2>
     <p>Still have something on your mind?</p>
     <a href="/contact">Let’s talk ↗</a>
     {art('paper-mascot')}
    </div>
    <div>
     {faqs.map(([q,a],i)=>(
      <article className={'m-faq-item '+(open===i?'is-open':'')} key={q}>
       <h3>
        <button aria-expanded={open===i} aria-controls={'faq-answer-'+i} onClick={()=>setOpen(open===i?null:i)}>
         {q}<span>{open===i?'−':'+'}</span>
        </button>
       </h3>
       <div id={'faq-answer-'+i} className="m-faq-answer" inert={open!==i}><div><p>{a}</p></div></div>
      </article>
     ))}
    </div>
   </section>

   <section className="m-final">
    <div>
     <span className="m-kicker">A BETTER PRINT DAY STARTS HERE</span>
     <h2>Less waiting.<br/>More printing.</h2>
     <a href="/register" className="m-button">Start Free Trial <span>↗</span></a>
     <small>14 days to find your flow.</small>
    </div>
    {art('mini-printer')}
    <span className="m-final-spark" aria-hidden="true">✦</span>
   </section>

   <footer className="m-footer">
    <div>
     <a className="m-footer-brand" href="/">{brand.name}<span>by {brand.company}</span></a>
     <p>Printing made effortless.</p>
    </div>
    {[
     {title:'Product',links:[['How it works','#how-it-works'],['Features','#features'],['Pricing','#pricing'],['Try the demo','/demo']]},
     {title:'Support',links:[['Help centre','/help'],['Contact us','/contact'],['About '+brand.company,'/about']]},
     {title:'Legal',links:[['Privacy','/privacy'],['Terms','/terms'],['Refund policy','/refund-policy'],['Document retention','/document-policy']]}
    ].map(group=>(
     <div key={group.title}>
      <b>{group.title}</b>
      {group.links.map(([label,href])=><a key={href} href={href}>{label}</a>)}
     </div>
    ))}
    <div className="m-footer-bottom">
     <span>© 2026 {brand.company}. All rights reserved.</span>
     <span>Local pilot · Email delivery and automated billing are not activated.</span>
    </div>
   </footer>
  </div>
 );
}


