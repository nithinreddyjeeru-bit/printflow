import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'./tests/browser',timeout:90000,expect:{timeout:15000},workers:1,use:{baseURL:'http://localhost:3001',channel:'msedge',headless:true,trace:'retain-on-failure'},webServer:{command:'npm run dev -- --port 3001',url:'http://localhost:3001',reuseExistingServer:false,timeout:120000,env:{PRINTFLOW_DATA_DIR:join(tmpdir(),'pf-e2e-'+Date.now()),NEXT_PUBLIC_APP_URL:'http://localhost:3001'}}});
