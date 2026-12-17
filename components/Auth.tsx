'use client';
import {useState} from 'react';
import {useForm} from 'react-hook-form';
import {send,Notice,Field} from './ui';

export function Auth({register=false}:{register?:boolean}){
 const{register:field,handleSubmit,watch,formState:{isSubmitting}}=useForm();
 const[error,setError]=useState('');
 const pw=watch('password')||'';

 return (
  <section className="auth-panel panel">
   <span className="eyebrow">{register?'START YOUR PRINTFLOW JOURNEY':'WELCOME BACK'}</span>
   <h1>{register?'A better day at your print shop.':'Your print desk awaits.'}</h1>
   <p>{register?'Create your local owner account. Your shop starts with a 14-day trial.':'Sign in to manage your shop and incoming orders.'}</p>
   <Notice>Local pilot: email verification and email-based password recovery are not configured.</Notice>
   <form onSubmit={handleSubmit(async values=>{
    setError('');
    try{
     const result=await send('auth/'+(register?'register':'login'),values);
     const next=new URLSearchParams(location.search).get('next');
     location.href=next?.startsWith('/invite/')?next:result.redirect;
    }catch(e){setError((e as Error).message);}
   })}>
    {register&&(
     <div className="form-grid">
      <Field label="Full name"><input {...field('name',{required:true})} autoComplete="name" placeholder="Your name" required/></Field>
      <Field label="Mobile number"><input {...field('phone')} autoComplete="tel" type="tel" placeholder="10-digit mobile"/></Field>
     </div>
    )}
    <Field label="Email address"><input {...field('email',{required:true})} type="email" autoComplete="email" placeholder="you@printshop.com" required/></Field>
    <Field label="Password">
     <input {...field('password',{required:true})} type="password" minLength={register?12:undefined} maxLength={128} autoComplete={register?'new-password':'current-password'} placeholder={register?'At least 12 characters':'Enter your password'} required/>
    </Field>
    {register&&(
     <div className="pw-meter">
      <span>Minimum 12 characters</span>
      <strong className={pw.length>=12?'ok':''}>{pw.length}/12 {pw.length>=12?'✓':''}</strong>
     </div>
    )}
    {register&&(
     <>
      <Field label="Confirm password">
       <input {...field('confirm',{required:true})} type="password" autoComplete="new-password" placeholder="Re-enter password" required/>
      </Field>
      <label className="check">
       <input type="checkbox" {...field('terms',{required:true})} required/>
       <span>I agree to the <a href="/terms">pilot terms</a> and <a href="/privacy">privacy notice</a>.</span>
      </label>
     </>
    )}
    <Notice tone="error">{error}</Notice>
    <div className="actions">
     <button className="btn full" disabled={isSubmitting}>
      {isSubmitting?'Please wait…':register?'Create account →':'Sign in →'}
     </button>
    </div>
   </form>
   <div className="auth-footer-links">
    <a href={register?'/login':'/register'}>{register?'Already registered? Sign in':'New here? Create an account'}</a>
    {!register&&<a href="/forgot-password">Forgot password?</a>}
   </div>
  </section>
 );
}
