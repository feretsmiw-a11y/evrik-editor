import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';

// Uses real pointer/keyboard events; assertions inspect resulting state.
export async function exerciseEditor(page){
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.waitForSelector('.ae-menu-trigger',{visible:true,timeout:20000});
  const menu=async label=>{const trigger=await page.$$('.ae-menu-trigger');for(const el of trigger)if(await el.evaluate(node=>node.textContent)===label){await el.click();return}throw new Error(`Menu not found: ${label}`)};
  const count=()=>page.$$eval('.track-row',rows=>rows.length);
  const initial=await count();
  await page.click('#renameProject');await page.type('#projectNameInput','Test project');await page.keyboard.press('Enter');assert.equal(await page.$eval('#projectName',el=>el.textContent),'Test project','Project rename dialog failed');await page.click('#undoBtn');assert.equal(await page.$eval('#projectName',el=>el.textContent),'Night drive — тизер','Project rename undo failed');
  await page.keyboard.down('Control');await page.keyboard.press('g');await page.keyboard.up('Control');await page.$eval('#gotoTimeInput',el=>el.value='00:00:04:00');await page.keyboard.press('Enter');assert.equal(await page.$eval('#timeCurrent',el=>el.textContent),'00:00:04:00','Timecode navigation failed');
  await page.click('#timeCurrent');await page.$eval('#gotoTimeInput',el=>el.value='00:00:03:05');await page.keyboard.press('Enter');assert.equal(await page.$eval('#timeCurrent',el=>el.textContent),'00:00:03:05','Timecode restore failed');
  await page.click('#addMarker');await page.click('.timeline-marker',{count:2});await page.waitForSelector('#markerLabel',{visible:true});
  await page.type('#markerLabel','Intro');await page.$eval('#markerTime',el=>el.value='00:00:04:00');await page.keyboard.press('Enter');assert.match(await page.$eval('.timeline-marker',el=>el.title),/Intro.*00:00:04:00/,'Marker edit failed');
  await page.click('#timeCurrent');await page.$eval('#gotoTimeInput',el=>el.value='00:00:03:05');await page.keyboard.press('Enter');await page.click('#nextMarker');assert.equal(await page.$eval('#timeCurrent',el=>el.textContent),'00:00:04:00','Next marker failed');await page.click('.timeline-marker');assert.equal(await page.$eval('#timeCurrent',el=>el.textContent),'00:00:04:00','Marker did not navigate');await page.click('#undoBtn');await page.click('#undoBtn');assert.equal(await page.$$('.timeline-marker').then(els=>els.length),0,'Marker undo failed');await page.click('#timeCurrent');await page.$eval('#gotoTimeInput',el=>el.value='00:00:03:05');await page.keyboard.press('Enter');
  await menu('Композиция');await page.click('[data-menu-command="workFromLayer"]');assert.match(await page.$eval('#workAreaReadout',el=>el.textContent),/00:00:08:05/,'Work area did not match selected layer');await page.click('#undoBtn');
  await menu('Переходы');await page.click('[data-menu-command="crossDissolve"]');assert.equal(await page.$eval('#fadeIn',el=>el.value),'1','Cross dissolve command failed');await page.click('#undoBtn');
  await page.click('#fadeIn',{clickCount:3});await page.keyboard.press('Backspace');await page.type('#fadeIn','8');await page.keyboard.press('Tab');assert.ok(Math.abs(Number(await page.$eval('#sceneTitle',el=>el.style.opacity))-.4)<.01,'Fade preview failed');await page.select('#transitionType','wipe-left');assert.match(await page.$eval('#sceneTitle',el=>el.style.clipPath),/60/,'Wipe preview failed');await page.click('#undoBtn');await page.click('#undoBtn');
  await page.click('.add-effect');await page.click('[data-effect-name="Яркость"]');assert.match(await page.$eval('#sceneTitle',el=>el.style.filter),/brightness/,'Effect preview failed');await page.click('[data-effect-toggle="0"]');assert.equal(await page.$eval('#sceneTitle',el=>el.style.filter),'none','Effect bypass failed');await page.click('#undoBtn');await page.click('#undoBtn');
  await menu('Композиция');await page.click('[data-menu-command="composition"]');await page.waitForSelector('.settings-dialog',{visible:true});await page.click('.settings-dialog [data-modal-close]');
  await menu('Слой');await page.click('[data-menu-command="addLayer"]');assert.equal(await count(),initial+1,'Menu did not add a text layer');
  await menu('Правка');await page.click('[data-menu-command="undoBtn"]');assert.equal(await count(),initial,'Menu undo failed');
  await menu('Правка');await page.click('[data-menu-command="copyLayer"]');
  await page.keyboard.down('Control');await page.keyboard.press('v');await page.keyboard.up('Control');assert.equal(await count(),initial+1,'Keyboard paste did not add a layer');
  assert.equal(await page.$eval('#titleInput',el=>el.value),'NIGHT DRIVE','Pasted text did not match the copied layer');
  await page.click('#undoBtn');assert.equal(await count(),initial,'Undo did not remove the pasted layer');
  await menu('Правка');await page.click('[data-menu-command="pasteLayer"]');assert.equal(await count(),initial+1,'Menu paste did not add a layer');await page.click('#undoBtn');
  await page.focus('#titleInput');await page.keyboard.down('Control');await page.keyboard.press('a');await page.keyboard.press('c');await page.keyboard.press('v');await page.keyboard.up('Control');assert.equal(await count(),initial,'Text clipboard shortcuts should not create layers');
  await page.click('[data-tool-action="text"]');assert.equal(await count(),initial+1,'Toolbar text action failed');
  await page.keyboard.press('Enter');await page.waitForSelector('#layerNameInput',{visible:true});await page.type('#layerNameInput','Opening title');await page.keyboard.press('Enter');
  assert.equal(await page.$eval('.track-label.selected .layer-name',el=>el.textContent),'Opening title','Layer rename failed');assert.equal(await page.$eval('#titleInput',el=>el.value),'НОВЫЙ ТЕКСТ','Renaming changed the title text');
  await page.click('#undoBtn');assert.equal(await page.$eval('.track-label.selected .layer-name',el=>el.textContent),'Титр · НОВЫЙ ТЕКСТ','Undo did not restore layer name');
  const lockedId=await page.$eval('.track-label.selected',el=>el.dataset.select);
  await page.click(`[data-select="${lockedId}"] .layer-lock`);assert.equal(await page.$eval('#titleInput',el=>el.readOnly),true,'Locked layer text is still editable');
  await page.keyboard.press('s');await page.keyboard.press('Delete');assert.equal(await count(),initial+1,'Locked layer was split or deleted');
  await page.click(`[data-select="${lockedId}"] .layer-lock`);assert.equal(await page.$eval('#titleInput',el=>el.readOnly),false,'Unlock did not restore editing');
  await page.keyboard.press('o');assert.equal(await page.$eval('#timeCurrent',el=>el.textContent),'00:00:08:05','O did not jump to the layer out-point');
  await menu('Слой');await page.click('[data-menu-command="layerIn"]');assert.equal(await page.$eval('#timeCurrent',el=>el.textContent),'00:00:03:05','Menu did not jump to the layer in-point');
  const nudgeX=await page.$eval('[data-prop="x"]',el=>Number(el.value)),nudgeY=await page.$eval('[data-prop="y"]',el=>Number(el.value));
  await page.keyboard.press('ArrowRight');assert.equal(await page.$eval('[data-prop="x"]',el=>Number(el.value)),nudgeX+1,'Arrow key did not move the layer one pixel');
  await page.keyboard.down('Shift');await page.keyboard.press('ArrowDown');await page.keyboard.up('Shift');assert.equal(await page.$eval('[data-prop="y"]',el=>Number(el.value)),nudgeY+10,'Shift+arrow did not move the layer ten pixels');
  await page.click('[data-center-position="x"]');assert.equal(await page.$eval('[data-prop="x"]',el=>Number(el.value)),nudgeX,'Center X did not align the layer');assert.equal(await page.$eval('[data-prop="y"]',el=>Number(el.value)),nudgeY+10,'Center X unexpectedly changed Y');
  await page.click('#undoBtn');assert.equal(await page.$eval('[data-prop="x"]',el=>Number(el.value)),nudgeX+1,'Undo did not restore position before centering');
  await page.click('#undoBtn');await page.click('#undoBtn');assert.equal(await page.$eval('[data-prop="x"]',el=>Number(el.value)),nudgeX,'Undo did not restore the nudged position');
  const title=await page.$('.scene-title.dynamic-title'),titleBox=await title?.boundingBox();assert.ok(titleBox&&titleBox.width&&titleBox.height,'New title is not visible in the composition');
  const initialX=await page.$eval('[data-prop="x"]',el=>Number(el.value));
  await page.mouse.move(titleBox.x+titleBox.width/2,titleBox.y+titleBox.height/2);await page.mouse.down();await page.mouse.move(titleBox.x+titleBox.width/2+35,titleBox.y+titleBox.height/2,{steps:5});await page.mouse.up();
  assert.ok(await page.$eval('[data-prop="x"]',el=>Number(el.value))>initialX,'Dragging the title did not move the layer');
  await page.click('#undoBtn');assert.equal(await page.$eval('[data-prop="x"]',el=>Number(el.value)),initialX,'Undo did not restore the dragged position');
  await page.click('#zoomBtn');
  const zoomed=await page.$eval('.scene-title.dynamic-title',el=>{const range=document.createRange();range.selectNodeContents(el);const r=range.getBoundingClientRect(),frame=el.parentElement.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,width:frame.width}});
  await page.mouse.move(zoomed.x,zoomed.y);await page.mouse.down();await page.mouse.move(zoomed.x+30,zoomed.y,{steps:4});await page.mouse.up();
  const zoomedX=await page.$eval('[data-prop="x"]',el=>Number(el.value));assert.ok(Math.abs(zoomedX-initialX-30*1920/zoomed.width)<2,'Preview zoom gave an incorrect drag distance');
  assert.match(await page.$eval('#canvasWrap',el=>el.style.transform),/1.25/,'Preview zoom was lost after drag redraw');
  await page.click('#undoBtn');await page.click('#fitBtn');
  // Parent-space conversion with a rotated, half-size parent and animated position.
  const childId=await page.$eval('.track-label.selected',el=>el.dataset.select);
  await page.click('[data-select="video"]');
  for(const [key,value] of [['rotation','90'],['scale','50']])await page.$eval(`[data-prop="${key}"]`,(el,value)=>{el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}))},value);
  await page.click(`[data-select="${childId}"]`);await page.select('#parentSelect','video');await page.click('[data-key="x,y"]');
  await page.click(`[data-expand-layer="${childId}"]`);
  const propertyKey=`.property-track-row[data-property="x"] [data-keyframe-layer="${childId}"]`;
  await page.click(propertyKey);await page.keyboard.down('Control');await page.keyboard.press('c');await page.keyboard.up('Control');
  await page.click('#stepForward');await page.keyboard.down('Control');await page.keyboard.press('v');await page.keyboard.up('Control');
  assert.equal(await page.$$eval(propertyKey,els=>els.length),2,'Keyframe paste did not add a position key');
  await page.click('#undoBtn');assert.equal(await page.$$eval(propertyKey,els=>els.length),1,'Undo did not remove pasted keyframe');await page.click('#stepBack');await page.click(`[data-expand-layer="${childId}"]`);
  const parented=await page.$eval(`.scene-title[data-layer-id="${childId}"]`,el=>{const range=document.createRange();range.selectNodeContents(el);const r=range.getBoundingClientRect(),frame=el.parentElement.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,width:frame.width}});
  const beforeY=await page.$eval('[data-prop="y"]',el=>Number(el.value));
  await page.mouse.move(parented.x,parented.y);await page.mouse.down();await page.mouse.move(parented.x+25,parented.y,{steps:4});await page.mouse.up();
  assert.ok(Math.abs((await page.$eval('[data-prop="y"]',el=>Number(el.value)))-(beforeY-50*1920/parented.width))<2,'Parent rotation/scale was not inverted during drag');
  await page.click('#undoBtn');assert.equal(await page.$eval('[data-prop="y"]',el=>Number(el.value)),beforeY,'Undo failed for parented drag');
  await page.keyboard.press('ArrowRight');assert.equal(await page.$eval('[data-prop="y"]',el=>Number(el.value)),beforeY-2,'Parented arrow movement did not follow composition coordinates');
  await page.click('[data-center-position="both"]');assert.equal(await page.$eval('[data-prop="y"]',el=>Number(el.value)),beforeY,'Centering did not account for parent transform');
  await page.click('#undoBtn');assert.equal(await page.$eval('[data-prop="y"]',el=>Number(el.value)),beforeY-2,'Undo did not restore parented position');await page.click('#undoBtn');
  for(let i=0;i<4;i++)await page.click('#undoBtn');
  await page.click('[data-tool-action="mask"]');assert.equal(await page.$$eval('.mask-row',rows=>rows.length),1,'Toolbar mask action failed');
  const wheelPanel=async(selector,deltaX,deltaY)=>{const box=await (await page.$(selector)).boundingBox();assert.ok(box,`Missing panel ${selector}`);const viewport=await page.evaluate(()=>({width:innerWidth,height:innerHeight}));const left=Math.max(0,box.x),right=Math.min(viewport.width,box.x+box.width),top=Math.max(0,box.y),bottom=Math.min(viewport.height,box.y+box.height);assert.ok(right-left>10&&bottom>top,`Panel ${selector} is outside the viewport`);await page.mouse.move(left+5,(top+bottom)/2);await page.mouse.wheel({deltaX,deltaY})};
  await page.$eval('.inspector-scroll',el=>{el.scrollTop=0});await wheelPanel('.inspector-scroll',0,550);
  await page.waitForFunction(()=>document.querySelector('.inspector-scroll').scrollTop>10,{timeout:10000});
  await page.click('.add-effect');await page.click('[data-effect-name="Размытие"]');assert.ok(await page.$('.effect-card'),'Effect could not be added from the scrolled inspector');
  await page.click('#muteToggle');assert.equal(await page.$eval('#volumeControl',el=>el.value),'0');await page.click('#muteToggle');assert.notEqual(await page.$eval('#volumeControl',el=>el.value),'0');
  await page.click('#jumpStart');
  const chooserPromise=page.waitForFileChooser({timeout:10000});await page.click('#uploadBtn');const chooser=await chooserPromise;await chooser.accept([path.resolve('scripts/fixtures/color-change-tone.webm')]);
  await page.waitForFunction(()=>document.querySelector('#sourceVideo')?.readyState>=2,{timeout:20000});
  assert.ok(await page.$eval('.asset-list',el=>el.textContent.includes('color-change-tone.webm')),'Video was not imported');
  await page.click('#playBtn');await page.waitForFunction(()=>document.querySelector('#sourceVideo')?.currentTime>.1,{timeout:15000});await page.click('#playBtn');
  const time=await page.$eval('#sourceVideo',video=>video.currentTime);assert.ok(time>.1,'Playback did not advance');
  // Put the original title over the imported video, then click inside the
  // title's full-width box but outside its glyph bounds: the video must win.
  await page.click('[data-select="title"]');await page.keyboard.down('Control');await page.keyboard.down('Alt');await page.keyboard.press('ArrowUp');await page.keyboard.up('Alt');await page.keyboard.up('Control');
  const underTitle=await page.$eval('#sceneTitle',el=>{const range=document.createRange();range.selectNodeContents(el);const text=range.getBoundingClientRect(),frame=el.parentElement.getBoundingClientRect();return {x:frame.left+frame.width*.08,y:text.top+text.height/2,textLeft:text.left}});
  assert.ok(underTitle.x<underTitle.textLeft,'Test point must be outside text');await page.mouse.click(underTitle.x,underTitle.y);
  assert.notEqual(await page.$eval('.track-label.selected',el=>el.dataset.select),'title','Full-width text box intercepted a click outside its text');
  assert.equal(await page.$eval('.track-label.selected',el=>el.querySelector('.layer-name').textContent),'color-change-tone.webm','Click did not select underlying video');
  await menu('Вид');await page.click('[data-menu-command="zoomBtn"]');assert.match(await page.$eval('#zoomBtn',el=>el.textContent),/125%/);
  // Real wheel input with more items than fit in the project and timeline.
  const temporary=await mkdtemp(path.join(os.tmpdir(),'evrik-ui-fixtures-'));
  try{
    const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aGQAAAAASUVORK5CYII=','base64');
    const files=await Promise.all(Array.from({length:28},async(_,i)=>{const name=path.join(temporary,`fixture-${i}.png`);await writeFile(name,png);return name}));
    const chooserPromise=page.waitForFileChooser({timeout:10000});await page.click('#uploadBtn');const chooser=await chooserPromise;await chooser.accept(files);
    await page.waitForFunction(()=>document.querySelectorAll('.asset').length>=32,{timeout:15000});
    const assetInfo=()=>page.$eval('#assetList',el=>{const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+5,r.y+r.height/2);return {client:el.clientHeight,scroll:el.scrollHeight,top:el.scrollTop,rect:r.toJSON(),hit:hit?.outerHTML.slice(0,160),screen:[innerWidth,innerHeight],focus:document.hasFocus()}});
    await page.bringToFront();await wheelPanel('#assetList',0,500);
    try{await page.waitForFunction(()=>document.querySelector('#assetList').scrollTop>10,{timeout:10000})}catch(error){console.error('Project list after wheel:',JSON.stringify(await assetInfo()));throw error}
    await wheelPanel('#trackLabels',0,350);await page.waitForFunction(()=>document.querySelector('#trackLabels').scrollTop>10,{timeout:10000});
    await page.waitForFunction(()=>Math.abs(document.querySelector('#trackLabels').scrollTop-document.querySelector('#trackScroller').scrollTop)<2,{timeout:10000});
    await wheelPanel('#trackScroller',0,-200);await page.waitForFunction(()=>Math.abs(document.querySelector('#trackLabels').scrollTop-document.querySelector('#trackScroller').scrollTop)<2,{timeout:10000});
    for(let i=0;i<5;i++)await page.click('#zoomIn');await wheelPanel('#trackScroller',400,0);await page.waitForFunction(()=>document.querySelector('#trackScroller').scrollLeft>10,{timeout:10000});
  }finally{await rm(temporary,{recursive:true,force:true})}
  assert.deepEqual(errors,[],'Uncaught renderer errors');
  console.log(`Interactive UI passed: menus, layer copy/paste, timecode and marker editing, keyboard movement, position alignment, layer naming and locking, keyframe copy/paste, preview dragging, controls, panel scrolling, import and playback (${time.toFixed(2)} s)`);
}
