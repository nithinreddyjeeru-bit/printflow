import type { NextConfig } from 'next';
const config: NextConfig = { serverExternalPackages: ['sharp'], logging:{incomingRequests:false,browserToTerminal:false},devIndicators:false,outputFileTracingExcludes:{'/*':['./.data/**/*','./.data-test/**/*','./legacy/**/*','./test-results/**/*']}, async headers(){return [{source:'/(.*)',headers:[{key:'X-Content-Type-Options',value:'nosniff'},{key:'Referrer-Policy',value:'no-referrer'},{key:'X-Frame-Options',value:'SAMEORIGIN'}]}]}};
export default config;
