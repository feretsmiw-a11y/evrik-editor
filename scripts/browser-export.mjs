// Optional end-to-end test. Set EVRIK_CHROME to a Chromium/Chrome executable.
// It records real browser-generated video/audio, imports it, and decodes WebM.
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';

const executablePath=process.env.EVRIK_CHROME;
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
  const sourceSize=await page.evaluate(async()=>{
    if(!MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus'))throw new Error('VP8/Opus recording is unavailable');
    const canvas=document.createElement('canvas');canvas.width=320;canvas.height=240;document.body.append(canvas);
    const ctx=canvas.getContext('2d');const stream=canvas.captureStream(15);
    const monitor=document.createElement('video');monitor.muted=true;monitor.srcObject=stream;document.body.append(monitor);monitor.play().catch(()=>{});
    const audio=new AudioContext();await audio.resume();const destination=audio.createMediaStreamDestination(),oscillator=audio.createOscillator(),gain=audio.createGain();
    oscillator.frequency.value=440;gain.gain.value=.4;oscillator.connect(gain).connect(destination);oscillator.start();destination.stream.getAudioTracks().forEach(track=>stream.addTrack(track));
    const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8,opus'}),chunks=[];
    recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
    const stopped=new Promise((resolve,reject)=>{recorder.onstop=resolve;recorder.onerror=e=>reject(e.error)});
    const paint=setInterval(()=>{ctx.fillStyle='#0000f0';ctx.fillRect(0,0,320,240)},30);
    await new Promise(resolve=>setTimeout(resolve,250));recorder.start(100);await new Promise(resolve=>setTimeout(resolve,1700));
    clearInterval(paint);recorder.stop();await stopped;oscillator.stop();await audio.close();stream.getTracks().forEach(track=>track.stop());canvas.remove();monitor.remove();
    window.__sourceFile=new File(chunks,'browser-source.webm',{type:'video/webm'});
    window.__exported=[];window.__canvasWasAttached=[];
    const objectURL=URL.createObjectURL.bind(URL);URL.createObjectURL=blob=>{if(blob.type.startsWith('video/webm')&&!(blob instanceof File))window.__exported.push(blob);return objectURL(blob)};
    const capture=HTMLCanvasElement.prototype.captureStream;HTMLCanvasElement.prototype.captureStream=function(...args){window.__canvasWasAttached.push(this.isConnected);return capture.apply(this,args)};
    const anchorClick=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(!this.download.endsWith('.webm'))anchorClick.call(this)};
    const probe=new AudioContext(),decoded=await probe.decodeAudioData(await window.__sourceFile.arrayBuffer()),data=decoded.getChannelData(0);let energy=0;for(const value of data)energy+=value*value;await probe.close();return {size:window.__sourceFile.size,rms:Math.sqrt(energy/data.length)};
  });
  assert.ok(sourceSize.size>1024,`Source media was not recorded: ${JSON.stringify(sourceSize)}`);assert.ok(sourceSize.rms>.01,`Source audio was not recorded: ${JSON.stringify(sourceSize)}`);
  await page.$eval('.right-tabs button:nth-child(3)',button=>button.click());
  await page.evaluate(()=>{for(const [id,value] of [['compWidth','320'],['compHeight','240'],['compFps','10'],['compDuration','1']])document.getElementById(id).value=value;document.querySelector('.settings-dialog').requestSubmit();document.querySelector('#jumpStart').click()});
  await page.evaluate(()=>{const input=document.querySelector('#fileInput'),files=new DataTransfer();files.items.add(window.__sourceFile);input.files=files.files;input.dispatchEvent(new Event('change',{bubbles:true}))});
  await page.waitForFunction(()=>document.querySelector('#sourceVideo')?.readyState>=2,{timeout:15000});
  await page.$eval('[data-select="title"] .layer-eye',button=>button.click());
  await page.$eval('[data-select="grain"] .layer-eye',button=>button.click());
  await page.$eval('#exportBtn',button=>button.click());
  await page.waitForFunction(()=>!document.querySelector('.export-dialog'),{timeout:25000});
  const result=await page.evaluate(async()=>{
    const status=document.querySelector('#toast').textContent,blob=window.__exported.at(-1);
    if(!blob)return {status,attached:window.__canvasWasAttached,size:0};
    const audio=new AudioContext();let audioResult;
    try{const decoded=await audio.decodeAudioData(await blob.arrayBuffer()),data=decoded.getChannelData(0);let sum=0;for(const sample of data)sum+=sample*sample;audioResult={duration:decoded.duration,rms:Math.sqrt(sum/data.length)}}catch(error){audioResult={error:error.message}}
    await audio.close();
    const video=document.createElement('video'),url=URL.createObjectURL(blob);video.muted=true;video.src=url;
    await new Promise((resolve,reject)=>{video.onloadedmetadata=resolve;video.onerror=()=>reject(new Error('Exported video cannot be decoded'))});
    if(!Number.isFinite(video.duration)){video.currentTime=1e101;await new Promise(resolve=>{video.onseeked=resolve})}
    video.currentTime=Math.min(.2,Math.max(.01,video.duration-.05));await new Promise(resolve=>{video.onseeked=resolve});
    const canvas=document.createElement('canvas');canvas.width=1;canvas.height=1;const ctx=canvas.getContext('2d');ctx.drawImage(video,0,0,1,1);const pixel=Array.from(ctx.getImageData(0,0,1,1).data);URL.revokeObjectURL(url);
    return {status,attached:window.__canvasWasAttached,size:blob.size,audio:audioResult,pixel};
  });
  assert.equal(errors.length,0,`Browser errors: ${errors.join('; ')}`);
  assert.match(result.status,/Готово/);assert.deepEqual(result.attached,[true]);
  assert.ok(result.size>1024,`Export was empty: ${JSON.stringify(result)}`);
  assert.ok(result.audio?.rms>.01,`Audio missing: ${JSON.stringify(result.audio)}`);
  assert.ok(result.pixel[2]>140&&result.pixel[0]<100,`Unexpected video frame: ${result.pixel}`);
  console.log(`Browser WebM export passed: ${result.size} bytes, audio RMS ${result.audio.rms.toFixed(3)}, frame ${result.pixel.join(',')}`);
}finally{await browser?.close();await server.close()}
