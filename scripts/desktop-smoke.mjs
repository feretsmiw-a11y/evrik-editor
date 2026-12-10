// Run the actual unpacked Electron build, not the Vite development server.
// Linux requires a display (for CI: xvfb-run -a npm run test:desktop).
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
import { mkdtemp, rm } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { exerciseEditor } from './ui-actions.mjs';

const executablePath=process.env.EVRIK_DESKTOP;
if(!executablePath)throw new Error('Set EVRIK_DESKTOP to the unpacked Electron executable');
const userData=await mkdtemp(path.join(os.tmpdir(),'evrik-desktop-test-'));
let browser;const env={...process.env};delete env.ELECTRON_RUN_AS_NODE;
try{
  browser=await puppeteer.launch({executablePath:path.resolve(executablePath),ignoreDefaultArgs:true,defaultViewport:null,
    args:['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=0',`--user-data-dir=${userData}`],
    env,timeout:45000,dumpio:process.env.EVRIK_DEBUG_BROWSER==='1'});
  const page=(await browser.pages())[0];
  await page.waitForFunction(()=>window.evrikDesktop?.isDesktop&&document.querySelector('.ae-menu-trigger'),{timeout:25000});
  assert.ok(page.url().startsWith('file:'),`Expected packaged file URL, got ${page.url()}`);
  await exerciseEditor(page);
  console.log('Packaged Electron interaction passed.');
}finally{await browser?.close();await rm(userData,{recursive:true,force:true,maxRetries:5,retryDelay:500})}
