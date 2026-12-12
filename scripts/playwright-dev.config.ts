import {defineConfig} from '@playwright/test';
import base from '../playwright.config';
// Run against the user's existing dev server; do not build or start a second app.
export default defineConfig({...base,testDir:'../tests',webServer:undefined,use:{...base.use,baseURL:process.env.PREVIEW_URL||'http://127.0.0.1:3000',launchOptions:process.env.PLAYWRIGHT_GPU==='1'?{args:['--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=gl']}:undefined}});
