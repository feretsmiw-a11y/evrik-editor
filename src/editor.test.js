// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

class MockAudio {
  constructor(src='') { this.src=src; this.volume=.5; this.currentTime=0; this.paused=true; this.preload=''; }
  play() { this.paused=false; return Promise.resolve(); }
  pause() { this.paused=true; }
}

function markVisualMediaReady(){
  document.querySelectorAll('.preview-scene img[data-layer-id]').forEach(el=>{Object.defineProperty(el,'complete',{configurable:true,value:true});Object.defineProperty(el,'naturalWidth',{configurable:true,value:320});Object.defineProperty(el,'naturalHeight',{configurable:true,value:240})});
  document.querySelectorAll('.preview-scene video[data-layer-id]').forEach(el=>Object.defineProperty(el,'readyState',{configurable:true,value:2}));
}

describe('Evrik Studio editor interactions',()=>{
  let keydownHandlers=[];
  beforeEach(async()=>{
    keydownHandlers=[];const add=window.addEventListener.bind(window);vi.spyOn(window,'addEventListener').mockImplementation((type,handler,options)=>{if(type==='keydown')keydownHandlers.push(handler);return add(type,handler,options)});
    vi.resetModules();document.body.innerHTML='<div id="app"></div>';globalThis.Audio=MockAudio;
    HTMLMediaElement.prototype.play=vi.fn(()=>Promise.resolve());HTMLMediaElement.prototype.pause=vi.fn();
    delete window.MediaRecorder;delete HTMLCanvasElement.prototype.captureStream;
    globalThis.URL.createObjectURL=vi.fn(()=>`blob:mock-${Math.random()}`);globalThis.URL.revokeObjectURL=vi.fn();
    await import('./main.js');
  });
  afterEach(()=>{document.querySelector('.export-cancel')?.click();keydownHandlers.forEach(handler=>window.removeEventListener('keydown',handler));vi.restoreAllMocks();vi.unstubAllGlobals();vi.useRealTimers()});
  it('renders a classic docked motion-graphics workspace',()=>{
    expect(document.querySelector('.ae-menubar').textContent).toContain('Композиция');
    expect(document.querySelector('.ae-toolstrip')).toBeTruthy();
    expect(document.querySelector('.panel-head h2').textContent).toBe('Проект');
    expect(document.querySelector('.timeline')).toBeTruthy();
  });
  it('opens classic menus, runs editor commands, closes menus, and supports the toolbar',()=>{
    const menu=label=>[...document.querySelectorAll('.ae-menu-trigger')].find(button=>button.textContent===label);
    menu('Слой').click();expect(menu('Слой').getAttribute('aria-expanded')).toBe('true');expect(document.querySelector('[data-menu-command="addLayer"]').closest('.ae-menu-popup').hidden).toBe(false);
    document.querySelector('[data-menu-command="addLayer"]').click();expect(document.querySelectorAll('.track-row')).toHaveLength(5);expect(document.querySelector('.ae-menu-popup:not([hidden])')).toBeNull();
    menu('Правка').click();document.querySelector('[data-menu-command="undoBtn"]').click();expect(document.querySelectorAll('.track-row')).toHaveLength(4);
    document.querySelector('[data-tool-action="text"]').click();expect(document.querySelectorAll('.track-row')).toHaveLength(5);document.querySelector('[data-tool-action="mask"]').click();expect(document.querySelectorAll('.mask-row')).toHaveLength(1);
    menu('Файл').click();document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));expect(document.querySelector('.ae-menu-popup:not([hidden])')).toBeNull();
    menu('Вид').click();document.querySelector('#playBtn').dispatchEvent(new MouseEvent('pointerdown',{bubbles:true}));expect(document.querySelector('.ae-menu-popup:not([hidden])')).toBeNull();
  });
  it('accepts files dropped on the import area and does not add a dummy asset for an empty timeline drop',()=>{
    const file=new File(['image'],'cover.png',{type:'image/png'}),drop=document.querySelector('#dropzone'),event=new Event('drop',{bubbles:true,cancelable:true});Object.defineProperty(event,'dataTransfer',{value:{files:[file]}});drop.dispatchEvent(event);expect(document.querySelector('#sourceImage')).toBeTruthy();expect(document.querySelector('.asset-info b').textContent).toBe('cover.png');
    const before=document.querySelectorAll('.track-row').length,dropEvent=new Event('drop',{bubbles:true,cancelable:true});Object.defineProperty(dropEvent,'dataTransfer',{value:{files:[],getData:()=>''}});document.querySelector('#trackScroller').dispatchEvent(dropEvent);expect(document.querySelectorAll('.track-row')).toHaveLength(before);
  });
  it('toggles mute and restores the previous volume after a redraw',()=>{
    const slider=document.querySelector('#volumeControl');slider.value='35';slider.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#muteToggle').click();expect(document.querySelector('#volumeControl').value).toBe('0');expect(document.querySelector('#muteToggle').getAttribute('aria-pressed')).toBe('true');
    document.querySelector('#addMarker').click();expect(document.querySelector('#muteToggle').getAttribute('aria-pressed')).toBe('true');document.querySelector('#muteToggle').click();expect(document.querySelector('#volumeControl').value).toBe('35');expect(document.querySelector('#muteToggle').getAttribute('aria-pressed')).toBe('false');
  });
  it('expands or collapses all keyframed layer properties and preserves toggle states after redraw',()=>{
    document.querySelector('#loopToggle').click();document.querySelector('#snapToggle').click();document.querySelector('#keyframeToggle').click();document.querySelector('#toggleAllProperties').click();expect(document.querySelectorAll('.property-track-label').length).toBeGreaterThan(0);expect(document.querySelector('#loopToggle').classList.contains('active')).toBe(false);expect(document.querySelector('#snapToggle').classList.contains('active')).toBe(false);expect(document.querySelector('#keyframeToggle').classList.contains('active')).toBe(false);
    document.querySelector('#toggleAllProperties').click();expect(document.querySelectorAll('.property-track-label')).toHaveLength(0);
  });
  it('undoes changes to text size, spacing, and color',()=>{
    const change=(id,value)=>{const input=document.querySelector(id);input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}))};
    change('#textSize','110');expect(document.querySelector('#textSize').value).toBe('110');document.querySelector('#undoBtn').click();expect(document.querySelector('#textSize').value).toBe('64');document.querySelector('#redoBtn').click();expect(document.querySelector('#textSize').value).toBe('110');
    change('#letterSpacing','25');document.querySelector('#undoBtn').click();expect(document.querySelector('#letterSpacing').value).toBe('12');
    change('#textColor','#ff0000');document.querySelector('#undoBtn').click();expect(document.querySelector('#textColor').value).toBe('#f8eadd');
  });
  it('moves a visual layer in the composition with one undoable drag',()=>{
    const scene=document.querySelector('.preview-scene');vi.spyOn(scene,'getBoundingClientRect').mockReturnValue({left:0,top:0,width:960,height:540});
    const title=document.querySelector('#sceneTitle');title.dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,button:0,clientX:300,clientY:200}));document.dispatchEvent(new MouseEvent('pointermove',{bubbles:true,clientX:348,clientY:224}));document.dispatchEvent(new MouseEvent('pointerup',{bubbles:true,clientX:348,clientY:224}));
    expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(1056);expect(Number(document.querySelector('[data-prop="y"]').value)).toBe(588);
    document.querySelector('#undoBtn').click();expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(960);expect(Number(document.querySelector('[data-prop="y"]').value)).toBe(540);
    document.querySelector('#redoBtn').click();expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(1056);expect(Number(document.querySelector('[data-prop="y"]').value)).toBe(588);
  });
  it('drags through rotated and scaled parents and updates position keyframes',async()=>{
    document.querySelector('[data-select="video"]').click();for(const [key,value] of [['rotation','90'],['scale','50']]){const input=document.querySelector(`[data-prop="${key}"]`);input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}))}
    document.querySelector('[data-select="title"]').click();const parent=document.querySelector('#parentSelect');parent.value='video';parent.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('[data-key="x,y"]').click();
    const scene=document.querySelector('.preview-scene');vi.spyOn(scene,'getBoundingClientRect').mockReturnValue({left:0,top:0,width:960,height:540});document.querySelector('#sceneTitle').dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,button:0,clientX:100,clientY:100}));document.dispatchEvent(new MouseEvent('pointermove',{bubbles:true,clientX:148,clientY:100}));document.dispatchEvent(new MouseEvent('pointerup',{bubbles:true}));
    expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(960);expect(Number(document.querySelector('[data-prop="y"]').value)).toBe(348);
    let blob;globalThis.URL.createObjectURL=vi.fn(value=>{if(value.type==='application/json')blob=value;return 'blob:test'});vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});document.querySelector('#saveProject').click();const project=JSON.parse(await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsText(blob)})),title=project.clips.find(layer=>layer.id==='title');expect(title.keyframes.y.at(-1).value).toBeCloseTo(348);expect(title.keyframes.y.at(-1).time).toBeCloseTo(3.2);
    document.querySelector('#undoBtn').click();expect(Number(document.querySelector('[data-prop="y"]').value)).toBe(540);
  });
  it('adds a position key without changing other keys and ends a cancelled pointer gesture',async()=>{
    document.querySelector('[data-key="x,y"]').click();
    for(let i=0;i<25;i++)document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'PageDown',bubbles:true}));
    const scene=document.querySelector('.preview-scene');vi.spyOn(scene,'getBoundingClientRect').mockReturnValue({left:0,top:0,width:960,height:540});
    document.querySelector('#sceneTitle').dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,button:0,clientX:100,clientY:100}));document.dispatchEvent(new MouseEvent('pointermove',{bubbles:true,clientX:150,clientY:100}));document.dispatchEvent(new MouseEvent('pointercancel',{bubbles:true}));
    document.dispatchEvent(new MouseEvent('pointermove',{bubbles:true,clientX:250,clientY:100}));expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(1060);
    let blob;globalThis.URL.createObjectURL=vi.fn(value=>{if(value.type==='application/json')blob=value;return 'blob:test'});vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});document.querySelector('#saveProject').click();const project=JSON.parse(await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsText(blob)})),keys=project.clips.find(layer=>layer.id==='title').keyframes.x;
    expect(keys).toHaveLength(2);expect(keys[0].value).toBe(960);expect(keys[0].time).toBeCloseTo(3.2);expect(keys[1].value).toBe(1060);expect(keys[1].time).toBeCloseTo(4.2);
    document.querySelector('#undoBtn').click();expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(960);
  });
  it('selects visual layers on click and refuses to drag locked layers',()=>{
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['image'],'layer.png',{type:'image/png'})]});input.dispatchEvent(new Event('change',{bubbles:true}));
    const scene=document.querySelector('.preview-scene');vi.spyOn(scene,'getBoundingClientRect').mockReturnValue({left:0,top:0,width:960,height:540});document.querySelector('#sceneTitle').dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,button:0,clientX:100,clientY:100}));document.dispatchEvent(new MouseEvent('pointerup',{bubbles:true}));expect(document.querySelector('[data-select="title"]').classList.contains('selected')).toBe(true);
    document.querySelector('[data-select="title"] .layer-lock').click();const lockedScene=document.querySelector('.preview-scene');vi.spyOn(lockedScene,'getBoundingClientRect').mockReturnValue({left:0,top:0,width:960,height:540});document.querySelector('#sceneTitle').dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,button:0,clientX:100,clientY:100}));document.dispatchEvent(new MouseEvent('pointermove',{bubbles:true,clientX:180,clientY:100}));document.dispatchEvent(new MouseEvent('pointerup',{bubbles:true}));expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(960);expect(document.querySelector('#toast').textContent).toContain('заблокирован');
  });
  it('stacks color effects in order and removes or restores them with undo',()=>{
    const add=name=>{document.querySelector('.add-effect').click();document.querySelector(`[data-effect-name="${name}"]`).click()};add('Яркость');add('Чёрно-белый');add('Сепия');
    let title=document.querySelector('#sceneTitle');expect(title.style.filter).toBe('brightness(1.35) grayscale(0.35) sepia(0.35)');
    const input=document.querySelector('[data-effect-range="1"]');input.value='80';input.dispatchEvent(new Event('input',{bubbles:true}));expect(title.style.filter).toContain('grayscale(0.8)');
    document.querySelector('[data-effect-remove="1"]').click();expect(document.querySelector('#sceneTitle').style.filter).not.toContain('grayscale');document.querySelector('#undoBtn').click();expect(document.querySelector('#sceneTitle').style.filter).toContain('grayscale(0.8)');
  });
  it('allows darkening and desaturation with signed color controls',()=>{
    const add=name=>{document.querySelector('.add-effect').click();document.querySelector(`[data-effect-name="${name}"]`).click()};add('Яркость');add('Насыщенность');let value=document.querySelector('[data-effect-range="0"]');expect(value.min).toBe('-100');value.value='-50';value.dispatchEvent(new Event('input',{bubbles:true}));value=document.querySelector('[data-effect-range="1"]');value.value='-100';value.dispatchEvent(new Event('input',{bubbles:true}));expect(document.querySelector('#sceneTitle').style.filter).toBe('brightness(0.5) saturate(0)');document.querySelector('#undoBtn').click();expect(document.querySelector('#sceneTitle').style.filter).toContain('saturate(1.35)');
  });
  it('reorders effect filters with undo and refuses invalid moves',()=>{
    const add=name=>{document.querySelector('.add-effect').click();document.querySelector(`[data-effect-name="${name}"]`).click()};add('Яркость');add('Контраст');expect(document.querySelector('[data-effect-move="0:-1"]').disabled).toBe(true);
    document.querySelector('[data-effect-move="1:-1"]').click();expect(document.querySelector('#sceneTitle').style.filter).toBe('contrast(1.35) brightness(1.35)');document.querySelector('#undoBtn').click();expect(document.querySelector('#sceneTitle').style.filter).toBe('brightness(1.35) contrast(1.35)');document.querySelector('#redoBtn').click();expect(document.querySelector('#sceneTitle').style.filter).toBe('contrast(1.35) brightness(1.35)');
  });
  it('temporarily disables effects without losing settings and supports undo',()=>{
    document.querySelector('.add-effect').click();document.querySelector('[data-effect-name="Контраст"]').click();let toggle=document.querySelector('[data-effect-toggle="0"]');expect(toggle.getAttribute('aria-pressed')).toBe('true');expect(document.querySelector('#sceneTitle').style.filter).toContain('contrast');toggle.click();expect(document.querySelector('#sceneTitle').style.filter).toBe('none');expect(document.querySelector('[data-effect-range="0"]').value).toBe('35');
    document.querySelector('#undoBtn').click();expect(document.querySelector('#sceneTitle').style.filter).toContain('contrast');document.querySelector('#redoBtn').click();expect(document.querySelector('#sceneTitle').style.filter).toBe('none');document.querySelector('[data-effect-toggle="0"]').click();expect(document.querySelector('#sceneTitle').style.filter).toContain('contrast');
  });
  it('applies editable layer fades to preview, preserves them through undo and project save',async()=>{
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['image'],'still.png',{type:'image/png'})]});input.dispatchEvent(new Event('change',{bubbles:true}));
    let fade=document.querySelector('#fadeIn');fade.value='2';fade.dispatchEvent(new Event('change',{bubbles:true}));
    document.querySelector('#timeCurrent').click();document.querySelector('#gotoTimeInput').value='00:00:04:05';document.querySelector('.settings-dialog').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));expect(Number(document.querySelector('#sourceImage').style.opacity)).toBeCloseTo(.5);
    document.querySelector('#undoBtn').click();expect(Number(document.querySelector('#sourceImage').style.opacity)).toBe(1);document.querySelector('#redoBtn').click();expect(Number(document.querySelector('#sourceImage').style.opacity)).toBeCloseTo(.5);
    fade=document.querySelector('#fadeOut');fade.value='1';fade.dispatchEvent(new Event('change',{bubbles:true}));let blob;globalThis.URL.createObjectURL=vi.fn(value=>{if(value.type==='application/json')blob=value;return 'blob:test'});vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});document.querySelector('#saveProject').click();const project=JSON.parse(await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsText(blob)}));expect(project.clips[0].transitions).toEqual({fadeIn:2,inOffset:0,fadeOut:1,outOffset:0});
  });
  it('creates an undoable cross dissolve over the visible lower layer without moving either clip',async()=>{
    const importImage=name=>{const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['image'],name,{type:'image/png'})]});input.dispatchEvent(new Event('change',{bubbles:true}))};
    const go=value=>{document.querySelector('#timeCurrent').click();document.querySelector('#gotoTimeInput').value=value;document.querySelector('.settings-dialog').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))};
    importImage('bottom.png');go('00:00:04:00');importImage('top.png');document.querySelector('[data-cross-dissolve]').click();expect(document.querySelector('#fadeIn').value).toBe('1');expect(document.querySelector('#transitionType').value).toBe('dissolve');expect(Number(document.querySelector('#sourceImage').style.opacity)).toBe(0);go('00:00:04:12');expect(Number(document.querySelector('#sourceImage').style.opacity)).toBeCloseTo(.48);
    let blob;globalThis.URL.createObjectURL=vi.fn(value=>{if(value.type==='application/json')blob=value;return 'blob:test'});vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});document.querySelector('#saveProject').click();const project=JSON.parse(await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsText(blob)}));expect(project.clips[0].start).toBe(4);expect(project.clips[1].start).toBe(3.2);expect(project.clips[0].transitions.fadeIn).toBe(1);
    document.querySelector('#undoBtn').click();expect(document.querySelector('#fadeIn').value).toBe('0');document.querySelector('#redoBtn').click();expect(document.querySelector('#fadeIn').value).toBe('1');
    document.querySelector('.track-label.selected .layer-lock').click();document.querySelector('[data-menu-command="crossDissolve"]').click();expect(document.querySelector('#toast').textContent).toContain('заблокирован');
  });
  it('creates overlap at an adjacent cut and preserves animation and source offset through undo',async()=>{
    const upload=(name,type)=>{const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['media'],name,{type})]});input.dispatchEvent(new Event('change',{bubbles:true}))},go=value=>{document.querySelector('#timeCurrent').click();document.querySelector('#gotoTimeInput').value=value;document.querySelector('.settings-dialog').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))};
    upload('bottom.png','image/png');go('00:00:10:05');upload('top.webm','video/webm');go('00:00:11:05');document.querySelector('#trimIn').click();document.querySelector('[data-key="x,y"]').click();
    document.querySelector('[data-cross-cut]').click();expect(document.querySelector('#fadeIn').value).toBe('1');let blob;globalThis.URL.createObjectURL=vi.fn(value=>{if(value.type==='application/json')blob=value;return 'blob:test'});vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});const saved=async()=>{document.querySelector('#saveProject').click();return JSON.parse(await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsText(blob)}))};let project=await saved();expect(project.clips[0].start).toBeCloseTo(10.2);expect(project.clips[0].sourceOffset).toBeCloseTo(1);expect(project.clips[0].keyframes.x[0].time).toBeCloseTo(10.2);expect(project.clips[1].start).toBeCloseTo(3.2);
    document.querySelector('#undoBtn').click();project=await saved();expect(project.clips[0].start).toBeCloseTo(11.2);expect(project.clips[0].sourceOffset).toBeCloseTo(1);expect(project.clips[0].keyframes.x[0].time).toBeCloseTo(11.2);document.querySelector('#redoBtn').click();project=await saved();expect(project.clips[0].start).toBeCloseTo(10.2);
  });
  it('handles missing or hidden overlapping layers without changing history',()=>{
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['image'],'top.png',{type:'image/png'})]});input.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('[data-select="title"] .layer-eye').click();document.querySelector('[data-select="video"] .layer-eye').click();document.querySelector('[data-cross-dissolve]').click();expect(document.querySelector('#toast').textContent).toContain('Нужен видимый нижний слой');document.querySelector('#undoBtn').click();expect(document.querySelector('[data-select="video"] .layer-eye').classList.contains('off')).toBe(false);
  });
  it('offers vertical wipes and iris only for images and video',()=>{
    expect(document.querySelector('#transitionType option[value="iris"]')).toBeNull();const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['image'],'wipe.png',{type:'image/png'})]});input.dispatchEvent(new Event('change',{bubbles:true}));const fade=document.querySelector('#fadeIn');fade.value='2';fade.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('#timeCurrent').click();document.querySelector('#gotoTimeInput').value='00:00:04:05';document.querySelector('.settings-dialog').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
    const choose=value=>{const select=document.querySelector('#transitionType');select.value=value;select.dispatchEvent(new Event('change',{bubbles:true}))};choose('wipe-down');expect(document.querySelector('#sourceImage').style.clipPath).toBe('inset(0px 0px 50%)');choose('wipe-up');expect(document.querySelector('#sourceImage').style.clipPath).toBe('inset(50% 0px 0px)');choose('iris');expect(document.querySelector('#sourceImage').style.clipPath).toMatch(/^ellipse\(35\.355/);document.querySelector('#undoBtn').click();expect(document.querySelector('#sourceImage').style.clipPath).toBe('inset(50% 0px 0px)');
  });
  it('reveals a layer from either side and combines wipes with its mask',()=>{
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['image'],'wipe.png',{type:'image/png'})]});input.dispatchEvent(new Event('change',{bubbles:true}));const fade=document.querySelector('#fadeIn');fade.value='2';fade.dispatchEvent(new Event('change',{bubbles:true}));let select=document.querySelector('#transitionType');select.value='wipe-left';select.dispatchEvent(new Event('change',{bubbles:true}));
    document.querySelector('#timeCurrent').click();document.querySelector('#gotoTimeInput').value='00:00:04:05';document.querySelector('.settings-dialog').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));expect(document.querySelector('#sourceImage').style.clipPath).toBe('inset(0px 50% 0px 0px)');expect(Number(document.querySelector('#sourceImage').style.opacity)).toBe(1);
    select=document.querySelector('#transitionType');document.querySelector('[data-mask-add="ellipse"]').click();expect(document.querySelector('#sourceImage').style.maskImage).toContain('radial-gradient');select=document.querySelector('#transitionType');select.value='wipe-right';select.dispatchEvent(new Event('change',{bubbles:true}));expect(document.querySelector('#sourceImage').style.clipPath).toBe('inset(0px 0px 0px 50%)');document.querySelector('#undoBtn').click();expect(document.querySelector('#sourceImage').style.clipPath).toBe('inset(0px 50% 0px 0px)');
  });
  it('clips the canvas for a directional transition during WebM export',async()=>{
    const ctx={canvas:null,fillRect:vi.fn(),beginPath:vi.fn(),rect:vi.fn(),clip:vi.fn(),moveTo:vi.fn(),lineTo:vi.fn(),closePath:vi.fn(),fill:vi.fn(),stroke:vi.fn(),setLineDash:vi.fn(),fillText:vi.fn(),drawImage:vi.fn(),save:vi.fn(),restore:vi.fn(),translate:vi.fn(),rotate:vi.fn(),scale:vi.fn()};HTMLCanvasElement.prototype.getContext=function(){ctx.canvas=this;return ctx};
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['image'],'wipe.png',{type:'image/png'})]});input.dispatchEvent(new Event('change',{bubbles:true}));const fade=document.querySelector('#fadeIn');fade.value='2';fade.dispatchEvent(new Event('change',{bubbles:true}));const type=document.querySelector('#transitionType');type.value='wipe-right';type.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('#timeCurrent').click();document.querySelector('#gotoTimeInput').value='00:00:04:05';document.querySelector('.settings-dialog').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));document.querySelector('#workStart').click();document.querySelector('#stepForward').click();document.querySelector('#workEnd').click();markVisualMediaReady();
    HTMLCanvasElement.prototype.captureStream=()=>({addTrack:vi.fn(),getTracks:()=>[{stop:vi.fn()}]});class Recorder{static isTypeSupported=()=>true;constructor(){this.mimeType='video/webm'}start(){}stop(){this.ondataavailable?.({data:new Blob(['webm'])});this.onstop?.()}}window.MediaRecorder=Recorder;vi.spyOn(performance,'now').mockImplementation((()=>{let clock=0;return ()=>clock+=20000})());const download=vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});document.querySelector('#exportBtn').click();await vi.waitFor(()=>expect(download).toHaveBeenCalled(),{timeout:2500});expect(ctx.rect).toHaveBeenCalledWith(0,-540,960,1080);expect(ctx.clip).toHaveBeenCalled();
  });
  it('offers fade presets and displays transition regions on the timeline',()=>{
    document.querySelector('[data-fade-preset="in"]').click();expect(document.querySelector('#fadeIn').value).toBe('1');expect(parseFloat(document.querySelector('[data-clip="title"] .clip-fade-in').style.width)).toBeCloseTo(100/8.2);document.querySelector('[data-fade-preset="out"]').click();expect(document.querySelector('#fadeOut').value).toBe('1');document.querySelector('[data-fade-preset="clear"]').click();expect(document.querySelector('#fadeIn').value).toBe('0');expect(document.querySelector('#fadeOut').value).toBe('0');document.querySelector('#undoBtn').click();expect(document.querySelector('#fadeIn').value).toBe('1');expect(document.querySelector('#fadeOut').value).toBe('1');
  });
  it('offers a smooth transition curve and restores linear fades with undo',()=>{
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['image'],'curve.png',{type:'image/png'})]});input.dispatchEvent(new Event('change',{bubbles:true}));const fade=document.querySelector('#fadeIn');fade.value='2';fade.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('#timeCurrent').click();document.querySelector('#gotoTimeInput').value='00:00:03:17';document.querySelector('.settings-dialog').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));expect(Number(document.querySelector('#sourceImage').style.opacity)).toBeCloseTo(.24);
    const curve=document.querySelector('#fadeCurve');curve.value='ease';curve.dispatchEvent(new Event('change',{bubbles:true}));expect(Number(document.querySelector('#sourceImage').style.opacity)).toBeCloseTo(.145152);document.querySelector('#undoBtn').click();expect(Number(document.querySelector('#sourceImage').style.opacity)).toBeCloseTo(.24);
  });
  it('preserves transition envelopes across a split and boundary trim',()=>{
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['image'],'still.png',{type:'image/png'})]});input.dispatchEvent(new Event('change',{bubbles:true}));let fade=document.querySelector('#fadeIn');fade.value='2';fade.dispatchEvent(new Event('change',{bubbles:true}));
    const go=value=>{document.querySelector('#timeCurrent').click();document.querySelector('#gotoTimeInput').value=value;document.querySelector('.settings-dialog').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))};go('00:00:04:05');expect(Number(document.querySelector('#sourceImage').style.opacity)).toBeCloseTo(.5);document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'s',bubbles:true}));
    expect(Number(document.querySelector('#sourceImage').style.opacity)).toBeCloseTo(.5);go('00:00:04:17');expect(Number(document.querySelector('#sourceImage').style.opacity)).toBeCloseTo(.74);document.querySelector('#trimIn').click();expect(Number(document.querySelector('#sourceImage').style.opacity)).toBeCloseTo(.74);document.querySelector('#undoBtn').click();expect(Number(document.querySelector('#sourceImage').style.opacity)).toBeCloseTo(.74);
  });
  it('edits marker names and timecodes, navigates, and undoes editing and deletion',async()=>{
    document.querySelector('#addMarker').click();document.querySelector('.timeline-marker').dispatchEvent(new MouseEvent('dblclick',{bubbles:true}));let form=document.querySelector('.marker-dialog'),label=document.querySelector('#markerLabel'),time=document.querySelector('#markerTime');
    label.value='Cut <intro>';time.value='00:00:04:25';form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));expect(time.validationMessage).toBeTruthy();expect(document.querySelector('.marker-dialog')).toBeTruthy();time.dispatchEvent(new Event('input',{bubbles:true}));time.value='00:00:06:12';form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
    expect(document.querySelector('.timeline-marker').title).toContain('Cut <intro> · 00:00:06:12');document.querySelector('.timeline-marker').click();expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:06:12');
    document.querySelector('#undoBtn').click();expect(document.querySelector('.timeline-marker').title).toContain('Маркер 1 · 00:00:03:05');document.querySelector('#redoBtn').click();expect(document.querySelector('.timeline-marker').title).toContain('Cut <intro>');
    document.querySelector('.timeline-marker').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}));document.querySelector('[data-delete-marker]').click();expect(document.querySelectorAll('.timeline-marker')).toHaveLength(0);document.querySelector('#undoBtn').click();expect(document.querySelector('.timeline-marker').title).toContain('Cut <intro>');
    let blob;globalThis.URL.createObjectURL=vi.fn(value=>{if(value.type==='application/json')blob=value;return 'blob:test'});vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});document.querySelector('#saveProject').click();const project=JSON.parse(await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsText(blob)}));expect(project.markers[0]).toEqual({label:'Cut <intro>',time:6.48});
  });
  it('navigates markers chronologically by buttons, menu and keyboard without changing history',()=>{
    const goto=value=>{document.querySelector('#timeCurrent').click();const input=document.querySelector('#gotoTimeInput');input.value=value;document.querySelector('.settings-dialog').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))};
    goto('00:00:08:00');document.querySelector('#addMarker').click();goto('00:00:02:00');document.querySelector('#addMarker').click();goto('00:00:05:00');document.querySelector('#addMarker').click();
    document.querySelector('#previousMarker').click();expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:02:00');
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'PageDown',altKey:true,bubbles:true}));expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:05:00');
    document.querySelector('[data-menu-command="nextMarker"]').click();expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:08:00');document.querySelector('#nextMarker').click();expect(document.querySelector('#toast').textContent).toContain('Нет следующего маркера');
    document.querySelector('#undoBtn').click();expect(document.querySelectorAll('.timeline-marker')).toHaveLength(2);
    const input=document.querySelector('#titleInput');input.dispatchEvent(new KeyboardEvent('keydown',{key:'PageUp',altKey:true,bubbles:true}));expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:05:00');
  });
  it('does not mutate a marker when the edit dialog is cancelled or unchanged',()=>{
    document.querySelector('#addMarker').click();document.querySelector('.timeline-marker').dispatchEvent(new MouseEvent('dblclick',{bubbles:true}));document.querySelector('#markerLabel').value='Changed';document.querySelector('#markerLabel').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));expect(document.querySelector('.timeline-marker').title).toContain('Маркер 1');
    document.querySelector('.timeline-marker').dispatchEvent(new MouseEvent('dblclick',{bubbles:true}));document.querySelector('.marker-dialog').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));document.querySelector('#undoBtn').click();expect(document.querySelectorAll('.timeline-marker')).toHaveLength(0);
  });
  it('renames a project in an Electron-compatible dialog with undo and safe text',async()=>{
    vi.spyOn(window,'prompt').mockImplementation(()=>{throw Error('native prompt is unavailable')});document.querySelector('#renameProject').click();const form=document.querySelector('.rename-dialog'),input=document.querySelector('#projectNameInput');input.value=' <Demo & project> ';form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
    expect(document.querySelector('#projectName').textContent).toBe('<Demo & project>');expect(document.querySelector('#projectName').querySelector('demo')).toBeNull();document.querySelector('#undoBtn').click();expect(document.querySelector('#projectName').textContent).toBe('Night drive — тизер');document.querySelector('#redoBtn').click();expect(document.querySelector('#projectName').textContent).toBe('<Demo & project>');
    let blob;globalThis.URL.createObjectURL=vi.fn(value=>{if(value.type==='application/json')blob=value;return 'blob:test'});vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});document.querySelector('#saveProject').click();const project=JSON.parse(await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsText(blob)}));expect(project.projectName).toBe('<Demo & project>');
  });
  it('navigates to a validated timecode without changing undo history',()=>{
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'g',ctrlKey:true,bubbles:true,cancelable:true}));let form=document.querySelector('.goto-dialog'),input=document.querySelector('#gotoTimeInput');expect(input.value).toBe('00:00:03:05');
    for(const bad of ['00:00:03:25','00:00:19:00','00:60:00:00','invalid']){input.value=bad;form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));expect(input.validationMessage).toBeTruthy();expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:03:05');input.dispatchEvent(new Event('input',{bubbles:true}))}
    input.value='00:00:07:12';form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:07:12');expect(document.querySelector('.goto-dialog')).toBeNull();expect(document.querySelector('#undoBtn').classList.contains('disabled')).toBe(true);
    document.querySelector('#timeCurrent').click();input=document.querySelector('#gotoTimeInput');input.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));expect(document.querySelector('.goto-dialog')).toBeNull();expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:07:12');
    document.querySelector('[data-menu-command="goToTime"]').click();document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'b',bubbles:true}));expect(document.querySelector('#workAreaReadout').textContent).toContain('00:00:00:00');document.querySelector('.goto-dialog [data-modal-close]').click();
  });
  it('renames layers independently of title text with undo, redo and safe display',()=>{
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));const dialog=document.querySelector('.rename-dialog');expect(dialog).toBeTruthy();const field=dialog.querySelector('#layerNameInput');field.value='<Intro & credits>';dialog.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
    expect(document.querySelector('[data-select="title"] .layer-name').textContent).toBe('<Intro & credits>');expect(document.querySelector('[data-select="title"] .layer-name').querySelector('intro')).toBeNull();expect(document.querySelector('#titleInput').value).toBe('NIGHT DRIVE');
    const title=document.querySelector('#titleInput');title.value='New text';title.dispatchEvent(new Event('input',{bubbles:true}));expect(document.querySelector('[data-select="title"] .layer-name').textContent).toBe('<Intro & credits>');
    document.querySelector('#undoBtn').click();expect(document.querySelector('#titleInput').value).toBe('NIGHT DRIVE');document.querySelector('#undoBtn').click();expect(document.querySelector('[data-select="title"] .layer-name').textContent).toBe('Титр · NIGHT DRIVE');document.querySelector('#redoBtn').click();expect(document.querySelector('[data-select="title"] .layer-name').textContent).toBe('<Intro & credits>');
    const empty=document.querySelector('#titleInput');empty.value='';empty.dispatchEvent(new Event('input',{bubbles:true}));expect(document.querySelector('#sceneTitle').textContent).toBe('');expect(document.querySelector('[data-select="title"] .layer-name').textContent).toBe('<Intro & credits>');
  });
  it('cancels layer rename, rejects a locked layer, and leaves input Enter alone',()=>{
    const title=document.querySelector('#titleInput');title.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));expect(document.querySelector('.rename-dialog')).toBeNull();document.querySelector('[data-menu-command="renameLayer"]').click();expect(document.querySelector('.rename-dialog')).toBeTruthy();document.querySelector('#layerNameInput').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));expect(document.querySelector('.rename-dialog')).toBeNull();expect(document.querySelector('[data-select="title"] .layer-name').textContent).toBe('Титр · NIGHT DRIVE');
    document.querySelector('[data-select="title"] .layer-lock').click();document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));expect(document.querySelector('.rename-dialog')).toBeNull();expect(document.querySelector('#toast').textContent).toContain('заблокирован');
  });
  it('protects locked layer properties, keyframes, split and delete while allowing selection and copy',()=>{
    document.querySelector('[data-mask-add="rectangle"]').click();document.querySelector('[data-select="title"] .layer-lock').click();
    expect(document.querySelector('[data-select="title"] .layer-lock').getAttribute('aria-pressed')).toBe('true');expect(document.querySelector('#titleInput').readOnly).toBe(true);expect(document.querySelector('#parentSelect').disabled).toBe(true);
    const x=document.querySelector('[data-prop="x"]');x.value='1200';x.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('[data-key="x,y"]').click();document.querySelector('[data-mask-remove="0"]').click();
    expect(document.querySelectorAll('.mask-row')).toHaveLength(1);document.querySelector('[data-select="title"]').click();expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(960);expect(document.querySelectorAll('[data-clip="title"] [data-keyframe-key="x"]')).toHaveLength(0);
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'s',bubbles:true}));document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Delete',bubbles:true}));expect(document.querySelectorAll('.track-row')).toHaveLength(4);
    let marker=document.querySelector('[data-clip="title"] [data-keyframe-key="opacity"][data-keyframe-index="1"]');marker.dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,cancelable:true,clientX:0}));document.dispatchEvent(new MouseEvent('pointermove',{bubbles:true,clientX:100}));document.dispatchEvent(new MouseEvent('pointerup',{bubbles:true}));expect(marker.title).toContain('00:00:01:05');
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'F9',bubbles:true}));document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Delete',bubbles:true}));expect(document.querySelectorAll('[data-clip="title"] [data-keyframe-key="opacity"]')).toHaveLength(2);
    marker.dispatchEvent(new MouseEvent('dblclick',{bubbles:true,cancelable:true}));marker.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:100,clientY:100}));document.querySelector('[data-interpolation="hold"]').click();expect(marker.dataset.interpolation).not.toBe('hold');document.querySelector('[data-copy-keyframe]').click();expect(document.querySelector('#toast').textContent).toContain('Скопирован ключевой кадр');
    document.querySelector('[data-select="title"] .layer-lock').click();expect(document.querySelector('#titleInput').readOnly).toBe(false);expect(document.querySelector('[data-select="title"] .layer-lock').getAttribute('aria-pressed')).toBe('false');
    document.querySelector('#undoBtn').click();expect(document.querySelector('[data-select="title"] .layer-lock').getAttribute('aria-pressed')).toBe('true');expect(document.querySelector('#titleInput').readOnly).toBe(true);
  });
  it('jumps to the selected layer boundaries with I/O and menu without changing the layer',()=>{
    document.querySelector('#addLayer').click();document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'o',bubbles:true,cancelable:true}));expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:08:05');
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'i',bubbles:true,cancelable:true}));expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:03:05');
    document.querySelector('[data-menu-command="layerOut"]').click();expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:08:05');
    document.querySelector('[data-menu-command="layerIn"]').click();expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:03:05');
    document.querySelector('#playBtn').click();document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'o',bubbles:true}));expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:08:05');expect(document.querySelector('#playBtn').innerHTML).toContain('m8 5');
    document.querySelector('#titleInput').dispatchEvent(new KeyboardEvent('keydown',{key:'i',bubbles:true}));expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:08:05');
    document.querySelector('#undoBtn').click();expect(document.querySelectorAll('.track-row')).toHaveLength(4);
  });
  it('centers a position on each axis with undo, redo and locked-layer protection',()=>{
    for(const [key,value] of [['x','1100'],['y','600']]){const input=document.querySelector(`[data-prop="${key}"]`);input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}))}
    document.querySelector('[data-center-position="x"]').click();expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(960);expect(Number(document.querySelector('[data-prop="y"]').value)).toBe(600);
    document.querySelector('[data-center-position="y"]').click();expect(Number(document.querySelector('[data-prop="y"]').value)).toBe(540);
    document.querySelector('#undoBtn').click();expect(Number(document.querySelector('[data-prop="y"]').value)).toBe(600);document.querySelector('#undoBtn').click();expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(1100);
    document.querySelector('#redoBtn').click();expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(960);
    document.querySelector('[data-select="title"] .layer-lock').click();document.querySelector('[data-center-position="both"]').click();expect(Number(document.querySelector('[data-prop="y"]').value)).toBe(600);expect(document.querySelector('#toast').textContent).toContain('заблокирован');
    document.querySelector('[data-select="music"]').click();expect(document.querySelector('[data-center-position]')).toBeNull();
  });
  it('centers an animated child in composition coordinates under a rotated parent',async()=>{
    document.querySelector('[data-select="video"]').click();for(const [key,value] of [['x','1100'],['rotation','90'],['scale','50']]){const input=document.querySelector(`[data-prop="${key}"]`);input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}))}
    document.querySelector('[data-select="title"]').click();for(const [key,value] of [['x','1000'],['y','600']]){const input=document.querySelector(`[data-prop="${key}"]`);input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}))}
    const parent=document.querySelector('#parentSelect');parent.value='video';parent.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('[data-key="x,y"]').click();for(let i=0;i<25;i++)document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'PageDown',bubbles:true}));
    document.querySelector('[data-center-position="both"]').click();expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(960);expect(Number(document.querySelector('[data-prop="y"]').value)).toBe(820);
    let blob;globalThis.URL.createObjectURL=vi.fn(value=>{if(value.type==='application/json')blob=value;return 'blob:test'});vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});document.querySelector('#saveProject').click();const project=JSON.parse(await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsText(blob)})),keys=project.clips.find(c=>c.id==='title').keyframes;
    expect(keys.x[0].value).toBe(1000);expect(keys.y[0].value).toBe(600);expect(keys.x[1].value).toBeCloseTo(960);expect(keys.y[1].value).toBeCloseTo(820);
    document.querySelector('#undoBtn').click();expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(1000);expect(Number(document.querySelector('[data-prop="y"]').value)).toBe(600);
    document.querySelector('[data-select="video"]').click();const scale=document.querySelector('[data-prop="scale"]');scale.value='0';scale.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('[data-select="title"]').click();document.querySelector('[data-center-position="both"]').click();expect(document.querySelector('#toast').textContent).toContain('масштаб родителя');
  });
  it('nudges visual layers by one or ten composition pixels with undo and redo',()=>{
    const arrow=(key,shiftKey=false,target=document.body)=>target.dispatchEvent(new KeyboardEvent('keydown',{key,shiftKey,bubbles:true,cancelable:true}));
    arrow('ArrowRight');expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(961);
    arrow('ArrowDown',true);expect(Number(document.querySelector('[data-prop="y"]').value)).toBe(550);
    document.querySelector('#undoBtn').click();expect(Number(document.querySelector('[data-prop="y"]').value)).toBe(540);document.querySelector('#undoBtn').click();expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(960);
    document.querySelector('#redoBtn').click();expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(961);document.querySelector('#redoBtn').click();expect(Number(document.querySelector('[data-prop="y"]').value)).toBe(550);
    arrow('ArrowLeft',false,document.querySelector('#titleInput'));expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(961);
    document.querySelector('[data-select="title"] .layer-lock').click();arrow('ArrowLeft');expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(961);expect(document.querySelector('#toast').textContent).toContain('заблокирован');
    document.querySelector('[data-select="video"]').click();arrow('ArrowLeft');expect(document.querySelector('#toast').textContent).toContain('Подключите исходник');
  });
  it('nudges in composition space through parent transforms and preserves existing position keys',async()=>{
    const arrow=(key,shiftKey=false)=>document.body.dispatchEvent(new KeyboardEvent('keydown',{key,shiftKey,bubbles:true,cancelable:true}));
    document.querySelector('[data-select="video"]').click();for(const [key,value] of [['rotation','90'],['scale','50']]){const input=document.querySelector(`[data-prop="${key}"]`);input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}))}
    document.querySelector('[data-select="title"]').click();const parent=document.querySelector('#parentSelect');parent.value='video';parent.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('[data-key="x,y"]').click();
    for(let i=0;i<25;i++)document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'PageDown',bubbles:true}));
    arrow('ArrowRight');expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(960);expect(Number(document.querySelector('[data-prop="y"]').value)).toBe(538);
    arrow('ArrowUp',true);expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(940);expect(Number(document.querySelector('[data-prop="y"]').value)).toBe(538);
    let blob;globalThis.URL.createObjectURL=vi.fn(value=>{if(value.type==='application/json')blob=value;return 'blob:test'});vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});document.querySelector('#saveProject').click();const project=JSON.parse(await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsText(blob)})),keys=project.clips.find(layer=>layer.id==='title').keyframes;
    expect(keys.x).toHaveLength(2);expect(keys.y).toHaveLength(2);expect(keys.x[0].value).toBe(960);expect(keys.y[0].value).toBe(540);expect(keys.x[1].value).toBeCloseTo(940);expect(keys.y[1].value).toBeCloseTo(538);
    document.querySelector('#undoBtn').click();expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(960);document.querySelector('#undoBtn').click();expect(Number(document.querySelector('[data-prop="y"]').value)).toBe(540);
  });
  it('does not nudge behind a modal or when a keyframe is selected',()=>{
    document.querySelector('[data-clip="title"] .keyframe-marker').dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,cancelable:true,clientX:0}));document.dispatchEvent(new MouseEvent('pointerup',{bubbles:true}));document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(960);
    document.querySelector('[data-select="title"]').click();document.querySelector('[data-menu-command="composition"]').click();document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(960);
  });
  it('copies a selected keyframe to another layer at the playhead with interpolation and undo',async()=>{
    const marker=document.querySelector('[data-clip="title"] [data-keyframe-key="opacity"][data-keyframe-index="1"]');marker.dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,cancelable:true,clientX:0}));document.dispatchEvent(new MouseEvent('pointerup',{bubbles:true}));
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'F9',bubbles:true}));document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'c',ctrlKey:true,bubbles:true}));
    document.querySelector('[data-select="video"]').click();document.querySelector('#stepForward').click();document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'v',ctrlKey:true,bubbles:true}));
    let frames=()=>document.querySelectorAll('[data-clip="video"] [data-keyframe-key="opacity"]');expect(frames()).toHaveLength(1);expect(frames()[0].dataset.interpolation).toBe('ease');expect(Number(document.querySelector('[data-prop="opacity"]').value)).toBe(100);expect(document.querySelector('.track-row[data-row="video"] .keyframe-marker.selected')).toBeTruthy();
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'v',ctrlKey:true,bubbles:true}));expect(frames()).toHaveLength(1);
    document.querySelector('#undoBtn').click();expect(frames()).toHaveLength(0);document.querySelector('#redoBtn').click();expect(frames()).toHaveLength(1);
    let blob;globalThis.URL.createObjectURL=vi.fn(value=>{if(value.type==='application/json')blob=value;return 'blob:test'});vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});document.querySelector('#saveProject').click();const project=JSON.parse(await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsText(blob)})),frame=project.clips.find(c=>c.id==='video').keyframes.opacity[0];expect(frame.value).toBe(100);expect(frame.time).toBeCloseTo(1.24);expect(frame.interpolation).toBe('ease');
  });
  it('replaces an existing keyframe at the playhead and restores it on undo',()=>{
    document.querySelector('[data-key="x,y"]').click();let x=document.querySelector('[data-prop="x"]');x.value='1200';x.dispatchEvent(new Event('input',{bubbles:true}));
    let marker=document.querySelector('[data-clip="title"] [data-keyframe-key="x"]');marker.dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,cancelable:true}));document.dispatchEvent(new MouseEvent('pointerup',{bubbles:true}));document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'c',ctrlKey:true,bubbles:true}));
    document.querySelector('[data-select="video"]').click();x=document.querySelector('[data-prop="x"]');x.value='1500';x.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('[data-key="x,y"]').click();
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'v',ctrlKey:true,bubbles:true}));expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(1200);expect(document.querySelectorAll('[data-clip="video"] [data-keyframe-key="x"]')).toHaveLength(1);
    document.querySelector('#undoBtn').click();expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(1500);document.querySelector('#redoBtn').click();expect(Number(document.querySelector('[data-prop="x"]').value)).toBe(1200);
  });
  it('pastes text and audio-level keyframes only into compatible layers',()=>{
    document.querySelector('[data-key="text"]').click();let marker=document.querySelector('[data-clip="title"] [data-keyframe-key="text"]');marker.dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,cancelable:true}));document.dispatchEvent(new MouseEvent('pointerup',{bubbles:true}));document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'c',ctrlKey:true,bubbles:true}));
    document.querySelector('#addLayer').click();document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'v',ctrlKey:true,bubbles:true}));expect(document.querySelector('#titleInput').value).toBe('NIGHT DRIVE');expect(document.querySelectorAll('.clip.chosen [data-keyframe-key="text"]')).toHaveLength(1);
    document.querySelector('[data-select="music"]').click();const level=document.querySelector('#audioLevel');level.value='-12';level.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('[data-key="audioLevel"]').click();marker=document.querySelector('[data-clip="music"] [data-keyframe-key="audioLevel"]');marker.dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,cancelable:true}));document.dispatchEvent(new MouseEvent('pointerup',{bubbles:true}));document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'c',ctrlKey:true,bubbles:true}));
    document.querySelector('[data-select="title"]').click();document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'v',ctrlKey:true,bubbles:true}));expect(document.querySelector('#toast').textContent).toContain('свойство недоступно');
    document.querySelector('[data-select="video"]').click();document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'v',ctrlKey:true,bubbles:true}));expect(document.querySelectorAll('[data-clip="video"] [data-keyframe-key="audioLevel"]')).toHaveLength(1);
  });
  it('copies keyframes from context menu, blocks incompatible or locked targets, and switches clipboard kinds',()=>{
    document.querySelector('[data-key="text"]').click();const marker=document.querySelector('[data-clip="title"] [data-keyframe-key="text"]');marker.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:100,clientY:100}));document.querySelector('[data-copy-keyframe]').click();
    document.querySelector('[data-select="video"]').click();document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'v',ctrlKey:true,bubbles:true}));expect(document.querySelector('#toast').textContent).toContain('свойство недоступно');expect(document.querySelectorAll('[data-clip="video"] [data-keyframe-key="text"]')).toHaveLength(0);
    document.querySelector('[data-select="title"]').click();document.querySelector('[data-select="title"] .layer-lock').click();document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'v',ctrlKey:true,bubbles:true}));expect(document.querySelector('#toast').textContent).toContain('заблокирован');
    document.querySelector('[data-select="title"] .layer-lock').click();document.querySelector('[data-menu-command="copyLayer"]').click();document.querySelector('[data-menu-command="pasteKeyframe"]').click();expect(document.querySelector('#toast').textContent).toContain('Сначала скопируйте ключевой кадр');
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'v',ctrlKey:true,bubbles:true}));expect(document.querySelectorAll('.track-row')).toHaveLength(5);
  });
  it('clears the copied keyframe when opening a different project',async()=>{
    const marker=document.querySelector('[data-clip="title"] [data-keyframe-key="opacity"]');marker.dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,cancelable:true}));document.dispatchEvent(new MouseEvent('pointerup',{bubbles:true}));document.querySelector('[data-menu-command="copyKeyframe"]').click();
    const project={projectName:'Новая композиция',assets:[],clips:[{id:'t',name:'Новый',text:'Новый',type:'text',color:'purple',start:0,duration:5}]};const input=document.querySelector('#projectFile');Object.defineProperty(input,'files',{configurable:true,value:[new File([JSON.stringify(project)],'new.json',{type:'application/json'})]});input.dispatchEvent(new Event('change',{bubbles:true}));await vi.waitFor(()=>expect(document.querySelector('.project-name').textContent).toBe('Новая композиция'));
    document.querySelector('[data-menu-command="pasteKeyframe"]').click();expect(document.querySelector('#toast').textContent).toContain('Сначала скопируйте ключевой кадр');expect(document.querySelectorAll('.keyframe-marker')).toHaveLength(0);
  });
  it('copies an independent animated layer snapshot, inserts above selection and supports undo/redo',async()=>{
    const key=(letter,extra={})=>document.body.dispatchEvent(new KeyboardEvent('keydown',{key:letter,ctrlKey:true,bubbles:true,cancelable:true,...extra}));
    document.querySelector('[data-mask-add="rectangle"]').click();document.querySelector('[data-key="x,y"]').click();key('c');
    document.querySelector('#titleInput').value='Изменённый оригинал';document.querySelector('#titleInput').dispatchEvent(new Event('input',{bubbles:true}));
    document.querySelector('[data-select="video"]').click();key('v');
    expect(document.querySelectorAll('.track-row')).toHaveLength(5);const first=document.querySelector('.track-label.selected').dataset.select;
    expect(document.querySelector('#titleInput').value).toBe('NIGHT DRIVE');expect(document.querySelector('.track-label.selected').nextElementSibling.dataset.select).toBe('video');
    document.querySelector('[data-mask-geometry="0:width"]').value='40';document.querySelector('[data-mask-geometry="0:width"]').dispatchEvent(new Event('input',{bubbles:true}));
    key('v');const second=document.querySelector('.track-label.selected').dataset.select;expect(second).not.toBe(first);expect(document.querySelector('[data-mask-geometry="0:width"]').value).toBe('80');
    key('z');expect(document.querySelectorAll('.track-row')).toHaveLength(5);key('z',{shiftKey:true});expect(document.querySelectorAll('.track-row')).toHaveLength(6);
    let blob;globalThis.URL.createObjectURL=vi.fn(value=>{if(value.type==='application/json')blob=value;return 'blob:test'});vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});document.querySelector('#saveProject').click();
    const saved=JSON.parse(await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsText(blob)}));const original=saved.clips.find(c=>c.id==='title'),a=saved.clips.find(c=>c.id===first),b=saved.clips.find(c=>c.id===second);
    expect(original.text).toBe('Изменённый оригинал');expect(a.text).toBe('NIGHT DRIVE');expect(a.keyframes).toEqual(original.keyframes);expect(a.masks[0].width).toBe(40);expect(b.masks[0].width).toBe(80);expect(a.start).toBe(original.start);expect(a.duration).toBe(original.duration);
  });
  it('keeps text clipboard shortcuts native and rejects unavailable copied sources',()=>{
    const shortcut=(el,key)=>{const event=new KeyboardEvent('keydown',{key,ctrlKey:true,bubbles:true,cancelable:true});el.dispatchEvent(event);return event.defaultPrevented};
    expect(shortcut(document.querySelector('#titleInput'),'c')).toBe(false);expect(shortcut(document.querySelector('#titleInput'),'v')).toBe(false);expect(document.querySelectorAll('.track-row')).toHaveLength(4);
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['video'],'footage.mp4',{type:'video/mp4'})]});input.dispatchEvent(new Event('change',{bubbles:true}));shortcut(document.body,'c');document.querySelector('#undoBtn').click();shortcut(document.body,'v');expect(document.querySelectorAll('.track-row')).toHaveLength(4);expect(document.querySelector('#toast').textContent).toContain('Исходник');
  });
  it('pastes with the current relinked source and clears the buffer when opening a project',async()=>{
    const project={projectName:'Clipboard test',seconds:1,assets:[{sourceId:'s1',name:'old.mp4',type:'video',color:'teal',size:'—',thumb:'film',missing:true}],clips:[{id:'v1',sourceId:'s1',name:'old.mp4',type:'video',color:'teal',start:0,duration:5,sourceDuration:20,missing:true}]};
    const open=async()=>{const input=document.querySelector('#projectFile');Object.defineProperty(input,'files',{configurable:true,value:[new File([JSON.stringify(project)],'project.json',{type:'application/json'})]});input.dispatchEvent(new Event('change',{bubbles:true}));await vi.waitFor(()=>expect(document.querySelector('.project-name').textContent).toBe('Clipboard test'))};
    await open();document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'c',ctrlKey:true,bubbles:true}));document.querySelector('[data-relink-asset]').click();const input=document.querySelector('#relinkInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['video'],'new.mp4',{type:'video/mp4'})]});input.dispatchEvent(new Event('change',{bubbles:true}));
    const current=document.querySelector('#sourceVideo').src;document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'v',ctrlKey:true,bubbles:true}));expect(document.querySelectorAll('.track-row')).toHaveLength(2);expect([...document.querySelectorAll('.preview-scene video[data-layer-id]')].every(el=>el.src===current)).toBe(true);
    await open();await vi.waitFor(()=>expect(document.querySelectorAll('.track-row')).toHaveLength(1));document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'v',ctrlKey:true,bubbles:true}));expect(document.querySelectorAll('.track-row')).toHaveLength(1);expect(document.querySelector('#toast').textContent).toContain('Сначала скопируйте');
  });
  it('copies trimmed audio with independent playback and preserves its source offset',async()=>{
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['sound'],'sound.wav',{type:'audio/wav'})]});input.dispatchEvent(new Event('change',{bubbles:true}));
    for(let i=0;i<5;i++)document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'PageDown',shiftKey:true,bubbles:true}));document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'[',code:'BracketLeft',altKey:true,bubbles:true}));
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'c',ctrlKey:true,bubbles:true}));document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'v',ctrlKey:true,bubbles:true}));
    const play=vi.spyOn(MockAudio.prototype,'play');document.querySelector('#playBtn').click();expect(play).toHaveBeenCalledTimes(2);expect(play.mock.instances[0]).not.toBe(play.mock.instances[1]);document.querySelector('#playBtn').click();
    let blob;globalThis.URL.createObjectURL=vi.fn(value=>{if(value.type==='application/json')blob=value;return 'blob:test'});vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});document.querySelector('#saveProject').click();const saved=JSON.parse(await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsText(blob)}));const layers=saved.clips.filter(c=>c.sourceName==='sound.wav');expect(layers).toHaveLength(2);expect(layers[0].sourceOffset).toBeCloseTo(2);expect(layers[0].sourceOffset).toBe(layers[1].sourceOffset);expect(layers[0].start).toBe(layers[1].start);
  });
  it('parents layers, inherits parent transforms, prevents cycles, and applies Easy Ease',()=>{
    const parent=document.querySelector('#parentSelect');expect([...parent.options].some(option=>option.value==='video')).toBe(true);
    parent.value='video';parent.dispatchEvent(new Event('change',{bubbles:true}));
    document.querySelector('#easyEase').click();expect(document.querySelector('#toast').textContent).toContain('Easy Ease');
    document.querySelector('[data-select="video"]').click();expect([...document.querySelector('#parentSelect').options].some(option=>option.value==='title')).toBe(false);
    const x=document.querySelector('[data-prop="x"]');x.value='1100';x.dispatchEvent(new Event('input',{bubbles:true}));expect(document.querySelector('#sceneTitle').style.transform).toContain('54.6875px');
  });
  it('sets and drags the work-area boundaries, then resets and undoes the range',()=>{
    document.querySelector('#workStart').click();document.querySelector('#stepForward').click();document.querySelector('#workEnd').click();
    expect(document.querySelector('#workAreaReadout').textContent).toContain('00:00:03:05');expect(document.querySelector('#workAreaReadout').textContent).toContain('00:00:03:06');document.querySelector('#jumpStart').click();expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:03:05');document.querySelector('#jumpEnd').click();expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:03:06');
    const scroller=document.querySelector('#trackScroller');vi.spyOn(scroller,'getBoundingClientRect').mockReturnValue({left:0,right:900,top:0,bottom:100,width:900,height:100,x:0,y:0,toJSON(){}});
    document.querySelector('[data-work-handle="end"]').dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,cancelable:true,clientX:162}));document.dispatchEvent(new MouseEvent('pointermove',{bubbles:true,clientX:450}));document.dispatchEvent(new MouseEvent('pointerup',{bubbles:true}));
    const range=document.querySelector('#workAreaReadout').textContent;expect(range).toContain('00:00:09:00');expect(document.querySelector('.work-area-band').style.width).not.toBe('100%');
    document.querySelector('#workReset').click();expect(document.querySelector('#workAreaReadout').textContent).toContain('00:00:00:00');expect(document.querySelector('#workAreaReadout').textContent).toContain('00:00:18:00');document.querySelector('#undoBtn').click();expect(document.querySelector('#workAreaReadout').textContent).toBe(range);
  });
  it('sets the work area to the selected layer and restores it with undo and redo',()=>{
    document.querySelector('[data-select="title"]').click();document.querySelector('[data-menu-command="workFromLayer"]').click();const range=document.querySelector('#workAreaReadout').textContent;expect(range).toBe('00:00:00:00 — 00:00:08:05');
    document.querySelector('[data-menu-command="workFromLayer"]').click();document.querySelector('#undoBtn').click();expect(document.querySelector('#workAreaReadout').textContent).toContain('00:00:18:00');document.querySelector('#redoBtn').click();expect(document.querySelector('#workAreaReadout').textContent).toBe(range);
  });
  it('solos timeline layers, isolates the preview, and supports undo',()=>{
    document.querySelector('[data-solo-layer="video"]').click();expect(document.querySelector('[data-solo-layer="video"]').classList.contains('active')).toBe(true);expect(document.querySelector('#sceneTitle').style.display).toBe('none');
    document.querySelector('#undoBtn').click();expect(document.querySelector('[data-solo-layer="video"]').classList.contains('active')).toBe(false);expect(document.querySelector('#sceneTitle').style.display).toBe('block');
  });
  it('navigates selected-layer keyframes and supports frame and work-area shortcuts',()=>{
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'j',bubbles:true}));expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:01:12');
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'j',bubbles:true}));expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:01:05');
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'k',bubbles:true}));expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:01:12');
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Home',bubbles:true}));expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:00:00');
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'PageDown',bubbles:true}));expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:00:01');
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'PageDown',shiftKey:true,bubbles:true}));expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:00:11');
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'End',bubbles:true}));expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:18:00');
  });
  it('updates composition dimensions, frame rate, duration, and undo state',()=>{
    document.querySelectorAll('.right-tabs button')[2].click();
    const form=document.querySelector('.settings-dialog');expect(form).toBeTruthy();
    document.querySelector('#compWidth').value='1280';document.querySelector('#compHeight').value='720';document.querySelector('#compFps').value='30';document.querySelector('#compDuration').value='8';
    form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
    expect(document.querySelector('.timeline-footer').textContent).toContain('30 fps');expect(document.querySelector('.timeline-footer').textContent).toContain('1280 × 720');expect(document.querySelector('#timeDuration').textContent).toBe('00:00:08:00');
    document.querySelector('#undoBtn').click();expect(document.querySelector('.timeline-footer').textContent).toContain('25 fps');expect(document.querySelector('#timeDuration').textContent).toBe('00:00:18:00');
  });
  it('creates editable rectangle and ellipse masks on layers',()=>{
    document.querySelector('[data-mask-add="rectangle"]').click();
    expect(document.querySelector('#sceneTitle').style.maskImage).toContain('linear-gradient');
    const shape=document.querySelector('[data-mask-shape="0"]');shape.value='ellipse';shape.dispatchEvent(new Event('change',{bubbles:true}));
    expect(document.querySelector('#sceneTitle').style.maskImage).toContain('radial-gradient');
    const x=document.querySelector('[data-mask-geometry="0:x"]');x.value='20';x.dispatchEvent(new Event('input',{bubbles:true}));expect(document.querySelector('#sceneTitle').style.maskPosition).toContain('100%');
    const opacity=document.querySelector('[data-mask-opacity="0"]');opacity.value='55';opacity.dispatchEvent(new Event('input',{bubbles:true}));expect(document.querySelector('.mask-row output').textContent).toBe('55%');
    document.querySelector('[data-mask-remove="0"]').click();expect(document.querySelector('.mask-row')).toBeNull();
  });
  it('adds animated audio-level controls to audio layers',()=>{
    document.querySelector('[data-select="music"]').click();
    const level=document.querySelector('#audioLevel');expect(level).toBeTruthy();level.value='-18';level.dispatchEvent(new Event('input',{bubbles:true}));
    expect(document.querySelector('#audioLevelValue').textContent).toBe('-18.0 dB');
    document.querySelector('[data-key="audioLevel"]').click();expect(document.querySelector('[data-key="audioLevel"]').classList.contains('marked')).toBe(true);
  });
  it('mounts the editor and adds/undoes/redoes a text layer',()=>{
    expect(document.querySelectorAll('.track-row')).toHaveLength(4);expect(document.querySelector('#sceneTitle').textContent).toContain('NIGHT DRIVE');
    document.querySelector('#addLayer').click();expect(document.querySelectorAll('.track-row')).toHaveLength(5);expect(document.querySelector('#titleInput').value).toContain('НОВЫЙ ТЕКСТ');
    document.querySelector('#undoBtn').click();expect(document.querySelectorAll('.track-row')).toHaveLength(4);
    document.querySelector('#redoBtn').click();expect(document.querySelectorAll('.track-row')).toHaveLength(5);
  });
  it('sets per-keyframe interpolation from the classic context menu',()=>{
    let marker=document.querySelector('[data-clip="title"] .keyframe-marker[data-keyframe-key="opacity"]');marker.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:100,clientY:100}));
    expect(document.querySelector('.keyframe-context-menu')).toBeTruthy();document.querySelector('.keyframe-context-menu [data-interpolation="ease"]').click();
    marker=document.querySelector('[data-clip="title"] .keyframe-marker[data-keyframe-key="opacity"]');expect(marker.dataset.interpolation).toBe('ease');marker.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:100,clientY:100}));document.querySelector('.keyframe-context-menu [data-interpolation="hold"]').click();
    expect(document.querySelector('[data-clip="title"] .keyframe-marker[data-keyframe-key="opacity"]').dataset.interpolation).toBe('hold');
  });
  it('expands keyframed layers into property lanes and restores their disclosure state',()=>{
    document.querySelector('[data-expand-layer="title"]').click();expect(document.querySelectorAll('.property-track-label')).toHaveLength(2);expect(document.querySelectorAll('.property-track-row')).toHaveLength(2);
    const marker=document.querySelector('.property-track-row[data-property="opacity"] .keyframe-marker');expect(marker).toBeTruthy();marker.dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,cancelable:true,clientX:20}));document.dispatchEvent(new MouseEvent('pointerup',{bubbles:true}));expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:00:00');
    document.querySelector('[data-expand-layer="title"]').click();expect(document.querySelectorAll('.property-track-row')).toHaveLength(0);
  });
  it('drags, scrubs to, and removes keyframes directly on timeline clips',()=>{
    const scroller=document.querySelector('#trackScroller');vi.spyOn(scroller,'getBoundingClientRect').mockReturnValue({left:0,right:900,top:0,bottom:100,width:900,height:100,x:0,y:0,toJSON(){}});
    const marker=document.querySelector('[data-clip="title"] .keyframe-marker[data-keyframe-key="opacity"][data-keyframe-index="0"]');marker.dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,cancelable:true,clientX:0}));document.dispatchEvent(new MouseEvent('pointermove',{bubbles:true,clientX:10}));document.dispatchEvent(new MouseEvent('pointerup',{bubbles:true}));
    const moved=document.querySelector('[data-clip="title"] .keyframe-marker[data-keyframe-key="opacity"][data-keyframe-index="0"]');expect(moved.title).toContain('00:00:00:05');moved.dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,cancelable:true,clientX:10}));document.dispatchEvent(new MouseEvent('pointerup',{bubbles:true}));expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:00:05');
    const latest=document.querySelector('[data-clip="title"] .keyframe-marker[data-keyframe-key="opacity"][data-keyframe-index="0"]');latest.dispatchEvent(new MouseEvent('dblclick',{bubbles:true,cancelable:true}));expect(document.querySelectorAll('[data-clip="title"] .keyframe-marker[data-keyframe-key="opacity"]')).toHaveLength(1);
  });
  it('edits title, type style, keyframes, and attached effects',()=>{
    const title=document.querySelector('#titleInput');title.value='CITY LIGHTS';title.dispatchEvent(new Event('input',{bubbles:true}));expect(document.querySelector('#sceneTitle').textContent).toContain('CITY LIGHTS');
    const size=document.querySelector('#textSize');size.value='110';size.dispatchEvent(new Event('input',{bubbles:true}));expect(Number.parseFloat(document.querySelector('#sceneTitle').style.fontSize)).toBeGreaterThan(30);
    document.querySelector('#boldToggle').click();document.querySelector('[data-key="rotation"]').click();expect(document.querySelector('[data-key="rotation"]').classList.contains('marked')).toBe(true);
    document.querySelector('.add-effect').click();document.querySelector('[data-effect-name="Размытие"]').click();expect(document.querySelector('.effect-card b').textContent).toBe('Размытие');
    const range=document.querySelector('.effect-range');range.value='72';range.dispatchEvent(new Event('input',{bubbles:true}));expect(document.querySelector('.effect-card output').value).toBe('72');
  });
  it('imports media, filters the library, and changes timeline zoom and snapping',()=>{
    const file=new File(['fake image bytes'],'cover.png',{type:'image/png'}),input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[file]});input.dispatchEvent(new Event('change',{bubbles:true}));
    expect(document.querySelectorAll('.asset')).toHaveLength(4);expect(document.querySelector('#sourceImage').style.display).toBe('block');
    document.querySelectorAll('.asset-tabs button')[2].click();expect([...document.querySelectorAll('.asset')].filter(x=>x.style.display!=='none')).toHaveLength(1);
    document.querySelector('#zoomIn').click();expect(document.querySelector('#tracks').style.width).toBe('110%');document.querySelector('#snapToggle').click();expect(document.querySelector('#snapToggle').classList.contains('active')).toBe(false);
  });
  it('duplicates, splits, deletes, and undoes a clip',()=>{
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'d',ctrlKey:true,bubbles:true}));expect(document.querySelectorAll('.track-row')).toHaveLength(5);
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'s',bubbles:true}));expect(document.querySelectorAll('.track-row')).toHaveLength(6);
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Delete',bubbles:true}));expect(document.querySelectorAll('.track-row')).toHaveLength(5);
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'z',ctrlKey:true,bubbles:true}));expect(document.querySelectorAll('.track-row')).toHaveLength(6);
  });
  it('opens a saved project, toggles playback, loop, visibility, and saves',async()=>{
    const project={version:1,projectName:'Тестовый проект',seconds:1,clips:[{id:'loaded',name:'Титр · ТЕСТ',text:'ТЕСТ',type:'text',color:'purple',start:0,duration:5}],assets:[]};
    const file=new File([JSON.stringify(project)],'test.evrik.json',{type:'application/json'}),input=document.querySelector('#projectFile');Object.defineProperty(input,'files',{configurable:true,value:[file]});input.dispatchEvent(new Event('change',{bubbles:true}));
    await vi.waitFor(()=>expect(document.querySelector('#projectName').textContent).toBe('Тестовый проект'));expect(document.querySelectorAll('.track-row')).toHaveLength(1);
    document.querySelector('#loopToggle').click();expect(document.querySelector('#loopToggle').classList.contains('active')).toBe(false);
    document.querySelector('.layer-eye').click();expect(document.querySelector('[data-clip="loaded"]').classList.contains('hidden-clip')).toBe(true);
    document.querySelector('#playBtn').click();document.querySelector('#playBtn').click();const saveClick=vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});document.querySelector('#saveProject').click();expect(saveClick).toHaveBeenCalled();
  });
  it('adds and removes timeline markers, changes blend mode, and fits the preview',()=>{
    document.querySelector('#keyframeToggle').click();expect(document.querySelector('#keyframeToggle').classList.contains('active')).toBe(false);document.querySelector('#keyframeToggle').click();
    document.querySelector('#addMarker').click();expect(document.querySelectorAll('.timeline-marker')).toHaveLength(1);
    document.querySelector('.timeline-marker').dispatchEvent(new MouseEvent('dblclick',{bubbles:true}));document.querySelector('[data-delete-marker]').click();expect(document.querySelectorAll('.timeline-marker')).toHaveLength(0);
    document.querySelector('#blendSelect').click();expect(document.querySelector('#blendSelect').textContent).toContain('Экран');expect(document.querySelector('#sceneTitle').style.mixBlendMode).toBe('screen');
    document.querySelector('#zoomBtn').click();document.querySelector('#fitBtn').click();expect(document.querySelector('#canvasWrap').style.transform).toBe('scale(1)');
  });
  it('exports imported media with its effect and blend mode through canvas-to-WebM',async()=>{
    const ctx={canvas:null,createLinearGradient:()=>({addColorStop:vi.fn()}),fillRect:vi.fn(),beginPath:vi.fn(),moveTo:vi.fn(),lineTo:vi.fn(),closePath:vi.fn(),fill:vi.fn(),stroke:vi.fn(),setLineDash:vi.fn(),fillText:vi.fn(),drawImage:vi.fn(),save:vi.fn(),restore:vi.fn(),translate:vi.fn(),rotate:vi.fn(),scale:vi.fn()};
    HTMLCanvasElement.prototype.getContext=function(){ctx.canvas=this;return ctx};
    const file=new File(['test image'],'composite.png',{type:'image/png'}),input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[file]});input.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('#workStart').click();document.querySelector('#stepForward').click();document.querySelector('#workEnd').click();
    document.querySelector('.add-effect').click();document.querySelector('[data-effect-name="Размытие"]').click();document.querySelector('#blendSelect').click();Object.defineProperty(document.querySelector('#sourceImage'),'complete',{configurable:true,value:true});
    HTMLCanvasElement.prototype.captureStream=()=>({addTrack:vi.fn(),getTracks:()=>[{stop:vi.fn()}]});
    class FakeRecorder{static isTypeSupported=()=>true;constructor(stream,options){this.stream=stream;this.mimeType=options?.mimeType||'video/webm'}start(){this.state='recording'}stop(){this.ondataavailable?.({data:new Blob(['webm'])});this.state='inactive';this.onstop?.()}}
    window.MediaRecorder=FakeRecorder;vi.spyOn(globalThis,'requestAnimationFrame').mockImplementation(callback=>{callback(0);return 1});
    const now=vi.spyOn(performance,'now').mockImplementation((()=>{let clock=0;return ()=>clock+=20000})());
    const download=vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});
    markVisualMediaReady();document.querySelector('#exportBtn').click();
    await vi.waitFor(()=>expect(download).toHaveBeenCalled(),{timeout:2500});expect(ctx.drawImage).toHaveBeenCalled();expect(ctx.filter).toContain('blur(');expect(ctx.globalCompositeOperation).toBe('screen');expect(document.querySelector('#toast').textContent).toContain('WebM');now.mockRestore();
  });
  it('selects a keyframe, applies F9 only to it, and deletes it without deleting the layer',()=>{
    const marker=document.querySelector('[data-clip="title"] .keyframe-marker[data-keyframe-key="opacity"][data-keyframe-index="0"]');
    marker.dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,cancelable:true}));document.dispatchEvent(new MouseEvent('pointerup',{bubbles:true}));
    marker.dispatchEvent(new MouseEvent('click',{bubbles:true}));expect(marker.classList.contains('selected')).toBe(true);
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'F9',bubbles:true}));
    expect(document.querySelector('[data-clip="title"] [data-keyframe-key="opacity"][data-keyframe-index="0"]').dataset.interpolation).toBe('ease');
    expect(document.querySelector('[data-clip="title"] [data-keyframe-key="opacity"][data-keyframe-index="1"]').dataset.interpolation).toBe('linear');
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Delete',bubbles:true}));
    expect(document.querySelectorAll('.track-row')).toHaveLength(4);expect(document.querySelectorAll('[data-clip="title"] [data-keyframe-key="opacity"]')).toHaveLength(1);
    document.querySelector('#undoBtn').click();expect(document.querySelectorAll('[data-clip="title"] [data-keyframe-key="opacity"]')).toHaveLength(2);
  });
  it('preserves source position when splitting and trimming imported video',()=>{
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['video'],'clip.mp4',{type:'video/mp4'})]});input.dispatchEvent(new Event('change',{bubbles:true}));
    for(let i=0;i<5;i++)document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'PageDown',shiftKey:true,bubbles:true}));
    expect(document.querySelector('#sourceVideo').currentTime).toBeCloseTo(2);
    const scroller=document.querySelector('#trackScroller');vi.spyOn(scroller,'getBoundingClientRect').mockReturnValue({left:0,width:900});
    const clip=document.querySelector('.clip.chosen');clip.setPointerCapture=vi.fn();
    clip.querySelector('[data-trim="left"]').dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,cancelable:true,clientX:0}));clip.dispatchEvent(new MouseEvent('pointermove',{bubbles:true,clientX:50}));clip.dispatchEvent(new MouseEvent('pointerup',{bubbles:true}));
    expect(document.querySelector('#sourceVideo').currentTime).toBeCloseTo(2);
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'s',bubbles:true}));expect(document.querySelector('#sourceVideo').currentTime).toBeCloseTo(2);
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'PageDown',shiftKey:true,bubbles:true}));expect(document.querySelector('#sourceVideo').currentTime).toBeCloseTo(2.4);
    document.querySelector('#undoBtn').click();expect(document.querySelector('#sourceVideo').currentTime).toBeCloseTo(2);
  });
  it.each(['video','audio'])('trims and extends %s boundaries at the playhead while preserving the source position',async type=>{
    const probes=[],create=document.createElement.bind(document),spy=vi.spyOn(document,'createElement').mockImplementation((name,...args)=>{const el=create(name,...args);if(name===type)probes.push(el);return el});
    document.querySelector('#jumpStart').click();const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['fixture'],type+'.webm',{type:type+'/webm'})]});input.dispatchEvent(new Event('change',{bubbles:true}));
    const probe=probes.find(el=>el.dataset.sourceProbe);Object.defineProperty(probe,'duration',{configurable:true,value:6});probe.dispatchEvent(new Event('loadedmetadata'));
    const sourceName=type+'.webm';let projectBlob;globalThis.URL.createObjectURL=vi.fn(blob=>{if(blob.type==='application/json')projectBlob=blob;return 'blob:test'});vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});
    const snapshot=async()=>{document.querySelector('#saveProject').click();return JSON.parse(await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsText(projectBlob)})).clips.find(c=>c.name===sourceName)};
    const forward=(count)=>{for(let i=0;i<count;i++)document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'PageDown',shiftKey:true,bubbles:true}))};
    forward(5);document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'[',code:'BracketLeft',altKey:true,bubbles:true}));let clip=await snapshot();expect(clip.start).toBeCloseTo(2);expect(clip.duration).toBeCloseTo(4);expect(clip.sourceOffset).toBeCloseTo(2);expect(clip.autoDuration).toBe(false);
    for(let i=0;i<2;i++)document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'PageUp',shiftKey:true,bubbles:true}));document.querySelector('#trimIn').click();clip=await snapshot();expect(clip.start).toBeCloseTo(1.2);expect(clip.sourceOffset).toBeCloseTo(1.2);expect(clip.duration).toBeCloseTo(4.8);
    forward(2);document.querySelector('#trimIn').click();clip=await snapshot();expect(clip.start).toBeCloseTo(2);expect(clip.sourceOffset).toBeCloseTo(2);
    forward(5);document.querySelector('#trimOut').click();clip=await snapshot();expect(clip.duration).toBeCloseTo(2);expect(clip.sourceOffset).toBeCloseTo(2);
    document.querySelector('#undoBtn').click();clip=await snapshot();expect(clip.duration).toBeCloseTo(4);document.querySelector('#redoBtn').click();clip=await snapshot();expect(clip.duration).toBeCloseTo(2);
    forward(5);document.body.dispatchEvent(new KeyboardEvent('keydown',{key:']',code:'BracketRight',altKey:true,bubbles:true}));clip=await snapshot();expect(clip.duration).toBeCloseTo(4);expect(clip.start).toBeCloseTo(2);
    forward(1);document.querySelector('#trimOut').click();expect(document.querySelector('#toast').textContent).toContain('вне допустимых');expect((await snapshot()).duration).toBeCloseTo(4);spy.mockRestore();
  });
  it('keeps keyframes at composition time, refuses locked or invalid trims, and ignores typing shortcuts',()=>{
    document.querySelector('#trimIn').click();let clip=document.querySelector('[data-clip="title"]');expect(parseFloat(clip.style.left)).toBeCloseTo(3.2/18*100);expect(document.querySelector('[data-keyframe-key="opacity"]').title).toContain('00:00:00:00');
    document.querySelector('#undoBtn').click();clip=document.querySelector('[data-clip="title"]');expect(parseFloat(clip.style.left)).toBeCloseTo(0);
    document.querySelector('[data-select="title"] .layer-lock').click();document.querySelector('#trimIn').click();expect(document.querySelector('#toast').textContent).toContain('заблокирован');expect(parseFloat(document.querySelector('[data-clip="title"]').style.left)).toBeCloseTo(0);
    document.querySelector('[data-select="title"] .layer-lock').click();document.querySelector('#jumpEnd').click();document.querySelector('#trimIn').click();expect(document.querySelector('#toast').textContent).toContain('вне допустимых');expect(parseFloat(document.querySelector('[data-clip="title"]').style.left)).toBeCloseTo(0);
    document.querySelector('#jumpStart').click();const input=document.querySelector('#titleInput');input.dispatchEvent(new KeyboardEvent('keydown',{key:']',code:'BracketRight',altKey:true,bubbles:true}));expect(parseFloat(document.querySelector('[data-clip="title"]').style.width)).toBeCloseTo(8.2/18*100);
  });
  it('aligns the selected layer in and out points with the playhead and moves its keyframes',()=>{
    const key=(code,value)=>document.body.dispatchEvent(new KeyboardEvent('keydown',{key:value,code,bubbles:true}));
    key('BracketLeft','[');let clip=document.querySelector('[data-clip="title"]');expect(parseFloat(clip.style.left)).toBeCloseTo(3.2/18*100);expect(parseFloat(clip.style.width)).toBeCloseTo(8.2/18*100);
    expect(clip.querySelector('[data-keyframe-key="opacity"][data-keyframe-index="0"]').title).toContain('00:00:03:05');expect(clip.querySelector('[data-keyframe-key="opacity"][data-keyframe-index="1"]').title).toContain('00:00:04:10');
    for(let i=0;i<23;i++)document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'PageDown',shiftKey:true,bubbles:true}));key('BracketRight',']');clip=document.querySelector('[data-clip="title"]');expect(parseFloat(clip.style.left)).toBeCloseTo(4.2/18*100);
    document.querySelector('#undoBtn').click();expect(parseFloat(document.querySelector('[data-clip="title"]').style.left)).toBeCloseTo(3.2/18*100);document.querySelector('#redoBtn').click();expect(parseFloat(document.querySelector('[data-clip="title"]').style.left)).toBeCloseTo(4.2/18*100);
    document.querySelector('[data-select="title"] .layer-lock').click();document.querySelector('#jumpStart').click();key('BracketLeft','[');expect(document.querySelector('#toast').textContent).toContain('заблокирован');expect(parseFloat(document.querySelector('[data-clip="title"]').style.left)).toBeCloseTo(4.2/18*100);
    document.querySelector('[data-select="title"] .layer-lock').click();key('BracketRight',']');expect(document.querySelector('#toast').textContent).toContain('не помещается');expect(parseFloat(document.querySelector('[data-clip="title"]').style.left)).toBeCloseTo(4.2/18*100);
    document.querySelector('#selectedMore').click();document.querySelector('[data-layer-action="align-in"]').click();expect(parseFloat(document.querySelector('[data-clip="title"]').style.left)).toBeCloseTo(0);expect(document.querySelector('[data-clip="title"] [data-keyframe-key="opacity"]').title).toContain('00:00:00:00');
  });
  it('keeps a trimmed video source offset when moving the whole layer to the playhead',async()=>{
    document.querySelector('#jumpStart').click();const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['video'],'clip.webm',{type:'video/webm'})]});input.dispatchEvent(new Event('change',{bubbles:true}));
    for(let i=0;i<5;i++)document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'PageDown',shiftKey:true,bubbles:true}));document.querySelector('#trimIn').click();
    for(let i=0;i<5;i++)document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'PageDown',shiftKey:true,bubbles:true}));document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'[',code:'BracketLeft',bubbles:true}));
    expect(document.querySelector('#sourceVideo').currentTime).toBeCloseTo(2);let projectBlob;globalThis.URL.createObjectURL=vi.fn(blob=>{if(blob.type==='application/json')projectBlob=blob;return 'blob:test'});vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});document.querySelector('#saveProject').click();const saved=JSON.parse(await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsText(projectBlob)}));const clip=saved.clips.find(c=>c.name==='clip.webm');expect(clip.start).toBeCloseTo(4);expect(clip.duration).toBeCloseTo(6);expect(clip.sourceOffset).toBeCloseTo(2);
  });
  it('does not extend a media out-point until source duration is known',()=>{
    document.querySelector('#jumpStart').click();const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['video'],'unknown.webm',{type:'video/webm'})]});input.dispatchEvent(new Event('change',{bubbles:true}));
    for(let i=0;i<21;i++)document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'PageDown',shiftKey:true,bubbles:true}));document.querySelector('#trimOut').click();expect(document.querySelector('#toast').textContent).toContain('вне допустимых');expect(parseFloat(document.querySelector('.clip.chosen').style.width)).toBeCloseTo(8/18*100);
  });
  it('keeps masks independent on duplicated layers',()=>{
    document.querySelector('[data-mask-add="rectangle"]').click();
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'d',ctrlKey:true,bubbles:true}));
    const geometry=document.querySelector('[data-mask-geometry="0:x"]');geometry.value='20';geometry.dispatchEvent(new Event('input',{bubbles:true}));
    document.querySelector('[data-select="title"]').click();expect(Number(document.querySelector('[data-mask-geometry="0:x"]').value)).not.toBe(20);
  });
  it('continues to show imported media after the last text layer is deleted',()=>{
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['video'],'clip.mp4',{type:'video/mp4'})]});input.dispatchEvent(new Event('change',{bubbles:true}));
    document.querySelector('[data-select="title"]').click();document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Delete',bubbles:true}));
    expect(document.querySelector('#sceneTitle').style.display).toBe('none');expect(document.querySelector('#sourceVideo').style.display).toBe('block');
  });
  it('previews multiple media and text layers independently in stacking order',()=>{
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['one'],'one.png',{type:'image/png'}),new File(['two'],'two.png',{type:'image/png'})]});input.dispatchEvent(new Event('change',{bubbles:true}));
    const images=[...document.querySelectorAll('.preview-scene img[data-layer-id]')];expect(images).toHaveLength(2);expect(images.every(el=>el.style.display==='block')).toBe(true);expect(new Set(images.map(el=>el.src)).size).toBe(2);
    const rows=[...document.querySelectorAll('.track-row')];expect(Number(images.find(el=>el.dataset.layerId===rows[0].dataset.row).style.zIndex)).toBeGreaterThan(Number(images.find(el=>el.dataset.layerId===rows[1].dataset.row).style.zIndex));
    document.querySelector('#addLayer').click();const titles=[...document.querySelectorAll('.scene-title[data-layer-id]')].filter(el=>el.style.display==='block');expect(titles).toHaveLength(2);expect(titles.some(el=>el.textContent.includes('НОВЫЙ ТЕКСТ'))).toBe(true);
    document.querySelector('[data-solo-layer="title"]').click();expect([...document.querySelectorAll('.preview-scene img[data-layer-id]')].every(el=>el.style.display==='none')).toBe(true);
  });
  it('exports distinct images in back-to-front order without invented captions',async()=>{
    const ctx={canvas:null,createLinearGradient:()=>({addColorStop:vi.fn()}),fillRect:vi.fn(),beginPath:vi.fn(),moveTo:vi.fn(),lineTo:vi.fn(),closePath:vi.fn(),fill:vi.fn(),stroke:vi.fn(),setLineDash:vi.fn(),fillText:vi.fn(),drawImage:vi.fn(),save:vi.fn(),restore:vi.fn(),translate:vi.fn(),rotate:vi.fn(),scale:vi.fn()};HTMLCanvasElement.prototype.getContext=function(){ctx.canvas=this;return ctx};
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['one'],'one.png',{type:'image/png'}),new File(['two'],'two.png',{type:'image/png'})]});input.dispatchEvent(new Event('change',{bubbles:true}));
    const layers=[...document.querySelectorAll('.track-row')].slice(0,2).map(el=>el.dataset.row);document.querySelectorAll('.preview-scene img[data-layer-id]').forEach(el=>Object.defineProperty(el,'complete',{configurable:true,value:true}));document.querySelector('#workStart').click();document.querySelector('#stepForward').click();document.querySelector('#workEnd').click();
    HTMLCanvasElement.prototype.captureStream=()=>({addTrack:vi.fn(),getTracks:()=>[{stop:vi.fn()}]});class Recorder{static isTypeSupported=()=>true;constructor(){this.mimeType='video/webm'}start(){}stop(){this.ondataavailable?.({data:new Blob(['webm'])});this.onstop?.()}}window.MediaRecorder=Recorder;
    const animation=vi.spyOn(globalThis,'requestAnimationFrame').mockImplementation(cb=>{cb(0);return 1}),now=vi.spyOn(performance,'now').mockImplementation((()=>{let clock=0;return ()=>clock+=20000})()),download=vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});
    markVisualMediaReady();document.querySelector('#exportBtn').click();await vi.waitFor(()=>expect(download).toHaveBeenCalled(),{timeout:2500});expect(ctx.drawImage.mock.calls.slice(-2).map(call=>call[0].dataset.layerId)).toEqual([layers[1],layers[0]]);expect(ctx.fillText.mock.calls.some(call=>String(call[0]).includes('EVRIK FILMS')||String(call[0]).includes('AFTER HOURS'))).toBe(false);animation.mockRestore();now.mockRestore();download.mockRestore();
  });
  it('keeps independent source positions for overlapping video layers',()=>{
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['one'],'one.mp4',{type:'video/mp4'})]});input.dispatchEvent(new Event('change',{bubbles:true}));
    for(let i=0;i<5;i++)document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'PageDown',shiftKey:true,bubbles:true}));
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'s',bubbles:true}));
    const videos=[...document.querySelectorAll('.preview-scene video[data-layer-id]')];expect(videos).toHaveLength(2);expect(videos.filter(el=>el.style.display==='block')).toHaveLength(1);expect(videos.find(el=>el.style.display==='block').currentTime).toBeCloseTo(2);
  });
  it('routes every overlapping video source into the export audio mix',async()=>{
    const ctx={canvas:null,fillRect:vi.fn(),fillText:vi.fn(),drawImage:vi.fn(),save:vi.fn(),restore:vi.fn(),translate:vi.fn(),rotate:vi.fn(),scale:vi.fn()};HTMLCanvasElement.prototype.getContext=function(){ctx.canvas=this;return ctx};
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['one'],'one.mp4',{type:'video/mp4'}),new File(['two'],'two.mp4',{type:'video/mp4'})]});input.dispatchEvent(new Event('change',{bubbles:true}));
    const videos=[...document.querySelectorAll('.preview-scene video[data-layer-id]')];expect(videos).toHaveLength(2);expect(videos.every(el=>!el.muted&&el.style.display==='block')).toBe(true);
    document.querySelector('#workStart').click();document.querySelector('#stepForward').click();document.querySelector('#workEnd').click();
    const track={stop:vi.fn()},stream={addTrack:vi.fn(),getTracks:()=>[track]},audioTrack={kind:'audio'},sources=[];
    HTMLCanvasElement.prototype.captureStream=()=>stream;
    class FakeAudioContext{constructor(){this.destination={}}resume(){return Promise.resolve()}createMediaStreamDestination(){return{stream:{getAudioTracks:()=>[audioTrack]}}}createMediaElementSource(el){sources.push(el);return{connect:vi.fn(),disconnect:vi.fn()}}}
    class Recorder{static isTypeSupported=()=>true;constructor(){this.mimeType='video/webm'}start(){}stop(){this.ondataavailable?.({data:new Blob(['webm'])});this.onstop?.()}}
    vi.stubGlobal('AudioContext',FakeAudioContext);window.MediaRecorder=Recorder;
    const animation=vi.spyOn(globalThis,'requestAnimationFrame').mockImplementation(cb=>{cb(0);return 1}),now=vi.spyOn(performance,'now').mockImplementation((()=>{let clock=0;return ()=>clock+=20000})()),download=vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});
    markVisualMediaReady();document.querySelector('#exportBtn').click();await vi.waitFor(()=>expect(download).toHaveBeenCalled(),{timeout:2500});expect(sources).toEqual(expect.arrayContaining(videos));expect(sources).toHaveLength(2);expect(stream.addTrack).toHaveBeenCalledWith(audioTrack);expect(track.stop).toHaveBeenCalled();
    animation.mockRestore();now.mockRestore();download.mockRestore();vi.unstubAllGlobals();
  });
  it('saves portable source references, relinks all split layers, and supports undo',async()=>{
    const input=document.querySelector('#fileInput'),video=new File(['footage'],'footage.mp4',{type:'video/mp4'});Object.defineProperty(input,'files',{configurable:true,value:[video]});input.dispatchEvent(new Event('change',{bubbles:true}));
    for(let i=0;i<5;i++)document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'PageDown',shiftKey:true,bubbles:true}));document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'s',bubbles:true}));
    let projectBlob;globalThis.URL.createObjectURL=vi.fn(blob=>{if(blob.type==='application/json')projectBlob=blob;return `blob:test-${Math.random()}`});const download=vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});
    document.querySelector('#saveProject').click();const text=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsText(projectBlob)});const saved=JSON.parse(text);
    expect(saved.version).toBe(2);expect(text).not.toContain('blob:');const source=saved.assets.find(a=>a.name==='footage.mp4');const savedLayers=saved.clips.filter(c=>c.sourceId===source.sourceId);expect(savedLayers).toHaveLength(2);expect(savedLayers.every(c=>c.missing)).toBe(true);expect(savedLayers.some(c=>Math.abs(c.sourceOffset-2)<.001)).toBe(true);
    const projectInput=document.querySelector('#projectFile');Object.defineProperty(projectInput,'files',{configurable:true,value:[new File([text],'test.evrik.json',{type:'application/json'})]});projectInput.dispatchEvent(new Event('change',{bubbles:true}));await vi.waitFor(()=>expect(document.querySelectorAll('.missing-asset')).toHaveLength(1));
    markVisualMediaReady();document.querySelector('#exportBtn').click();expect(document.querySelector('#toast').textContent).toContain('отсутствующие исходники');
    document.querySelector('[data-relink-asset]').click();const relink=document.querySelector('#relinkInput');Object.defineProperty(relink,'files',{configurable:true,value:[new File(['not video'],'wrong.png',{type:'image/png'})]});relink.dispatchEvent(new Event('change',{bubbles:true}));expect(document.querySelectorAll('.missing-asset')).toHaveLength(1);expect(document.querySelector('#toast').textContent).toContain('того же типа');
    document.querySelector('[data-relink-asset]').click();Object.defineProperty(relink,'files',{configurable:true,value:[video]});relink.dispatchEvent(new Event('change',{bubbles:true}));expect(document.querySelectorAll('.missing-asset')).toHaveLength(0);const videos=[...document.querySelectorAll('.preview-scene video[data-layer-id]')];expect(videos).toHaveLength(2);expect(new Set(videos.map(el=>el.src)).size).toBe(1);expect(videos.find(el=>el.style.display==='block').currentTime).toBeCloseTo(2);
    document.querySelector('#undoBtn').click();expect(document.querySelectorAll('.missing-asset')).toHaveLength(1);document.querySelector('#redoBtn').click();expect(document.querySelectorAll('.missing-asset')).toHaveLength(0);expect(document.querySelectorAll('.preview-scene video[data-layer-id]')).toHaveLength(2);download.mockRestore();
  });
  it('recovers legacy blob references and relinks an audio source',async()=>{
    const project={version:1,projectName:'Старый проект',seconds:1,assets:[{name:'music.wav',type:'audio',color:'blue',size:'00:32',thumb:'wave',url:'blob:old'}],clips:[{id:'music1',name:'music.wav',type:'audio',color:'blue',start:0,duration:5,url:'blob:old'},{id:'music2',name:'music.wav · 2',type:'audio',color:'blue',start:1,duration:4,sourceOffset:1,url:'blob:old'}]};
    const input=document.querySelector('#projectFile');Object.defineProperty(input,'files',{configurable:true,value:[new File([JSON.stringify(project)],'old.json',{type:'application/json'})]});input.dispatchEvent(new Event('change',{bubbles:true}));await vi.waitFor(()=>expect(document.querySelectorAll('.missing-asset')).toHaveLength(1));
    document.querySelector('[data-relink-asset]').click();const relink=document.querySelector('#relinkInput');Object.defineProperty(relink,'files',{configurable:true,value:[new File(['sound'],'music.wav',{type:'audio/wav'})]});relink.dispatchEvent(new Event('change',{bubbles:true}));expect(document.querySelectorAll('.missing-asset')).toHaveLength(0);expect(document.querySelectorAll('.track-row')).toHaveLength(2);
    let projectBlob;globalThis.URL.createObjectURL=vi.fn(blob=>{if(blob.type==='application/json')projectBlob=blob;return 'blob:test'});const download=vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});document.querySelector('#saveProject').click();const text=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsText(projectBlob)});const saved=JSON.parse(text);expect(saved.clips[0].sourceId).toBe(saved.clips[1].sourceId);expect(saved.clips[1].sourceOffset).toBe(1);download.mockRestore();
  });
  it('uses media metadata for imported video duration and prevents trimming past the source',()=>{
    const probes=[],create=document.createElement.bind(document),spy=vi.spyOn(document,'createElement').mockImplementation((name,...args)=>{const el=create(name,...args);if(name==='video')probes.push(el);return el});
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['video'],'short.mp4',{type:'video/mp4'})]});input.dispatchEvent(new Event('change',{bubbles:true}));
    const probe=probes.find(el=>el.dataset.sourceProbe);expect(probe).toBeTruthy();Object.defineProperty(probe,'duration',{configurable:true,value:5.5});probe.dispatchEvent(new Event('loadedmetadata'));
    expect(document.querySelector('.asset-info span').textContent).toContain('00:05');expect(parseFloat(document.querySelector('.clip.chosen').style.width)).toBeCloseTo(5.5/18*100);
    const scroller=document.querySelector('#trackScroller');vi.spyOn(scroller,'getBoundingClientRect').mockReturnValue({left:0,width:900});const clip=document.querySelector('.clip.chosen');clip.setPointerCapture=vi.fn();clip.querySelector('[data-trim="right"]').dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,clientX:0}));clip.dispatchEvent(new MouseEvent('pointermove',{bubbles:true,clientX:400}));clip.dispatchEvent(new MouseEvent('pointerup',{bubbles:true}));expect(parseFloat(document.querySelector('.clip.chosen').style.width)).toBeCloseTo(5.5/18*100);
    document.querySelector('.asset').dispatchEvent(new MouseEvent('dblclick',{bubbles:true}));expect(parseFloat(document.querySelector('.clip.chosen').style.width)).toBeCloseTo(5.5/18*100);spy.mockRestore();
  });
  it('uses audio duration and limits imported clips to the remaining composition',()=>{
    const probes=[],create=document.createElement.bind(document),spy=vi.spyOn(document,'createElement').mockImplementation((name,...args)=>{const el=create(name,...args);if(name==='audio')probes.push(el);return el});
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'End',bubbles:true}));const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['audio'],'sound.wav',{type:'audio/wav'})]});input.dispatchEvent(new Event('change',{bubbles:true}));
    const probe=probes.find(el=>el.dataset.sourceProbe);Object.defineProperty(probe,'duration',{configurable:true,value:3});probe.dispatchEvent(new Event('loadedmetadata'));
    const clip=document.querySelector('.clip.chosen');expect(parseFloat(clip.style.left)+parseFloat(clip.style.width)).toBeCloseTo(100);expect(parseFloat(clip.style.width)).toBeCloseTo((1/25)/18*100);spy.mockRestore();
  });
  it('does not overwrite a trim when source metadata arrives during a drag',()=>{
    const probes=[],create=document.createElement.bind(document),spy=vi.spyOn(document,'createElement').mockImplementation((name,...args)=>{const el=create(name,...args);if(name==='video')probes.push(el);return el});
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['video'],'long.mp4',{type:'video/mp4'})]});input.dispatchEvent(new Event('change',{bubbles:true}));
    const scroller=document.querySelector('#trackScroller');vi.spyOn(scroller,'getBoundingClientRect').mockReturnValue({left:0,width:900});const clip=document.querySelector('.clip.chosen');clip.setPointerCapture=vi.fn();clip.querySelector('[data-trim="right"]').dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,clientX:0}));clip.dispatchEvent(new MouseEvent('pointermove',{bubbles:true,clientX:-150}));
    const probe=probes.find(el=>el.dataset.sourceProbe);Object.defineProperty(probe,'duration',{configurable:true,value:10});probe.dispatchEvent(new Event('loadedmetadata'));expect(document.querySelector('.clip.chosen')).toBe(clip);clip.dispatchEvent(new MouseEvent('pointerup',{bubbles:true}));
    expect(parseFloat(document.querySelector('.clip.chosen').style.width)).toBeCloseTo(5/18*100);expect(document.querySelector('.asset-info span').textContent).toContain('00:10');spy.mockRestore();
  });
  it('ignores late metadata from a source replaced by relinking',async()=>{
    const probes=[],create=document.createElement.bind(document),spy=vi.spyOn(document,'createElement').mockImplementation((name,...args)=>{const el=create(name,...args);if(name==='video')probes.push(el);return el});
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['video'],'old.mp4',{type:'video/mp4'})]});input.dispatchEvent(new Event('change',{bubbles:true}));const old=probes.find(el=>el.dataset.sourceProbe),id=old.dataset.sourceProbe;
    const project={version:2,projectName:'Relink',seconds:1,assets:[{sourceId:id,name:'old.mp4',type:'video',color:'teal',size:'—',thumb:'film',missing:true}],clips:[{id:'layer',sourceId:id,name:'old.mp4',type:'video',color:'teal',start:0,duration:8,missing:true}]};
    const pi=document.querySelector('#projectFile');Object.defineProperty(pi,'files',{configurable:true,value:[new File([JSON.stringify(project)],'test.json',{type:'application/json'})]});pi.dispatchEvent(new Event('change',{bubbles:true}));await vi.waitFor(()=>expect(document.querySelector('.missing-asset')).toBeTruthy());document.querySelector('[data-relink-asset]').click();const relink=document.querySelector('#relinkInput');Object.defineProperty(relink,'files',{configurable:true,value:[new File(['new'],'new.mp4',{type:'video/mp4'})]});relink.dispatchEvent(new Event('change',{bubbles:true}));
    const replacement=probes.filter(el=>el.dataset.sourceProbe===id).at(-1);expect(replacement).not.toBe(old);Object.defineProperty(old,'duration',{configurable:true,value:2});old.dispatchEvent(new Event('loadedmetadata'));expect(document.querySelector('.asset-info span').textContent).not.toContain('00:02');
    Object.defineProperty(replacement,'duration',{configurable:true,value:6});replacement.dispatchEvent(new Event('loadedmetadata'));expect(document.querySelector('.asset-info span').textContent).toContain('00:06');expect(parseFloat(document.querySelector('.clip.chosen').style.width)).toBeCloseTo(6/18*100);spy.mockRestore();
  });
  it('seeks paused audio and video to the playhead before resuming playback',()=>{
    document.querySelector('#jumpStart').click();
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['audio'],'sound.wav',{type:'audio/wav'}),new File(['video'],'video.webm',{type:'video/webm'})]});input.dispatchEvent(new Event('change',{bubbles:true}));
    for(let i=0;i<5;i++)document.querySelector('#stepForward').click();
    const video=document.querySelector('#sourceVideo');video.currentTime=0;
    const audioPlay=vi.spyOn(MockAudio.prototype,'play');let videoStart;HTMLMediaElement.prototype.play=vi.fn(function(){videoStart=this.currentTime;return Promise.resolve()});
    document.querySelector('#playBtn').click();
    expect(audioPlay).toHaveBeenCalled();expect(audioPlay.mock.instances[0].currentTime).toBeCloseTo(.2);expect(videoStart).toBeCloseTo(.2);
    document.querySelector('#playBtn').click();
  });
  it('keeps playback aligned with elapsed time after delayed timer callbacks',()=>{
    let tick;const interval=vi.spyOn(globalThis,'setInterval').mockImplementation(cb=>{tick=cb;return 11}),clear=vi.spyOn(globalThis,'clearInterval').mockImplementation(()=>{}),now=vi.spyOn(performance,'now').mockReturnValueOnce(0).mockReturnValueOnce(1200).mockReturnValueOnce(1800);
    document.querySelector('#jumpStart').click();document.querySelector('#playBtn').click();tick();expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:01:05');
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'PageDown',bubbles:true}));tick();expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:01:21');document.querySelector('#playBtn').click();expect(clear).toHaveBeenCalled();interval.mockRestore();clear.mockRestore();now.mockRestore();
  });
  it('moves layer keyframes with the clip and preserves them through undo and duplication',()=>{
    const scroller=document.querySelector('#trackScroller');vi.spyOn(scroller,'getBoundingClientRect').mockReturnValue({left:0,width:900});const clip=document.querySelector('[data-clip="title"]');clip.setPointerCapture=vi.fn();
    clip.querySelector('[data-move]').dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,clientX:0}));clip.dispatchEvent(new MouseEvent('pointermove',{bubbles:true,clientX:50}));clip.dispatchEvent(new MouseEvent('pointermove',{bubbles:true,clientX:100}));clip.dispatchEvent(new MouseEvent('pointerup',{bubbles:true}));
    const key=()=>document.querySelector('[data-clip="title"] [data-keyframe-key="opacity"][data-keyframe-index="0"]');expect(key().title).toContain('00:00:02:00');expect(document.querySelector('[data-clip="title"] [data-keyframe-key="opacity"][data-keyframe-index="1"]').title).toContain('00:00:03:05');
    document.querySelector('#undoBtn').click();expect(key().title).toContain('00:00:00:00');document.querySelector('#redoBtn').click();expect(key().title).toContain('00:00:02:00');
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'d',ctrlKey:true,bubbles:true}));const copy=document.querySelector('.clip.chosen'),original=document.querySelector('[data-clip="title"]');expect(copy.style.left).toBe(original.style.left);expect(copy.querySelector('[data-keyframe-key="opacity"]').title).toContain('00:00:02:00');
  });
  it('reorders visual layers in preview and export, with undo and keyboard shortcuts',async()=>{
    const ctx={canvas:null,fillRect:vi.fn(),fillText:vi.fn(),drawImage:vi.fn(),save:vi.fn(),restore:vi.fn(),translate:vi.fn(),rotate:vi.fn(),scale:vi.fn()};HTMLCanvasElement.prototype.getContext=function(){ctx.canvas=this;return ctx};
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['a'],'a.png',{type:'image/png'}),new File(['b'],'b.png',{type:'image/png'})]});input.dispatchEvent(new Event('change',{bubbles:true}));
    const order=()=>[...document.querySelectorAll('.track-row')].slice(0,2).map(el=>el.dataset.row),initial=order();document.querySelector('#trackScroller').scrollLeft=120;document.querySelector('#trackScroller').scrollTop=40;document.querySelector('#layerDown').click();expect(order()).toEqual([...initial].reverse());expect(document.querySelector('#trackScroller').scrollLeft).toBe(120);expect(document.querySelector('#trackLabels').scrollTop).toBe(40);
    const images=[...document.querySelectorAll('.preview-scene img[data-layer-id]')];expect(Number(images.find(el=>el.dataset.layerId===initial[1]).style.zIndex)).toBeGreaterThan(Number(images.find(el=>el.dataset.layerId===initial[0]).style.zIndex));
    document.querySelector('#undoBtn').click();expect(order()).toEqual(initial);document.querySelector('#redoBtn').click();expect(order()).toEqual([...initial].reverse());
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowUp',ctrlKey:true,altKey:true,bubbles:true}));expect(order()).toEqual(initial);document.querySelector('#layerDown').click();
    document.querySelectorAll('.preview-scene img[data-layer-id]').forEach(el=>Object.defineProperty(el,'complete',{configurable:true,value:true}));document.querySelector('#workStart').click();document.querySelector('#stepForward').click();document.querySelector('#workEnd').click();
    HTMLCanvasElement.prototype.captureStream=()=>({addTrack:vi.fn(),getTracks:()=>[{stop:vi.fn()}]});class Recorder{static isTypeSupported=()=>true;constructor(){this.mimeType='video/webm'}start(){}stop(){this.ondataavailable?.({data:new Blob(['webm'])});this.onstop?.()}}window.MediaRecorder=Recorder;vi.spyOn(globalThis,'requestAnimationFrame').mockImplementation(cb=>{cb(0);return 1});vi.spyOn(performance,'now').mockImplementation((()=>{let clock=0;return ()=>clock+=20000})());const download=vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});
    markVisualMediaReady();document.querySelector('#exportBtn').click();await vi.waitFor(()=>expect(download).toHaveBeenCalled(),{timeout:2500});expect(ctx.drawImage.mock.calls.slice(-2).map(call=>call[0].dataset.layerId)).toEqual(initial);
  });
  it('clears the previous keyframe selection when dragging another layer',()=>{
    const marker=document.querySelector('[data-clip="title"] .keyframe-marker');marker.dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,cancelable:true}));document.dispatchEvent(new MouseEvent('pointerup',{bubbles:true}));
    const scroller=document.querySelector('#trackScroller');vi.spyOn(scroller,'getBoundingClientRect').mockReturnValue({left:0,width:900});const clip=document.querySelector('[data-clip="music"]');clip.setPointerCapture=vi.fn();clip.querySelector('[data-trim="right"]').dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,clientX:0}));clip.dispatchEvent(new MouseEvent('pointermove',{bubbles:true,clientX:-50}));clip.dispatchEvent(new MouseEvent('pointerup',{bubbles:true}));
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Delete',bubbles:true}));expect(document.querySelector('[data-clip="music"]')).toBeNull();expect(document.querySelectorAll('[data-clip="title"] [data-keyframe-key="opacity"]')).toHaveLength(2);
  });
  it('cancels an active export without downloading and restores the editor',async()=>{
    const ctx={canvas:null,fillRect:vi.fn(),beginPath:vi.fn(),moveTo:vi.fn(),lineTo:vi.fn(),closePath:vi.fn(),fill:vi.fn(),stroke:vi.fn(),setLineDash:vi.fn(),fillText:vi.fn(),save:vi.fn(),restore:vi.fn(),translate:vi.fn(),rotate:vi.fn(),scale:vi.fn()};HTMLCanvasElement.prototype.getContext=function(){ctx.canvas=this;return ctx};
    const track={stop:vi.fn()},stream={addTrack:vi.fn(),getTracks:()=>[track]},recorders=[];HTMLCanvasElement.prototype.captureStream=()=>stream;
    class Recorder{static isTypeSupported=()=>true;constructor(){this.mimeType='video/webm';this.state='inactive';recorders.push(this)}start(){this.state='recording'}stop(){this.state='inactive';this.ondataavailable?.({data:new Blob(['partial'])});this.onstop?.()}}window.MediaRecorder=Recorder;
    vi.spyOn(globalThis,'requestAnimationFrame').mockImplementation(()=>123);const clearTimer=vi.spyOn(globalThis,'clearTimeout'),download=vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});
    markVisualMediaReady();document.querySelector('#exportBtn').click();expect(document.querySelector('.export-dialog')).toBeTruthy();markVisualMediaReady();document.querySelector('#exportBtn').click();await vi.waitFor(()=>expect(recorders).toHaveLength(1));await vi.waitFor(()=>expect(recorders[0].state).toBe('recording'),{timeout:2500});
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Delete',bubbles:true}));expect(document.querySelectorAll('.track-row')).toHaveLength(4);
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));expect(document.querySelector('.export-dialog')).toBeNull();expect(track.stop).toHaveBeenCalled();expect(clearTimer).toHaveBeenCalled();expect(download).not.toHaveBeenCalled();expect(document.querySelector('#timeCurrent').textContent).toBe('00:00:03:05');expect(document.querySelector('#toast').textContent).toContain('отменён');
  });
  it('reports audio mixing failure instead of silently exporting without sound',async()=>{
    HTMLCanvasElement.prototype.getContext=function(){return {canvas:this}};const track={stop:vi.fn()};HTMLCanvasElement.prototype.captureStream=()=>({addTrack:vi.fn(),getTracks:()=>[track]});
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['video'],'with-sound.mp4',{type:'video/mp4'})]});input.dispatchEvent(new Event('change',{bubbles:true}));
    class BrokenAudioContext{resume(){return Promise.reject(new Error('звук недоступен'))}}vi.stubGlobal('AudioContext',BrokenAudioContext);class Recorder{static isTypeSupported=()=>true}window.MediaRecorder=Recorder;const download=vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});
    markVisualMediaReady();document.querySelector('#exportBtn').click();await vi.waitFor(()=>expect(document.querySelector('#toast').textContent).toContain('звук недоступен'));expect(document.querySelector('.export-dialog')).toBeNull();expect(track.stop).toHaveBeenCalled();expect(download).not.toHaveBeenCalled();
  });
  it('reports recording start failures and stops the capture stream',async()=>{
    HTMLCanvasElement.prototype.getContext=function(){return {canvas:this,fillRect:vi.fn(),beginPath:vi.fn(),moveTo:vi.fn(),lineTo:vi.fn(),closePath:vi.fn(),fill:vi.fn(),stroke:vi.fn(),setLineDash:vi.fn(),fillText:vi.fn(),save:vi.fn(),restore:vi.fn(),translate:vi.fn(),rotate:vi.fn(),scale:vi.fn()}};const track={stop:vi.fn()};HTMLCanvasElement.prototype.captureStream=()=>({getTracks:()=>[track]});class Recorder{static isTypeSupported=()=>true;start(){throw new Error('запись недоступна')}}window.MediaRecorder=Recorder;
    const download=vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});markVisualMediaReady();document.querySelector('#exportBtn').click();await vi.waitFor(()=>expect(document.querySelector('#toast').textContent).toContain('запись недоступна'),{timeout:2500});expect(document.querySelector('.export-dialog')).toBeNull();expect(track.stop).toHaveBeenCalled();expect(download).not.toHaveBeenCalled();
  });
  it('rejects an empty recording rather than offering a broken WebM',async()=>{
    const ctx={canvas:null,fillRect:vi.fn(),beginPath:vi.fn(),moveTo:vi.fn(),lineTo:vi.fn(),closePath:vi.fn(),fill:vi.fn(),stroke:vi.fn(),setLineDash:vi.fn(),fillText:vi.fn(),save:vi.fn(),restore:vi.fn(),translate:vi.fn(),rotate:vi.fn(),scale:vi.fn()};HTMLCanvasElement.prototype.getContext=function(){ctx.canvas=this;return ctx};const track={stop:vi.fn()};HTMLCanvasElement.prototype.captureStream=()=>({getTracks:()=>[track]});
    class Recorder{static isTypeSupported=()=>true;start(){}stop(){this.onstop?.()}}window.MediaRecorder=Recorder;vi.spyOn(globalThis,'requestAnimationFrame').mockImplementation(cb=>{cb(0);return 1});vi.spyOn(performance,'now').mockImplementation((()=>{let clock=0;return ()=>clock+=20000})());const download=vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});
    markVisualMediaReady();document.querySelector('#exportBtn').click();await vi.waitFor(()=>expect(document.querySelector('#toast').textContent).toContain('не содержит данных'),{timeout:2500});expect(track.stop).toHaveBeenCalled();expect(download).not.toHaveBeenCalled();
  });
  it('cancels while audio initialization is pending without starting a later recording',async()=>{
    HTMLCanvasElement.prototype.getContext=function(){return {canvas:this}};const track={stop:vi.fn()};HTMLCanvasElement.prototype.captureStream=()=>({getTracks:()=>[track]});
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['video'],'source.mp4',{type:'video/mp4'})]});input.dispatchEvent(new Event('change',{bubbles:true}));
    let resume;class PendingAudioContext{resume(){return new Promise(resolve=>{resume=resolve})}}vi.stubGlobal('AudioContext',PendingAudioContext);const created=vi.fn();class Recorder{static isTypeSupported=()=>true;constructor(){created()}}window.MediaRecorder=Recorder;
    markVisualMediaReady();document.querySelector('#exportBtn').click();expect(document.querySelector('.export-dialog')).toBeTruthy();await vi.waitFor(()=>expect(resume).toBeTypeOf('function'));document.querySelector('.export-cancel').click();expect(track.stop).toHaveBeenCalled();resume();await Promise.resolve();await Promise.resolve();expect(created).not.toHaveBeenCalled();expect(document.querySelector('.export-dialog')).toBeNull();expect(document.querySelector('#toast').textContent).toContain('отменён');
  });
  it('stops and reports a rendering failure instead of silently dropping layers',async()=>{
    const ctx={canvas:null,fillRect:vi.fn(()=>{throw new Error('ошибка холста')})};HTMLCanvasElement.prototype.getContext=function(){ctx.canvas=this;return ctx};const track={stop:vi.fn()};HTMLCanvasElement.prototype.captureStream=()=>({getTracks:()=>[track]});
    class Recorder{static isTypeSupported=()=>true;start(){this.state='recording'}stop(){this.state='inactive';this.onstop?.()}}window.MediaRecorder=Recorder;vi.spyOn(globalThis,'requestAnimationFrame').mockImplementation(cb=>{cb(0);return 1});vi.spyOn(performance,'now').mockReturnValue(0);const download=vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});
    markVisualMediaReady();document.querySelector('#exportBtn').click();await vi.waitFor(()=>expect(document.querySelector('#toast').textContent).toContain('ошибка холста'));expect(track.stop).toHaveBeenCalled();expect(download).not.toHaveBeenCalled();expect(document.querySelector('.export-dialog')).toBeNull();
  });
  it('reports playback failures while exporting instead of silently recording missing media',async()=>{
    HTMLCanvasElement.prototype.getContext=function(){return {canvas:this,fillRect:vi.fn(),fillText:vi.fn(),drawImage:vi.fn(),save:vi.fn(),restore:vi.fn(),translate:vi.fn(),rotate:vi.fn(),scale:vi.fn()}};const track={stop:vi.fn()};HTMLCanvasElement.prototype.captureStream=()=>({addTrack:vi.fn(),getTracks:()=>[track]});
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['video'],'broken.mp4',{type:'video/mp4'})]});input.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('#workStart').click();
    HTMLMediaElement.prototype.play=vi.fn(()=>Promise.reject(new Error('blocked')));class AudioCtx{constructor(){this.destination={}}resume(){return Promise.resolve()}createMediaStreamDestination(){return{stream:{getAudioTracks:()=>[]}}}createMediaElementSource(){return{connect:vi.fn(),disconnect:vi.fn()}}}vi.stubGlobal('AudioContext',AudioCtx);
    class Recorder{static isTypeSupported=()=>true;start(){this.state='recording'}stop(){this.state='inactive';this.onstop?.()}}window.MediaRecorder=Recorder;vi.spyOn(globalThis,'requestAnimationFrame').mockImplementation(()=>5);const download=vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});
    markVisualMediaReady();document.querySelector('#exportBtn').click();await vi.waitFor(()=>expect(document.querySelector('#toast').textContent).toContain('не удалось воспроизвести'));expect(track.stop).toHaveBeenCalled();expect(download).not.toHaveBeenCalled();expect(document.querySelector('.export-dialog')).toBeNull();
  });
  it('waits for source data and the initial seek before starting the recorder',async()=>{
    const ctx={canvas:null,fillRect:vi.fn(),fillText:vi.fn(),drawImage:vi.fn(),save:vi.fn(),restore:vi.fn(),translate:vi.fn(),rotate:vi.fn(),scale:vi.fn()};HTMLCanvasElement.prototype.getContext=function(){ctx.canvas=this;return ctx};const track={stop:vi.fn()};HTMLCanvasElement.prototype.captureStream=()=>({addTrack:vi.fn(),getTracks:()=>[track]});
    const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['video'],'slow.mp4',{type:'video/mp4'})]});input.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('#workStart').click();const video=document.querySelector('#sourceVideo');let ready=1,seeking=true;Object.defineProperty(video,'readyState',{configurable:true,get:()=>ready});Object.defineProperty(video,'seeking',{configurable:true,get:()=>seeking});
    class AudioCtx{constructor(){this.destination={}}resume(){return Promise.resolve()}createMediaStreamDestination(){return{stream:{getAudioTracks:()=>[]}}}createMediaElementSource(){return{connect:vi.fn(),disconnect:vi.fn()}}}vi.stubGlobal('AudioContext',AudioCtx);
    const created=vi.fn();class Recorder{static isTypeSupported=()=>true;constructor(){created();this.state='inactive'}start(){this.state='recording'}stop(){this.state='inactive';this.onstop?.()}}window.MediaRecorder=Recorder;
    document.querySelector('#exportBtn').click();await Promise.resolve();expect(created).not.toHaveBeenCalled();ready=2;video.dispatchEvent(new Event('loadeddata'));await Promise.resolve();await Promise.resolve();expect(created).not.toHaveBeenCalled();seeking=false;video.dispatchEvent(new Event('seeked'));await vi.waitFor(()=>expect(created).toHaveBeenCalled(),{timeout:2500});document.querySelector('.export-cancel').click();expect(track.stop).toHaveBeenCalled();
  });
  it('rejects a broken image before recording and cleans up the stream',async()=>{
    HTMLCanvasElement.prototype.getContext=function(){return {canvas:this}};const track={stop:vi.fn()};HTMLCanvasElement.prototype.captureStream=()=>({getTracks:()=>[track]});const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['broken'],'bad.png',{type:'image/png'})]});input.dispatchEvent(new Event('change',{bubbles:true}));const image=document.querySelector('#sourceImage');Object.defineProperty(image,'complete',{configurable:true,value:true});Object.defineProperty(image,'naturalWidth',{configurable:true,value:0});const created=vi.fn();class Recorder{static isTypeSupported=()=>true;constructor(){created()}}window.MediaRecorder=Recorder;
    document.querySelector('#exportBtn').click();await vi.waitFor(()=>expect(document.querySelector('#toast').textContent).toContain('не удалось загрузить'));expect(created).not.toHaveBeenCalled();expect(track.stop).toHaveBeenCalled();expect(document.querySelector('.export-dialog')).toBeNull();
  });
  it('cancels cleanly while waiting for unloaded source media',async()=>{
    HTMLCanvasElement.prototype.getContext=function(){return {canvas:this}};const track={stop:vi.fn()};HTMLCanvasElement.prototype.captureStream=()=>({getTracks:()=>[track]});const input=document.querySelector('#fileInput');Object.defineProperty(input,'files',{configurable:true,value:[new File(['video'],'slow.mp4',{type:'video/mp4'})]});input.dispatchEvent(new Event('change',{bubbles:true}));const video=document.querySelector('#sourceVideo');Object.defineProperty(video,'readyState',{configurable:true,value:0});const created=vi.fn();class Recorder{static isTypeSupported=()=>true;constructor(){created()}}window.MediaRecorder=Recorder;
    document.querySelector('#exportBtn').click();expect(document.querySelector('.export-dialog')).toBeTruthy();document.querySelector('.export-cancel').click();video.dispatchEvent(new Event('loadeddata'));await Promise.resolve();expect(created).not.toHaveBeenCalled();expect(track.stop).toHaveBeenCalled();expect(document.querySelector('#toast').textContent).toContain('отменён');
  });
  it('reports unsupported WebM export instead of failing silently',()=>{
    markVisualMediaReady();document.querySelector('#exportBtn').click();expect(document.querySelector('#toast').textContent).toContain('не поддерживается');
  });
});
