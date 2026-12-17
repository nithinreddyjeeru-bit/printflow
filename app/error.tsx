'use client';
export default function ErrorPage({reset}:{reset:()=>void}){return <main className="portal"><h1>Something went wrong.</h1><p>Your saved records are still on the server. Try loading the page again.</p><button className="btn" onClick={reset}>Try again</button></main>;}
