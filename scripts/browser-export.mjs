// Optional end-to-end test. Set EVRIK_CHROME to a Chromium/Chrome executable.
// It imports a deterministic video/audio fixture and decodes the exported WebM.
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';

const executablePath=process.env.EVRIK_CHROME;
const timingCheck=process.env.EVRIK_TIMING_CHECK==='1';
if(!executablePath)throw new Error('Set EVRIK_CHROME to a Chrome or Chromium executable');
const server=await createServer({server:{host:'127.0.0.1',port:0},logLevel:'error'});
let browser;
try{
  await server.listen();
  const url=`http://127.0.0.1:${server.httpServer.address().port}/`;
  const args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'];
  // The optional Lambda headless-shell binary needs software-rendering flags;
  // normal Chrome on CI should use Puppeteer's standard headless settings.
  if(process.env.EVRIK_CHROME_SHELL==='1')args.push('--no-zygote','--in-process-gpu','--disable-features=AudioServiceOutOfProcess,IsolateOrigins,site-per-process','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader');
  browser=await puppeteer.launch({executablePath,headless:true,args,ignoreDefaultArgs:['--mute-audio'],dumpio:process.env.EVRIK_DEBUG_BROWSER==='1'});
  const page=await browser.newPage();await page.setViewport({width:1440,height:900});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.evaluate(()=>{
    window.__exported=[];window.__canvasWasAttached=[];
    const objectURL=URL.createObjectURL.bind(URL);URL.createObjectURL=blob=>{if(blob.type.startsWith('video/webm')&&!(blob instanceof File))window.__exported.push(blob);return objectURL(blob)};
    const capture=HTMLCanvasElement.prototype.captureStream;HTMLCanvasElement.prototype.captureStream=function(...args){window.__canvasWasAttached.push(this.isConnected);return capture.apply(this,args)};
    const anchorClick=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(!this.download.endsWith('.webm'))anchorClick.call(this)};
  });
  await page.$eval('.right-tabs button:nth-child(3)',button=>button.click());
  await page.evaluate(duration=>{for(const [id,value] of [['compWidth','320'],['compHeight','240'],['compFps','10'],['compDuration',duration]])document.getElementById(id).value=value;document.querySelector('.settings-dialog').requestSubmit();document.querySelector('#jumpStart').click()},timingCheck?'2':'1');
  const input=await page.$('#fileInput');await input.uploadFile('scripts/fixtures/color-change-tone.webm');
  await page.waitForFunction(()=>document.querySelector('#sourceVideo')?.readyState>=2,{timeout:15000});
  // Exercise real media seeking and in-point trimming, then undo before export.
  await page.evaluate(()=>{for(let i=0;i<4;i++)document.querySelector('#stepForward').click()});
  await page.waitForFunction(()=>{const v=document.querySelector('#sourceVideo');return !v.seeking&&Math.abs(v.currentTime-.4)<.06},{timeout:15000});
  await page.$eval('#trimIn',button=>button.click());
  await page.waitForFunction(()=>{const v=document.querySelector('#sourceVideo');return !v.seeking&&Math.abs(v.currentTime-.4)<.06&&document.querySelector('#toast').textContent.includes('Начало слоя')},{timeout:15000});
  await page.evaluate(()=>{for(let i=0;i<4;i++)document.querySelector('#stepForward').click();document.querySelector('#trimOut').click();for(let i=0;i<2;i++)document.querySelector('#stepBack').click()});
  await page.keyboard.press('BracketLeft');
  await page.waitForFunction(()=>{const v=document.querySelector('#sourceVideo');return !v.seeking&&Math.abs(v.currentTime-.4)<.06&&document.querySelector('#toast').textContent.includes('совмещено')},{timeout:15000});
  await page.evaluate(()=>{for(let i=0;i<3;i++)document.querySelector('#undoBtn').click();document.querySelector('#jumpStart').click()});
  await page.$eval('[data-select="title"] .layer-eye',button=>button.click());
  await page.$eval('[data-select="grain"] .layer-eye',button=>button.click());
  await page.$eval('#exportBtn',button=>button.click());
  await page.waitForFunction(()=>!document.querySelector('.export-dialog'),{timeout:25000});
  const result=await page.evaluate(async timingCheck=>{
    const status=document.querySelector('#toast').textContent,blob=window.__exported.at(-1);
    if(!blob)return {status,attached:window.__canvasWasAttached,size:0};
    const audio=new AudioContext();let audioResult;
    try{const decoded=await audio.decodeAudioData(await blob.arrayBuffer()),data=decoded.getChannelData(0);let sum=0;for(const sample of data)sum+=sample*sample;audioResult={duration:decoded.duration,rms:Math.sqrt(sum/data.length)}}catch(error){audioResult={error:error.message}}
    await audio.close();
    const video=document.createElement('video'),url=URL.createObjectURL(blob);video.muted=true;video.src=url;
    await new Promise((resolve,reject)=>{video.onloadedmetadata=resolve;video.onerror=()=>reject(new Error('Exported video cannot be decoded'))});
    if(!Number.isFinite(video.duration)){video.currentTime=1e101;await new Promise(resolve=>{video.onseeked=resolve})}
    const canvas=document.createElement('canvas');canvas.width=1;canvas.height=1;const ctx=canvas.getContext('2d');
    const pixels=[];for(const time of timingCheck?[.2,1.6]:[.2]){video.currentTime=Math.min(time,Math.max(.01,video.duration-.05));await new Promise(resolve=>{video.onseeked=resolve});ctx.drawImage(video,0,0,1,1);pixels.push(Array.from(ctx.getImageData(0,0,1,1).data))}URL.revokeObjectURL(url);
    return {status,attached:window.__canvasWasAttached,size:blob.size,audio:audioResult,pixels};
  },timingCheck);
  assert.equal(errors.length,0,`Browser errors: ${errors.join('; ')}`);
  assert.match(result.status,/Готово/);assert.deepEqual(result.attached,[true]);
  assert.ok(result.size>1024,`Export was empty: ${JSON.stringify(result)}`);
  assert.ok(result.audio?.rms>.01,`Audio missing: ${JSON.stringify(result.audio)}`);
  assert.ok(result.pixels[0][2]>140&&result.pixels[0][0]<100,`Unexpected early video frame: ${result.pixels[0]}`);
  if(timingCheck)assert.ok(result.pixels[1][0]>140&&result.pixels[1][2]<100,`Unexpected later video frame: ${result.pixels[1]}`);
  console.log(`Browser WebM export passed: ${result.size} bytes, audio RMS ${result.audio.rms.toFixed(3)}, frames ${result.pixels.map(pixel=>pixel.join(',')).join(' / ')}`);
  // Check actual encoded pixels, not just CSS or mocked canvas calls. A solid red image
  // is used here; grayscale removes its red cast
  // and the fade must make the first sample darker than the later one.
  if(!timingCheck){
    await page.evaluate(async()=>{document.querySelector('#jumpStart').click();document.querySelector('.track-label.selected .layer-eye').click();const canvas=document.createElement('canvas');canvas.width=320;canvas.height=240;const ctx=canvas.getContext('2d');ctx.fillStyle='#ff0000';ctx.fillRect(0,0,320,240);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));const files=new DataTransfer();files.items.add(new File([blob],'red.png',{type:'image/png'}));const input=document.querySelector('#fileInput');input.files=files.files;input.dispatchEvent(new Event('change',{bubbles:true}))});
    await page.waitForFunction(()=>document.querySelector('#sourceImage')?.naturalWidth>0,{timeout:10000});
    await page.evaluate(()=>{const fade=document.querySelector('#fadeIn');fade.value='1';fade.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('.add-effect').click();document.querySelector('[data-effect-name="Чёрно-белый"]').click();const range=document.querySelector('[data-effect-range="0"]');range.value='100';range.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#jumpStart').click();document.querySelector('#exportBtn').click()});
    await page.waitForFunction(()=>!document.querySelector('.export-dialog'),{timeout:25000});
    const graded=await page.evaluate(async()=>{const blob=window.__exported.at(-1);if(!blob||window.__exported.length<2)return {error:document.querySelector('#toast').textContent};const video=document.createElement('video'),url=URL.createObjectURL(blob);video.muted=true;video.src=url;await new Promise((resolve,reject)=>{video.onloadedmetadata=resolve;video.onerror=()=>reject(new Error('Cannot decode graded export'))});if(!Number.isFinite(video.duration)){video.currentTime=1e101;await new Promise(resolve=>video.onseeked=resolve)}const canvas=document.createElement('canvas');canvas.width=1;canvas.height=1;const ctx=canvas.getContext('2d'),pixels=[];for(const time of [.2,.8]){video.currentTime=Math.min(time,Math.max(.01,video.duration-.05));await new Promise(resolve=>video.onseeked=resolve);ctx.drawImage(video,0,0,1,1);pixels.push(Array.from(ctx.getImageData(0,0,1,1).data))}URL.revokeObjectURL(url);return {pixels}});
    assert.ok(!graded.error,`Graded export failed: ${JSON.stringify(graded)}`);const [early,late]=graded.pixels;
    assert.ok(Math.max(...late.slice(0,3))-Math.min(...late.slice(0,3))<20,`Grayscale not rendered: ${late}`);
    assert.ok(late[0]>early[0]+3,`Fade not rendered: ${JSON.stringify(graded.pixels)}`);
    console.log(`Transition and effect export passed: ${graded.pixels.map(pixel=>pixel.join(',')).join(' / ')}`);
    // A red incoming image dissolves over a blue lower image. Verify both
    // channels survive in a decoded WebM frame, not merely in the preview.
    await page.evaluate(async()=>{document.querySelector('#jumpStart').click();const canvas=document.createElement('canvas');canvas.width=320;canvas.height=240;const ctx=canvas.getContext('2d');ctx.fillStyle='#0000ff';ctx.fillRect(0,0,320,240);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));const files=new DataTransfer();files.items.add(new File([blob],'blue.png',{type:'image/png'}));const input=document.querySelector('#fileInput');input.files=files.files;input.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('#layerDown').click();const red=[...document.querySelectorAll('.track-label')].find(el=>el.querySelector('.layer-name')?.textContent==='red.png');if(!red)throw Error('Red layer not found');red.click()});
    await page.waitForFunction(()=>[...document.querySelectorAll('.preview-scene img[data-layer-id]')].filter(el=>el.naturalWidth>0).length>=2,{timeout:10000});
    await page.evaluate(()=>{document.querySelector('[data-effect-toggle="0"]').click();document.querySelector('[data-cross-dissolve]').click();document.querySelector('#jumpStart').click();document.querySelector('#exportBtn').click()});
    await page.waitForFunction(()=>!document.querySelector('.export-dialog'),{timeout:25000});
    const mixed=await page.evaluate(async()=>{if(window.__exported.length<3)throw Error(document.querySelector('#toast').textContent);const video=document.createElement('video'),url=URL.createObjectURL(window.__exported.at(-1));video.muted=true;video.src=url;await new Promise((resolve,reject)=>{video.onloadedmetadata=resolve;video.onerror=reject});if(!Number.isFinite(video.duration)){video.currentTime=1e101;await new Promise(resolve=>video.onseeked=resolve)}video.currentTime=Math.min(.6,Math.max(.01,video.duration-.05));await new Promise(resolve=>video.onseeked=resolve);const canvas=document.createElement('canvas');canvas.width=1;canvas.height=1;const ctx=canvas.getContext('2d');ctx.drawImage(video,0,0,1,1);const pixel=Array.from(ctx.getImageData(0,0,1,1).data);URL.revokeObjectURL(url);return pixel});
    assert.ok(mixed[0]>10&&mixed[2]>10,`Cross dissolve did not mix both layers: ${mixed}`);console.log(`Cross dissolve WebM frame passed: ${mixed}`);
    await page.evaluate(()=>{const select=document.querySelector('#transitionType');select.value='iris';select.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('#jumpStart').click();document.querySelector('#exportBtn').click()});
    await page.waitForFunction(()=>!document.querySelector('.export-dialog'),{timeout:25000});
    const iris=await page.evaluate(async()=>{if(window.__exported.length<4)throw Error(document.querySelector('#toast').textContent);const video=document.createElement('video'),url=URL.createObjectURL(window.__exported.at(-1));video.muted=true;video.src=url;await new Promise((resolve,reject)=>{video.onloadedmetadata=resolve;video.onerror=reject});if(!Number.isFinite(video.duration)){video.currentTime=1e101;await new Promise(resolve=>video.onseeked=resolve)}video.currentTime=Math.min(.6,Math.max(.01,video.duration-.05));await new Promise(resolve=>video.onseeked=resolve);const canvas=document.createElement('canvas');canvas.width=320;canvas.height=240;const ctx=canvas.getContext('2d');ctx.drawImage(video,0,0,320,240);const center=Array.from(ctx.getImageData(160,120,1,1).data),corner=Array.from(ctx.getImageData(5,5,1,1).data);URL.revokeObjectURL(url);return {center,corner}});
    assert.ok(iris.center[0]>120&&iris.corner[2]>120,`Iris transition not captured: ${JSON.stringify(iris)}`);console.log(`Iris WebM frame passed: ${JSON.stringify(iris)}`);


  }

}finally{await browser?.close();await server.close()}
