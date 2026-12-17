import { Portal } from '@/components/Portal';
import { cookies } from 'next/headers';
import { redirect,notFound } from 'next/navigation';
import { userFor } from '@/lib/security';
const routes=['login','register','verify-email','forgot-password','reset-password','invite','onboarding','print','s','track','dashboard','admin','demo','features','how-it-works','pricing','about','contact','help','privacy','terms','refund-policy','document-policy'];
export default async function Page({params}:{params:Promise<{route?:string[]}>}){const route=(await params).route||[];if(!routes.includes(route[0]))notFound();if(['dashboard','onboarding','admin'].includes(route[0])){const c=await cookies();const user=userFor(new Request('http://localhost',{headers:{cookie:c.toString()}}));if(!user)redirect('/login');if(route[0]==='admin'&&!user.admin)redirect('/dashboard');}return <Portal route={route}/>;}
