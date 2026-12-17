'use client';
import {useState} from 'react';
import {brand,money} from '@/lib/brand';
import {defaultRates,defaultPreferences,quoteOrder,transitions} from '@/lib/pricing';
import {PreferencesFields} from './Customer';
import {Field,Notice,OrderStepper,send,Status} from './ui';
import content from '@/lib/home-content.json';

export function Contact(){
 const[message,setMessage]=useState('');
 const[isError,setIsError]=useState(false);
 const[busy,setBusy]=useState(false);
 return (
  <section className="panel">
   <span className="eyebrow">LET’S MAKE PRINTING BETTER</span>
   <h1>Talk to {brand.company}.</h1>
   <p>Questions about your shop, setup or subscriptions? Send a request to the local administrator.</p>
   <form onSubmit={async e=>{
    e.preventDefault();
    setBusy(true);
    setIsError(false);
    const form=e.currentTarget;
    try{
     const result=await send('contact',Object.fromEntries(new FormData(form)));
     setMessage(result.message+' Reference: '+result.id.slice(0,8));
     form.reset();
    }catch(e){
     setIsError(true);
     setMessage((e as Error).message);
    }finally{setBusy(false);}
   }}>
    <div className="form-grid">
     <Field label="Full name"><input name="name" required minLength={2}/></Field>
     <Field label="Email"><input name="email" type="email" required/></Field>
     <Field label="Mobile (optional)"><input name="phone" type="tel"/></Field>
     <Field label="Business name (optional)"><input name="business"/></Field>
    </div>
    <Field label="Subject"><input name="subject" required minLength={3}/></Field>
    <Field label="Message"><textarea name="message" required minLength={10} maxLength={4000}/></Field>
    <input className="honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"/>
    <Notice tone={isError?'error':'success'}>{message}</Notice>
    <button className="btn" disabled={busy}>{busy?'Saving…':'Send message →'}</button>
   </form>
  </section>
 );
}

export function Demo(){
 const[prefs,setPrefs]=useState({...defaultPreferences,copies:2});
 const[status,setStatus]=useState('Submitted');
 let quote:any,error='';
 try{quote=quoteOrder([{pages:20,preferences:prefs}],defaultRates);}
 catch(e){error=(e as Error).message;}

 return (
  <section>
   <div className="panel panel-dark" style={{marginBottom:22}}>
    <span className="eyebrow">INTERACTIVE PRODUCT DEMO · SAMPLE DATA ONLY</span>
    <h1>Take the print desk for a spin.</h1>
    <p style={{marginBottom:0}}>This isolated demo uses a sample 20-page document. No uploads, orders, payments or production records are created.</p>
   </div>
   <div className="demo-grid">
    <article className="panel">
     <span className="eyebrow">CUSTOMER CONFIGURATION</span>
     <h2>Configure your print</h2>
     <PreferencesFields value={prefs} onChange={setPrefs} pages={20} rates={defaultRates}/>
     <Notice tone="error">{error}</Notice>
    </article>
    <article className="panel">
     <span className="eyebrow">VERIFIED PRICING</span>
     <h2>Order summary</h2>
     {quote&&(
      <div className="quote">
       <p>Printed sides <b>{quote.sides}</b></p>
       <p>Physical sheets <b>{quote.sheets}</b></p>
       <p>Printing <b>{money(quote.lines[0].printing)}</b></p>
       <p>Finishing <b>{money(quote.lines[0].finishing)}</b></p>
       <h3>Estimated total <b>{money(quote.total)}</b></h3>
      </div>
     )}
     <p className="muted">Illustrative rates. Duplex reduces paper consumption; pricing is per printed side.</p>
    </article>
   </div>
   <article className="panel">
    <div className="panel-head">
     <div>
      <span className="eyebrow">SHOP WORKFLOW SIMULATION</span>
      <h2>Sample order PF-0042</h2>
     </div>
     <Status value={status}/>
    </div>
    <OrderStepper status={status}/>
    <div className="actions">
     {transitions[status]?.map(s=><button className="btn secondary sm" key={s} onClick={()=>setStatus(s)}>{s}</button>)}
     <button className="text-button" onClick={()=>setStatus('Submitted')}>Reset demo</button>
    </div>
   </article>
  </section>
 );
}

const policies:Record<string,{title:string;paragraphs:string[]}>={
 privacy:{title:'Privacy notice · local pilot',paragraphs:['This pilot stores account details, shop settings, order metadata and uploaded documents on the computer running the server. Supabase and other cloud document storage are not enabled.','Shop owners and authorized staff can access documents for their assigned shop. Customers use an unguessable private tracking link. Anyone with that link can view the associated order; do not share it publicly.','Documents are not used for advertising or AI training. The platform administrator does not have routine document access through the admin portal. The host computer operator can access local storage and must protect that device.','Files expire 24 hours after completion, cancellation or rejection. Abandoned uploads expire after 24 hours; unresolved documents after 7 days. Cleanup runs every minute while the server is running, and at startup.','Locally downloaded files, printed copies and external backups are outside automatic deletion. Transaction metadata remains separately. Contact the local administrator through the contact form for access or deletion requests.','This is an implementation notice for a local pilot. A production privacy policy and applicable legal review are still required before a public launch.']},
 'document-policy':{title:'Document retention',paragraphs:['Completed, cancelled and rejected order documents: expiry is scheduled 24 hours after the terminal status.','Abandoned uploads: 24 hours after upload. Unresolved orders: maximum 7 days after submission.','Expired files become inaccessible immediately. The cleanup worker deletes actual stored bytes, confirms removal, records the result and retries failures every minute while the server runs. A stopped computer cannot execute cleanup; cleanup resumes on startup.','Order history, preferences and payment records remain without the document contents. Shop downloads and physical copies are controlled by the shop, not this deletion worker.']},
 terms:{title:'Pilot terms of use',paragraphs:['PrintFlow coordinates document submission and shop processing. The participating shop supplies the actual printing service and sets its rates.','Upload only documents you are authorized to share. Review the shop, settings, price and retention notice before submitting.','The browser cannot guarantee printer output. Operators must select the correct printer and settings and confirm actual success.','This local pilot has no automatic subscription billing. Proposed plan prices and a 14-day trial are configurable business defaults. Paid activation requires an administrator’s verification.','Availability, email verification and cloud hosting are not guaranteed in this pilot. These interim terms need business and legal review before public commercial use.']},
 'refund-policy':{title:'Payments & refund requests',paragraphs:['Printing payments go directly to the selected shop. A UPI link or screenshot does not prove payment; authorized staff independently verifies receipt of funds.','For incorrect prints, cancelled work or disputed payment, contact the shop using the phone/address on your order. Refunds must be resolved directly with the receiving shop; this pilot does not issue automatic refunds.','For platform subscription questions, submit a support request. No automatic charges occur. A formal commercial refund policy has not yet been activated.']},
 help:{title:'A little help, right when you need it.',paragraphs:['Customers: scan the shop QR or enter its code, upload PDF/JPG/PNG documents, set preferences, calculate the verified price and confirm the order. Keep your private tracking link.','Owners: create an account, set up the shop, configure prices and share your QR. Accept orders, move them into the queue and start printing. Confirm successful output for each file, verify payment and complete the order.','A phone cannot open a localhost QR on another computer. Configure NEXT_PUBLIC_APP_URL with a reachable LAN URL, restart the server and generate the QR again. Camera scanning requires a supported secure browser context; manual code entry remains available.','Forgot a password? Email recovery is not configured. The local host administrator can reset an account with the documented CLI.','For expired files, ask the customer to place a new request. Deleted bytes cannot be restored through order history.']},
 about:{title:'Built for a better print day.',paragraphs:[`${brand.name} is a product by ${brand.company}. It connects customers and print shops through QR-based document submission, clear preferences and an organized queue.`,'The current milestone is one real shop, one customer order and a successful print. Cloud services, silent printing agents, automatic billing and multi-branch management remain deferred.']},
 'forgot-password':{title:'Password recovery',paragraphs:['Email delivery is not configured in this local pilot. No reset email has been sent. Contact the host administrator to reset your account using the local administration command.']},
 'reset-password':{title:'Password reset is not configured',paragraphs:['Ask the local host administrator to reset your password. This page does not accept unsigned or unverified reset tokens.']},
 'verify-email':{title:'Email verification is not configured',paragraphs:['Local accounts can sign in without email verification. Do not treat their email addresses as verified identities. Configure an authentication/email provider before a public launch.']}
};

export function Info({page}:{page:string}){
 if(policies[page]){
  const p=policies[page];
  return (
   <article className="panel prose">
    <span className="eyebrow">{brand.name} BY {brand.company}</span>
    <h1>{p.title}</h1>
    {p.paragraphs.map(t=><p key={t}>{t}</p>)}
    <div className="actions"><a href="/contact" className="btn secondary">Contact support →</a></div>
   </article>
  );
 }
 const index:Record<string,number>={features:7,'how-it-works':4,pricing:11};
 const section=content[index[page]];
 return (
  <article className="panel prose">
   <span className="eyebrow">{brand.name} OVERVIEW</span>
   <h1>{section?.title||'PrintFlow'}</h1>
   <Notice>Core local printing is available. Advanced features and automated billing are planned; see the homepage availability notes.</Notice>
   <div className="source-copy">
    {section?.body.replaceAll('**','').split('\n\n').map((p,i)=><p key={i}>{p.replace(/^### /,'').replace(/^Eyebrow: /,'')}</p>)}
   </div>
   <div className="actions"><a href="/register" className="btn">Get started →</a></div>
  </article>
 );
}
