import {brand} from '@/lib/brand';
export default function robots(){return {rules:{userAgent:'*',allow:'/',disallow:['/api/','/dashboard','/admin','/track/','/s/','/onboarding']},sitemap:brand.url+'/sitemap.xml'};}
