export async function register(){if(process.env.NEXT_RUNTIME==='nodejs'){const {cleanup}=await import('./lib/cleanup');cleanup();const timer=setInterval(cleanup,60000);timer.unref();}}
