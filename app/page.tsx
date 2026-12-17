import fs from 'node:fs';
import path from 'node:path';
import { brand } from '@/lib/brand';
import { Marketing } from '@/components/Marketing';
import './landing.css';
export default function Home(){const hero=fs.readFileSync(path.join(process.cwd(),'lib/hero.html'),'utf8').replaceAll('{{brand}}',brand.name).replaceAll('{{company}}',brand.company);return <><div className="landing" dangerouslySetInnerHTML={{__html:hero}}/><Marketing/></>;}
