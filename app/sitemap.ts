import {brand} from '@/lib/brand';
export default function sitemap(){return ['','features','how-it-works','pricing','about','contact','help','privacy','terms','refund-policy','document-policy'].map(p=>({url:brand.url+'/'+p}));}
