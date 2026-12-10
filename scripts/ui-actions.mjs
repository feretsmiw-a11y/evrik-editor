import assert from 'node:assert/strict';
import path from 'node:path';

// Uses real pointer/keyboard events; assertions inspect resulting state.
export async function exerciseEditor(page){
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.waitForSelector('.ae-menu-trigger',{visible:true,timeout:20000});
  const menu=async label=>{const trigger=await page.$$('.ae-menu-trigger');for(const el of trigger)if(await el.evaluate(node=>node.textContent)===label){await el.click();return}throw new Error(`Menu not found: ${label}`)};
  const count=()=>page.$$eval('.track-row',rows=>rows.length);
  const initial=await count();
  await menu('Композиция');await page.click('[data-menu-command="composition"]');await page.waitForSelector('.settings-dialog',{visible:true});await page.click('.settings-dialog [data-modal-close]');
  await menu('Слой');await page.click('[data-menu-command="addLayer"]');assert.equal(await count(),initial+1,'Menu did not add a text layer');
  await menu('Правка');await page.click('[data-menu-command="undoBtn"]');assert.equal(await count(),initial,'Menu undo failed');
  await page.click('[data-tool-action="text"]');assert.equal(await count(),initial+1,'Toolbar text action failed');
  await page.click('[data-tool-action="mask"]');assert.equal(await page.$$eval('.mask-row',rows=>rows.length),1,'Toolbar mask action failed');
  await page.click('#jumpStart');
  const chooserPromise=page.waitForFileChooser({timeout:10000});await page.click('#uploadBtn');const chooser=await chooserPromise;await chooser.accept([path.resolve('scripts/fixtures/color-change-tone.webm')]);
  await page.waitForFunction(()=>document.querySelector('#sourceVideo')?.readyState>=2,{timeout:20000});
  assert.ok(await page.$eval('.asset-list',el=>el.textContent.includes('color-change-tone.webm')),'Video was not imported');
  await page.click('#playBtn');await page.waitForFunction(()=>document.querySelector('#sourceVideo')?.currentTime>.1,{timeout:15000});await page.click('#playBtn');
  const time=await page.$eval('#sourceVideo',video=>video.currentTime);assert.ok(time>.1,'Playback did not advance');
  await menu('Вид');await page.click('[data-menu-command="zoomBtn"]');assert.match(await page.$eval('#zoomBtn',el=>el.textContent),/125%/);
  assert.deepEqual(errors,[],'Uncaught renderer errors');
  console.log(`Interactive UI passed: menus, toolbar, undo, file chooser, import and playback (${time.toFixed(2)} s)`);
}
