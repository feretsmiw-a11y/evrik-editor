// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';

class MockAudio {
  constructor(src='') { this.src=src; this.volume=.5; this.currentTime=0; this.paused=true; this.preload=''; }
  play() { this.paused=false; return Promise.resolve(); }
  pause() { this.paused=true; }
}

describe('Evrik Studio editor interactions',()=>{
  beforeEach(async()=>{
    vi.resetModules();document.body.innerHTML='<div id="app"></div>';globalThis.Audio=MockAudio;
    HTMLMediaElement.prototype.play=vi.fn(()=>Promise.resolve());HTMLMediaElement.prototype.pause=vi.fn();
    delete window.MediaRecorder;delete HTMLCanvasElement.prototype.captureStream;
    globalThis.URL.createObjectURL=vi.fn(()=>`blob:mock-${Math.random()}`);globalThis.URL.revokeObjectURL=vi.fn();
    await import('./main.js');
  });
  it('mounts the editor and adds/undoes/redoes a text layer',()=>{
    expect(document.querySelectorAll('.track-row')).toHaveLength(4);expect(document.querySelector('#sceneTitle').textContent).toContain('NIGHT DRIVE');
    document.querySelector('#addLayer').click();expect(document.querySelectorAll('.track-row')).toHaveLength(5);expect(document.querySelector('#titleInput').value).toContain('НОВЫЙ ТЕКСТ');
    document.querySelector('#undoBtn').click();expect(document.querySelectorAll('.track-row')).toHaveLength(4);
    document.querySelector('#redoBtn').click();expect(document.querySelectorAll('.track-row')).toHaveLength(5);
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
    document.querySelector('.timeline-marker').dispatchEvent(new MouseEvent('dblclick',{bubbles:true}));expect(document.querySelectorAll('.timeline-marker')).toHaveLength(0);
    document.querySelector('#blendSelect').click();expect(document.querySelector('#blendSelect').textContent).toContain('Экран');expect(document.querySelector('#sceneTitle').style.mixBlendMode).toBe('screen');
    document.querySelector('#zoomBtn').click();document.querySelector('#fitBtn').click();expect(document.querySelector('#canvasWrap').style.transform).toBe('scale(1)');
  });
  it('completes the canvas-to-WebM export path with browser API mocks',()=>{
    const ctx={canvas:null,createLinearGradient:()=>({addColorStop:vi.fn()}),fillRect:vi.fn(),beginPath:vi.fn(),moveTo:vi.fn(),lineTo:vi.fn(),closePath:vi.fn(),fill:vi.fn(),stroke:vi.fn(),setLineDash:vi.fn(),fillText:vi.fn(),save:vi.fn(),restore:vi.fn(),translate:vi.fn(),rotate:vi.fn(),scale:vi.fn()};
    HTMLCanvasElement.prototype.getContext=function(){ctx.canvas=this;return ctx};
    HTMLCanvasElement.prototype.captureStream=()=>({addTrack:vi.fn(),getTracks:()=>[{stop:vi.fn()}]});
    class FakeRecorder{static isTypeSupported=()=>true;constructor(stream,options){this.stream=stream;this.mimeType=options?.mimeType||'video/webm'}start(){this.state='recording'}stop(){this.ondataavailable?.({data:new Blob(['webm'])});this.state='inactive';this.onstop?.()}}
    window.MediaRecorder=FakeRecorder;globalThis.requestAnimationFrame=callback=>{callback(0);return 1};
    const now=vi.spyOn(performance,'now').mockReturnValueOnce(0).mockReturnValue(20000);
    const download=vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});
    document.querySelector('#exportBtn').click();
    expect(download).toHaveBeenCalled();expect(document.querySelector('#toast').textContent).toContain('WebM');now.mockRestore();
  });
  it('reports unsupported WebM export instead of failing silently',()=>{
    document.querySelector('#exportBtn').click();expect(document.querySelector('#toast').textContent).toContain('не поддерживается');
  });
});
