import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import { exerciseEditor } from './ui-actions.mjs';

const executablePath=process.env.EVRIK_CHROME;
if(!executablePath)throw new Error('Set EVRIK_CHROME to a Chrome or Chromium executable');
const server=await createServer({server:{host:'127.0.0.1',port:0},logLevel:'error'});
let browser;
try{
  await server.listen();
  const args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'];
  if(process.env.EVRIK_CHROME_SHELL==='1')args.push('--no-zygote','--in-process-gpu','--disable-features=AudioServiceOutOfProcess,IsolateOrigins,site-per-process','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader');
  browser=await puppeteer.launch({executablePath,headless:true,args,ignoreDefaultArgs:['--mute-audio']});
  for(const viewport of [{width:1024,height:660},{width:1440,height:900},{width:1920,height:1080}]){
    const page=await browser.newPage();await page.setViewport(viewport);
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/`,{waitUntil:'domcontentloaded'});
    console.log(`Testing pointer interaction at ${viewport.width}x${viewport.height}`);await exerciseEditor(page);await page.close();
  }
}finally{await browser?.close();await server.close()}
