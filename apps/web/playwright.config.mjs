import {defineConfig} from '@playwright/test';
const external=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
export default defineConfig({testDir:'./e2e',workers:1,timeout:120000,use:{baseURL:process.env.APP_BASE_URL??'http://127.0.0.1:3333',headless:true,...(external?{launchOptions:{executablePath:external,args:['--no-sandbox','--disable-dev-shm-usage']}}:{})}});
