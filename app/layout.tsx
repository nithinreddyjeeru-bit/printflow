import type { Metadata } from 'next';
import { brand } from '@/lib/brand';
import './globals.css';
export const metadata:Metadata={metadataBase:new URL(brand.url),title:{default:brand.name+' by '+brand.company,template:'%s · '+brand.name},description:brand.description,openGraph:{title:brand.name,description:brand.description,type:'website'}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>;}
