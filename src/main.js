import './style.css';
import './ae-classic.css';

const icon = (name, size=16) => {
  const paths={
    grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    play:'<path d="m8 5 11 7-11 7z" fill="currentColor" stroke="none"/>', pause:'<path d="M8 5h3v14H8zM15 5h3v14h-3z" fill="currentColor" stroke="none"/>',
    plus:'<path d="M12 5v14M5 12h14"/>', upload:'<path d="M12 16V4m0 0L7 9m5-5 5 5"/><path d="M5 14v5h14v-5"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1a1.7 1.7 0 1 1-2.4 2.4l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.3a1.7 1.7 0 1 1-3.4 0v-.2a1.7 1.7 0 0 0-2.9-1.2l-.1.1a1.7 1.7 0 1 1-2.4-2.4l.1-.1a1.7 1.7 0 0 0-1.2-2.9h-.3a1.7 1.7 0 1 1 0-3.4h.2a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a1.7 1.7 0 1 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2v-.3a1.7 1.7 0 1 1 3.4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a1.7 1.7 0 1 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.3a1.7 1.7 0 1 1 0 3.4h-.2a1.7 1.7 0 0 0-1.2 2.9z"/>',
    undo:'<path d="M3 7v6h6M4 13a8 8 0 1 0 2.3-5.7L3 10"/>', redo:'<path d="M21 7v6h-6m5 0a8 8 0 1 1-2.3-5.7L21 10"/>',
    expand:'<path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m13-5v3a2 2 0 0 1-2 2h-3"/>',
    volume:'<path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7m3-10a9 9 0 0 1 0 13"/>', volumeOff:'<path d="M11 5 6 9H3v6h3l5 4zM16 9l5 6m0-6-5 6"/>',
    text:'<path d="M4 7V4h16v3M9 20h6m-3-16v16"/>', image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    video:'<rect x="3" y="5" width="13" height="14" rx="2"/><path d="m16 10 5-3v10l-5-3z"/>',
    more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>', eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>', lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/>',
    effect:'<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM19 16l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1 1-2.5z"/>',
    chevron:'<path d="m9 18 6-6-6-6"/>', close:'<path d="m18 6-12 12M6 6l12 12"/>',
    waveform:'<path d="M2 12h2l2-8 4 16 4-16 4 16 2-8h2"/>',
    fit:'<path d="M4 8V4h4m8 0h4v4m0 8v4h-4m-8 0H4v-4"/>',
    key:'<circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 8-8 2 2-2 2 2 2-3 3-2-2-2 2"/>',
    save:'<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',folder:'<path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 9h18"/>'
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.more}</svg>`;
};

let seconds=3.2, playing=false, selected='title', viewerZoom=1, timelineZoom=1, masterVolume=.68, lastAudibleVolume=.68, composition={width:1920,height:1080,fps:25,duration:18}, workArea={start:0,end:18}, projectName='Night drive — тизер', undoStack=[], redoStack=[], restoring=false, expandedLayers=[], soloLayers=[], selectedKeyframe=null, snapEnabled=true, loopEnabled=true, previewQuality=1, markers=[], showKeyframes=true, clips=[
  {id:'title',name:'Титр · NIGHT DRIVE',text:'NIGHT DRIVE',type:'text',color:'purple',start:0,duration:8.2,thumb:'title',keyframes:{opacity:[{time:0,value:0},{time:1.2,value:100}],scale:[{time:0,value:90},{time:1.5,value:100}] }},
  {id:'video',name:'night_drive_04.mp4',type:'video',color:'teal',start:0,duration:18,thumb:'film'},
  {id:'grain',name:'Плёночное зерно',type:'effect',color:'orange',start:0,duration:18,thumb:'dots'},
  {id:'music',name:'Afterglow — slowed',type:'audio',color:'blue',start:0,duration:18,thumb:'wave'},
];
let layerClipboard=null,keyframeClipboard=null,clipboardKind=null;
let assets=[{name:'night_drive_04.mp4',type:'video',color:'teal',size:'00:18',thumb:'film'},{name:'afterglow.wav',type:'audio',color:'blue',size:'03:42',thumb:'wave'},{name:'grain_16mm.mov',type:'video',color:'orange',size:'00:12',thumb:'dots'}];
const app=document.querySelector('#app');
const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function projectSnapshot(){return JSON.stringify({version:1,projectName,seconds,viewerZoom,timelineZoom,masterVolume,composition,workArea,expandedLayers,soloLayers,snapEnabled,loopEnabled,markers,showKeyframes,clips:clips.map(({media,mediaNode,...c})=>c),assets})}
function recordHistory(){if(restoring)return;const snapshot=projectSnapshot();if(undoStack.at(-1)!==snapshot)undoStack.push(snapshot);if(undoStack.length>60)undoStack.shift();redoStack=[];updateHistoryButtons();const status=document.querySelector('#saveStatus');if(status)status.innerHTML='<i></i> Есть несохранённые изменения'}
function updateHistoryButtons(){const u=document.querySelector('#undoBtn'),r=document.querySelector('#redoBtn');if(u)u.classList.toggle('disabled',!undoStack.length);if(r)r.classList.toggle('disabled',!redoStack.length)}
function restoreSnapshot(snapshot){restoring=true;try{const p=JSON.parse(snapshot);selectedKeyframe=null;clips.forEach(c=>c.media?.pause());clips=p.clips||[];assets=p.assets||[];projectName=p.projectName||'Без названия';seconds=Math.max(0,Math.min(p.composition?.duration??composition.duration,p.seconds??0));viewerZoom=p.viewerZoom||1;timelineZoom=p.timelineZoom||1;masterVolume=p.masterVolume??.68;composition={...composition,...p.composition};propDefaults.x=composition.width/2;propDefaults.y=composition.height/2;workArea={start:Math.max(0,Math.min(p.workArea?.start??0,composition.duration)),end:Math.max(0,Math.min(p.workArea?.end??composition.duration,composition.duration))};if(workArea.end-workArea.start<1/composition.fps)workArea={start:0,end:composition.duration};expandedLayers=(p.expandedLayers||[]).filter(id=>clips.some(c=>c.id===id));soloLayers=(p.soloLayers||[]).filter(id=>clips.some(c=>c.id===id));snapEnabled=p.snapEnabled??true;loopEnabled=p.loopEnabled??true;markers=p.markers||[];showKeyframes=p.showKeyframes??true;clips.forEach(c=>{if(c.type==='audio'&&c.url){c.media=new Audio(c.url);c.media.preload='metadata';c.media.volume=.55}});selected=clips.some(c=>c.id===selected)?selected:clips[0]?.id;draw()}finally{restoring=false}}
function undo(){if(!undoStack.length)return;redoStack.push(projectSnapshot());restoreSnapshot(undoStack.pop());updateHistoryButtons();toast('Отменено')}
function redo(){if(!redoStack.length)return;undoStack.push(projectSnapshot());restoreSnapshot(redoStack.pop());updateHistoryButtons();toast('Повторено')}
const propDefaults={x:960,y:540,scale:100,rotation:0,opacity:100,audioLevel:-5};
function timelineSpan(){return composition.duration/(timelineZoom<1?timelineZoom:1)}
function timelineViewportSpan(){return composition.duration/timelineZoom}
function formatTimecode(time){const total=Math.max(0,Math.floor(time*composition.fps+1e-7)),frames=total%composition.fps,whole=Math.floor(total/composition.fps),secs=whole%60,mins=Math.floor(whole/60)%60,hours=Math.floor(whole/3600);return `${String(hours).padStart(2,'0')}:${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}:${String(frames).padStart(2,'0')}`}
function parseTimecode(value){
  const match=/^(\d{1,3}):([0-5]\d):([0-5]\d):(\d{2,3})$/.exec(value.trim());
  if(!match||Number(match[4])>=composition.fps)return null;
  const time=Number(match[1])*3600+Number(match[2])*60+Number(match[3])+Number(match[4])/composition.fps;
  return time<=composition.duration+1e-7?Math.min(time,composition.duration):null;
}
function timeLabel(time){const whole=Math.floor(time);return `${String(Math.floor(whole/60)).padStart(2,'0')}:${String(whole%60).padStart(2,'0')}`}
function transformFor(c){if(!c.transform)c.transform={...propDefaults};if(!c.keyframes)c.keyframes={};return c.transform}
function textStyleFor(c){return c.textStyle||(c.textStyle={font:'Manrope',fontSize:64,bold:true,italic:false,color:'#f8eadd',align:'center',letterSpacing:12})}
function textAt(c,time=seconds){const arr=(c.keyframes?.text||[]).slice().sort((a,b)=>a.time-b.time);let value=c.text??c.name;if(arr.length)for(const frame of arr){if(frame.time>time)break;value=frame.value}return value}
function valueAt(c,key,time=seconds){const base=transformFor(c)[key]??propDefaults[key];const arr=(c.keyframes[key]||[]).slice().sort((a,b)=>a.time-b.time);if(!arr.length)return base;if(time<=arr[0].time)return arr[0].value;if(time>=arr[arr.length-1].time)return arr[arr.length-1].value;for(let i=0;i<arr.length-1;i++){const a=arr[i],b=arr[i+1];if(time>=a.time&&time<=b.time){let t=(time-a.time)/(b.time-a.time);if(a.interpolation==='hold')t=0;else if(a.interpolation==='ease')t=t*t*(3-2*t);return a.value+(b.value-a.value)*t}}return base}
function wouldCreateParentCycle(child,parentId){let current=clips.find(x=>x.id===parentId),seen=new Set();while(current&&!seen.has(current.id)){if(current.id===child.id)return true;seen.add(current.id);current=clips.find(x=>x.id===current.parentId)}return false}
function worldTransform(c,time=seconds){const chain=[],seen=new Set();let current=c;while(current&&!seen.has(current.id)){chain.unshift(current);seen.add(current.id);current=clips.find(x=>x.id===current.parentId)}let x=0,y=0,scale=1,rotation=0,opacity=1;for(const layer of chain){const lx=valueAt(layer,'x',time)-composition.width/2,ly=valueAt(layer,'y',time)-composition.height/2,r=rotation*Math.PI/180,cos=Math.cos(r),sin=Math.sin(r);x+=scale*(lx*cos-ly*sin);y+=scale*(lx*sin+ly*cos);scale*=valueAt(layer,'scale',time)/100;rotation+=valueAt(layer,'rotation',time);opacity*=valueAt(layer,'opacity',time)/100}return{x:composition.width/2+x,y:composition.height/2+y,scale:scale*100,rotation,opacity:opacity*100}}
// Fades are per-layer envelopes, independent of (and multiplied by) animated opacity.
function transitionProgress(layer,time){
  const duration=Math.max(0,Number(layer.duration)||0),fadeIn=Math.max(0,Number(layer.transitions?.fadeIn)||0),fadeOut=Math.max(0,Number(layer.transitions?.fadeOut)||0);
  const elapsed=time-layer.start+Math.max(0,Number(layer.transitions?.inOffset)||0),remaining=layer.start+duration-time+Math.max(0,Number(layer.transitions?.outOffset)||0);
  const value=Math.max(0,Math.min(1,fadeIn?elapsed/fadeIn:1,fadeOut?remaining/fadeOut:1));return layer.transitions?.curve==='ease'?value*value*(3-2*value):value;
}
function resolvedTransitionType(layer){const type=layer.transitions?.type;if(['wipe-left','wipe-right'].includes(type))return type;if(['image','video'].includes(layer.type)&&['wipe-down','wipe-up','iris'].includes(type))return type;return 'dissolve'}
function transitionOpacity(layer,time){return resolvedTransitionType(layer)==='dissolve'?transitionProgress(layer,time):1}
function syncTransitionClip(element,layer,time){const type=resolvedTransitionType(layer),p=transitionProgress(layer,time),hidden=(1-p)*100;element.style.clipPath=type==='wipe-left'?`inset(0 ${hidden}% 0 0)`:type==='wipe-right'?`inset(0 0 0 ${hidden}%)`:type==='wipe-down'?`inset(0 0 ${hidden}% 0)`:type==='wipe-up'?`inset(${hidden}% 0 0 0)`:type==='iris'?`ellipse(${p*Math.SQRT1_2*100}% ${p*Math.SQRT1_2*100}% at 50% 50%)`:''}
function clipCanvasToTransition(ctx,layer,time,w,h){const type=resolvedTransitionType(layer);if(type==='dissolve')return;const p=transitionProgress(layer,time);ctx.beginPath();if(type==='iris')ctx.ellipse(0,0,w*Math.SQRT1_2*p,h*Math.SQRT1_2*p,0,0,Math.PI*2);else if(type==='wipe-down'||type==='wipe-up')ctx.rect(-w/2,type==='wipe-up'?h/2-h*p:-h/2,w,h*p);else ctx.rect(type==='wipe-right'?w/2-w*p:-w/2,-h/2,w*p,h);ctx.clip()}
// The incoming clip must already overlap and sit above the outgoing clip.
// Do not move clips or media offsets: only apply an opacity envelope to the top.
function applyCrossDissolve(){
  const incoming=clips.find(c=>c.id===selected),index=clips.indexOf(incoming);
  if(!incoming||!['text','image','video'].includes(incoming.type)){toast('Выберите верхний визуальный слой');return}
  if(incoming.locked){toast('Слой заблокирован');return}
  if(!isLayerVisible(incoming)){toast('Включите видимость верхнего слоя');return}
  const outgoing=clips.slice(index+1).find(c=>['text','image','video'].includes(c.type)&&isLayerVisible(c)&&c.start<=incoming.start+1e-7&&c.start+c.duration>incoming.start+1/composition.fps-1e-7);
  if(!outgoing){toast('Нужен видимый нижний слой, перекрывающий начало выбранного');return}
  const overlap=Math.min(incoming.duration,outgoing.start+outgoing.duration-incoming.start,composition.duration-incoming.start),duration=Math.min(1,overlap);
  if(!Number.isFinite(duration)||duration<1/composition.fps-1e-7){toast('Перекрытие должно быть не короче одного кадра');return}
  const old=incoming.transitions||{};if(old.type==='dissolve'&&Math.abs((old.fadeIn||0)-duration)<1e-7&&!(old.inOffset||0)){toast('Растворение уже настроено');return}
  recordHistory();incoming.transitions={...old,type:'dissolve',fadeIn:duration,inOffset:0};draw();toast(`Растворение с нижним слоем · ${duration.toFixed(2)} с`);
}
// Explicitly move the selected incoming layer to create overlap at an existing
// cut. The clip's media offset is unchanged and its animation travels with it.
function crossDissolveAtCut(){
  const incoming=clips.find(c=>c.id===selected),index=clips.indexOf(incoming);
  if(!incoming||!['text','image','video'].includes(incoming.type)){toast('Выберите верхний визуальный слой');return}
  if(incoming.locked){toast('Слой заблокирован');return}
  if(!isLayerVisible(incoming)){toast('Включите видимость верхнего слоя');return}
  const tolerance=.5/composition.fps,outgoing=clips.slice(index+1).find(c=>['text','image','video'].includes(c.type)&&isLayerVisible(c)&&Math.abs(c.start+c.duration-incoming.start)<=tolerance);
  if(!outgoing){toast('Нужен видимый нижний слой, заканчивающийся на стыке');return}
  const duration=Math.min(1,incoming.duration,outgoing.duration,incoming.start),start=outgoing.start+outgoing.duration-duration;
  if(!Number.isFinite(duration)||duration<1/composition.fps-1e-7||start<0||start+incoming.duration>composition.duration+1e-7){toast('Недостаточно места для перехода');return}
  recordHistory();const delta=start-incoming.start;incoming.start=start;for(const frames of Object.values(incoming.keyframes||{}))for(const frame of frames)frame.time+=delta;
  incoming.transitions={...incoming.transitions,type:'dissolve',fadeIn:duration,inOffset:0};selectedKeyframe=null;draw();toast(`Стык: растворение ${duration.toFixed(2)} с`);
}
function isLayerVisible(c){if(soloLayers.length&&!soloLayers.includes(c.id))return false;const seen=new Set();let current=c;while(current&&!seen.has(current.id)){if(current.visible===false)return false;seen.add(current.id);current=clips.find(x=>x.id===current.parentId)}return true}
function syncLayerMasks(element,layer){if(!element)return;const masks=(layer.masks||[]).filter(mask=>mask.enabled!==false);if(!masks.length){element.style.maskImage='';element.style.maskSize='';element.style.maskPosition='';element.style.maskRepeat='';element.style.maskComposite='';element.style.webkitMaskComposite='';return}element.style.maskImage=masks.map(mask=>{const alpha=Math.max(0,Math.min(1,(mask.opacity??100)/100));return mask.shape==='ellipse'?`radial-gradient(ellipse at center, rgba(0,0,0,${alpha}) 0 62%, transparent 64%)`:`linear-gradient(rgba(0,0,0,${alpha}),rgba(0,0,0,${alpha}))`}).join(',');element.style.maskSize=masks.map(mask=>`${mask.width||80}% ${mask.height||80}%`).join(',');element.style.maskPosition=masks.map(mask=>{const width=mask.width||80,height=mask.height||80,x=mask.x??10,y=mask.y??10;return `${Math.max(0,Math.min(100,x/Math.max(1,100-width)*100))}% ${Math.max(0,Math.min(100,y/Math.max(1,100-height)*100))}%`}).join(',');element.style.maskRepeat=masks.map(()=> 'no-repeat').join(',');element.style.maskComposite=masks.map((_,i)=>i?'intersect':'add').join(',');element.style.webkitMaskComposite=masks.map((_,i)=>i?'source-in':'source-over').join(',')}
function clipCanvasToMasks(ctx,layer,w,h){for(const mask of (layer.masks||[]).filter(item=>item.enabled!==false)){ctx.beginPath();const x=(mask.x??10)*w/100-w/2,y=(mask.y??10)*h/100-h/2,mw=(mask.width??80)*w/100,mh=(mask.height??80)*h/100;if(mask.shape==='ellipse')ctx.ellipse(x+mw/2,y+mh/2,mw/2,mh/2,0,0,Math.PI*2);else ctx.rect(x,y,mw,mh);ctx.clip();ctx.globalAlpha*=Math.max(0,Math.min(1,(mask.opacity??100)/100))}}
// Each layer owns a persistent media element, so simultaneous sources and splits
// retain independent playback positions even when the editor panels redraw.
const visualElements=new Map();
function visualElementFor(layer){
  let el=visualElements.get(layer.id);
  if(!el || el.dataset.sourceType!==layer.type){
    if(el?.tagName==='VIDEO')el.pause();
    el=document.createElement(layer.type==='video'?'video':'img');
    el.className=layer.type==='video'?'source-video':'source-image';
    el.dataset.layerId=layer.id;el.dataset.sourceType=layer.type;
    if(layer.type==='video'){
      el.muted=false;el.playsInline=true;el.preload='auto';
      el.addEventListener('loadedmetadata',()=>{const current=clips.find(c=>c.id===el.dataset.layerId);if(current&&seconds>=current.start&&seconds<current.start+current.duration){const target=Math.max(0,(current.sourceOffset||0)+seconds-current.start);try{el.currentTime=target}catch{}}});
    }
    visualElements.set(layer.id,el);
  }
  if(el.getAttribute('src')!==layer.url)el.src=layer.url;
  return el;
}
// Probe source metadata independently of the playback elements. Callbacks are
// tied to a source ID and URL so a late result cannot update a relinked source.
const metadataProbes=new Map();
let clipDragActive=false;
const deferredMetadata=[];
function applySourceMetadata(sourceId,url,duration){
  const source=assets.find(a=>a.sourceId===sourceId&&a.url===url);if(!source)return;
  source.sourceDuration=duration;source.size=timeLabel(duration);
  for(const clip of clips.filter(c=>c.sourceId===sourceId&&c.url===url)){
    clip.sourceDuration=duration;
    const offset=Math.max(0,Math.min(clip.sourceOffset||0,Math.max(0,duration-1/composition.fps)));
    clip.sourceOffset=offset;
    const available=Math.min(duration-offset,Math.max(0,composition.duration-clip.start));
    if(available>0)clip.duration=clip.autoDuration?available:Math.min(clip.duration,available);
    clip.autoDuration=false;
  }
  draw();
}
function ensureSourceMetadata(){
  for(const [id,entry] of metadataProbes){
    if(!assets.some(a=>a.sourceId===id&&a.url===entry.url&&!a.missing&&!Number.isFinite(a.sourceDuration))){
      metadataProbes.delete(id);entry.element.removeAttribute('src');
    }
  }
  for(const asset of assets){
    if(!asset.sourceId||!asset.url||asset.missing||!['video','audio'].includes(asset.type)||Number.isFinite(asset.sourceDuration))continue;
    const prior=metadataProbes.get(asset.sourceId);if(prior?.url===asset.url)continue;
    if(prior){prior.element.removeAttribute('src');metadataProbes.delete(asset.sourceId)}
    const element=document.createElement(asset.type);element.preload='metadata';element.dataset.sourceProbe=asset.sourceId;
    const entry={element,url:asset.url};metadataProbes.set(asset.sourceId,entry);
    const finish=()=>{if(metadataProbes.get(asset.sourceId)!==entry)return;metadataProbes.delete(asset.sourceId);element.removeAttribute('src')};
    element.addEventListener('loadedmetadata',()=>{
      if(metadataProbes.get(asset.sourceId)!==entry)return;
      const duration=element.duration;if(!Number.isFinite(duration)||duration<=0){finish();return}
      finish();
      if(clipDragActive||exportSession)deferredMetadata.push({sourceId:asset.sourceId,url:entry.url,duration});
      else applySourceMetadata(asset.sourceId,entry.url,duration);
    },{once:true});
    element.addEventListener('error',finish,{once:true});element.src=asset.url;
  }
}

function startMediaPlayback(element){
  const session=exportSession;
  const fail=()=>{if(session&&exportSession===session)session.fail('не удалось воспроизвести медиа во время экспорта')};
  try{const result=element.play();if(result&&typeof result.catch==='function')result.catch(fail)}catch{fail()}
}
function applyPreview(){
  const frame=document.querySelector('.preview-scene');if(!frame)return;
  const sceneTitle=document.querySelector('#sceneTitle');
  const visuals=clips.filter(c=>c.url&&['video','image'].includes(c.type));
  const liveIds=new Set(visuals.map(c=>c.id));
  for(const [id,el] of visualElements)if(!liveIds.has(id)){if(el.tagName==='VIDEO')el.pause();el.remove();visualElements.delete(id)}
  const active=c=>isLayerVisible(c)&&seconds>=c.start&&seconds<c.start+c.duration;
  const activeMedia=visuals.some(active);
  const demo=clips.some(c=>c.id==='video'&&!c.url&&active(c));
  frame.classList.toggle('has-media',activeMedia||!demo);
  frame.classList.toggle('demo-scene',demo&&!activeMedia);
  frame.querySelectorAll('.dynamic-title').forEach(el=>el.remove());
  const texts=clips.filter(c=>c.type==='text');
  const primaryText=texts.find(c=>c.id==='title')||texts[0];
  if(!primaryText)sceneTitle.style.display='none';
  let firstVideo=true,firstImage=true;
  // The fallback nodes are retained for empty projects and legacy selectors.
  frame.querySelectorAll('#sourceVideo,#sourceImage').forEach(el=>{if(!el.dataset.layerId){if(el.tagName==='VIDEO')el.pause();el.style.display='none'}});
  for(const [index,layer] of clips.entries()){
    if(layer.type==='text'){
      const el=layer===primaryText?sceneTitle:document.createElement('div');
      if(layer!==primaryText){el.className='scene-title dynamic-title';frame.append(el)}
      el.dataset.layerId=layer.id;el.textContent=textAt(layer);el.style.display=active(layer)?'block':'none';
      const tr=worldTransform(layer),style=textStyleFor(layer);
      el.style.opacity=String(tr.opacity/100*transitionOpacity(layer,seconds));el.style.filter=exportLayerFilter(layer);
      el.style.transform=`translate(${(tr.x-composition.width/2)*(frame.clientWidth||750)/composition.width}px, calc(${(tr.y-composition.height/2)*(frame.clientHeight||422)/composition.height}px - 50%)) rotate(${tr.rotation}deg) scale(${tr.scale/100})`;
      syncLayerMasks(el,layer);syncTransitionClip(el,layer,seconds);el.style.mixBlendMode=({Обычный:'normal',Экран:'screen',Умножение:'multiply',Перекрытие:'overlay'})[layer.blendMode||'Обычный'];
      el.style.fontFamily=`${style.font}, sans-serif`;el.style.fontSize=`${Math.max(1,(frame.clientWidth||750)*style.fontSize/composition.width)}px`;el.style.fontWeight=style.bold?'800':'500';el.style.fontStyle=style.italic?'italic':'normal';el.style.color=style.color;el.style.textAlign=style.align;el.style.letterSpacing=`${style.letterSpacing*(frame.clientWidth||750)/composition.width}px`;
      el.style.zIndex=String(clips.length-index+10);
    }else if(layer.url&&['video','image'].includes(layer.type)){
      const el=visualElementFor(layer);if(el.parentElement!==frame)frame.append(el);
      if(layer.type==='video'&&firstVideo){frame.querySelector('#sourceVideo:not([data-layer-id])')?.remove();el.id='sourceVideo';firstVideo=false}else if(layer.type==='image'&&firstImage){frame.querySelector('#sourceImage:not([data-layer-id])')?.remove();el.id='sourceImage';firstImage=false}else el.removeAttribute('id');
      const visible=active(layer),tr=worldTransform(layer);
      el.style.display=visible?'block':'none';el.style.zIndex=String(clips.length-index+10);el.style.opacity=String(tr.opacity/100*transitionOpacity(layer,seconds));el.style.filter=exportLayerFilter(layer);
      el.style.mixBlendMode=({Обычный:'normal',Экран:'screen',Умножение:'multiply',Перекрытие:'overlay'})[layer.blendMode||'Обычный'];
      el.style.transform=`translate(${(tr.x-composition.width/2)*(frame.clientWidth||750)/composition.width}px, ${(tr.y-composition.height/2)*(frame.clientHeight||422)/composition.height}px) scale(${tr.scale/100}) rotate(${tr.rotation}deg)`;syncLayerMasks(el,layer);syncTransitionClip(el,layer,seconds);
      if(layer.type==='video'){
        const target=Math.max(0,(layer.sourceOffset||0)+seconds-layer.start);
        if(visible&&Math.abs(el.currentTime-target)>(playing && !el.paused ? .35 : .5/composition.fps))try{el.currentTime=target}catch{}
        el.volume=Math.max(0,Math.min(1,masterVolume*Math.pow(10,valueAt(layer,'audioLevel')/20)));
        if(playing&&visible){if(el.paused)startMediaPlayback(el)}else if(!el.paused)el.pause();
      }
    }
  }
  const grainLayer=clips.find(c=>c.type==='effect'&&active(c));
  const grainFx=grainLayer?.effects?.find(fx=>fx.name==='Плёночное зерно');frame.querySelector('.scene-grain').style.opacity=String(grainFx?(grainFx.enabled===false?0:Math.max(0,Math.min(100,Number(grainFx.amount)||0))/100):(grainLayer?.name.includes('зерно')?.12:0));
  clips.filter(c=>c.media).forEach(c=>{c.media.volume=Math.max(0,Math.min(1,masterVolume*Math.pow(10,valueAt(c,'audioLevel')/20)));if(playing&&active(c)){const target=Math.max(0,(c.sourceOffset||0)+seconds-c.start);if(Math.abs(c.media.currentTime-target)>(c.media.paused ? .5/composition.fps : .4))c.media.currentTime=target;if(c.media.paused)startMediaPlayback(c.media)}else if(!c.media.paused)c.media.pause()});
}

// Only commands backed by editor actions appear in the classic menu.
const classicMenus=[
  {label:'Файл',items:[{label:'Открыть проект',command:'openProject',shortcut:'Ctrl+O'},{label:'Сохранить проект',command:'saveProject',shortcut:'Ctrl+S'},{label:'Импортировать медиа',command:'uploadBtn'},{label:'Экспорт WebM',command:'exportBtn'}]},
  {label:'Правка',items:[{label:'Отменить',command:'undoBtn',shortcut:'Ctrl+Z'},{label:'Повторить',command:'redoBtn',shortcut:'Ctrl+Shift+Z'},{label:'Копировать слой',command:'copyLayer',shortcut:'Ctrl+C'},{label:'Вставить слой',command:'pasteLayer',shortcut:'Ctrl+V'},{label:'Дублировать слой',command:'duplicate',shortcut:'Ctrl+D'},{label:'Удалить слой',command:'delete',shortcut:'Del'}]},
  {label:'Композиция',items:[{label:'Настройки композиции',command:'composition'},{label:'Перейти ко времени',command:'goToTime',shortcut:'Ctrl+G'},{label:'Начало рабочей области',command:'workStart',shortcut:'B'},{label:'Конец рабочей области',command:'workEnd',shortcut:'N'},{label:'Сбросить рабочую область',command:'workReset'},{label:'Рабочая область по выбранному слою',command:'workFromLayer'},{label:'Добавить маркер',command:'addMarker',shortcut:'M'},{label:'Предыдущий маркер',command:'previousMarker',shortcut:'Alt+PageUp'},{label:'Следующий маркер',command:'nextMarker',shortcut:'Alt+PageDown'}]},
  {label:'Слой',items:[{label:'Добавить текст',command:'addLayer'},{label:'Переименовать слой',command:'renameLayer',shortcut:'Enter'},{label:'Перейти к началу слоя',command:'layerIn',shortcut:'I'},{label:'Перейти к концу слоя',command:'layerOut',shortcut:'O'},{label:'Разделить слой',command:'split',shortcut:'S'},{label:'Обрезать начало',command:'trimIn',shortcut:'Alt+['},{label:'Обрезать конец',command:'trimOut',shortcut:'Alt+]'}]},
  {label:'Переходы',items:[{label:'Настроить переходы слоя',command:'openTransitions'},{label:'Растворение с нижним слоем',command:'crossDissolve'},{label:'Создать растворение на стыке',command:'crossDissolveAtCut'}]},
  {label:'Эффект',items:[{label:'Добавить эффект',command:'effect'}]},
  {label:'Анимация',items:[{label:'Копировать ключевой кадр',command:'copyKeyframe',shortcut:'Ctrl+C'},{label:'Вставить ключевой кадр',command:'pasteKeyframe',shortcut:'Ctrl+V'},{label:'Easy Ease',command:'easyEase',shortcut:'F9'},{label:'Предыдущий ключевой кадр',command:'previousKey',shortcut:'J'},{label:'Следующий ключевой кадр',command:'nextKey',shortcut:'K'}]},
  {label:'Вид',items:[{label:'Увеличить композицию',command:'zoomBtn'},{label:'Вписать в окно',command:'fitBtn'},{label:'Полноэкранный режим',command:'fullscreenBtn'}]},
];
function closeClassicMenus(){document.querySelectorAll('.ae-menu-popup').forEach(popup=>{popup.hidden=true;popup.previousElementSibling.setAttribute('aria-expanded','false')})}
function invokeClassicCommand(command){
  const actions={crossDissolveAtCut:crossDissolveAtCut,crossDissolve:applyCrossDissolve,openTransitions:()=>{const section=document.querySelector('.transition-section');if(!section){toast('Выберите визуальный слой');return}section.scrollIntoView({block:'nearest'});section.querySelector('#transitionType')?.focus()},copyLayer:copySelectedLayer,pasteLayer:pasteLayer,copyKeyframe:copySelectedKeyframe,pasteKeyframe:pasteKeyframe,renameLayer:renameSelectedLayer,goToTime:openGoToTime,workFromLayer:workAreaFromLayer,previousMarker:()=>navigateMarker(-1),nextMarker:()=>navigateMarker(1),layerIn:()=>jumpToLayerEdge('in'),layerOut:()=>jumpToLayerEdge('out'),duplicate:duplicateSelected,delete:removeSelected,split:splitSelected,composition:openCompositionSettings,previousKey:()=>navigateKeyframe(-1),nextKey:()=>navigateKeyframe(1),effect:()=>{document.querySelectorAll('.right-tabs button')[1].click();document.querySelector('.add-effect')?.click()}};
  if(actions[command])actions[command]();else document.getElementById(command)?.click();
}
// Convert a displacement in composition pixels into the layer's parent space.
function positionDeltaInParent(layer,dx,dy){
  const parent=clips.find(item=>item.id===layer.parentId),tr=parent?worldTransform(parent):{scale:100,rotation:0},scale=tr.scale/100;
  if(Math.abs(scale)<1e-6)return null;
  const angle=tr.rotation*Math.PI/180,cos=Math.cos(angle),sin=Math.sin(angle);
  return {x:(dx*cos+dy*sin)/scale,y:(-dx*sin+dy*cos)/scale};
}
function setPositionAt(layer,key,value,time=seconds){
  transformFor(layer)[key]=value;const frames=layer.keyframes[key]||[];
  if(frames.length){let frame=frames.find(item=>Math.abs(item.time-time)<.5/composition.fps);if(frame)frame.value=value;else frames.push({time,value})}
}
function jumpToLayerEdge(edge){
  const layer=clips.find(item=>item.id===selected);if(!layer)return;
  if(playing)document.querySelector('#playBtn').click();
  seconds=Math.max(0,Math.min(composition.duration,edge==='in'?layer.start:layer.start+layer.duration));
  selectedKeyframe=null;document.querySelectorAll('.keyframe-marker.selected').forEach(marker=>marker.classList.remove('selected'));updatePlayhead();
}
function editableVisualLayer(){
  const layer=clips.find(item=>item.id===selected);if(!layer||!['text','image','video'].includes(layer.type))return null;
  if(layer.locked){toast('Слой заблокирован');return null}
  if(['image','video'].includes(layer.type)&&(!layer.url||layer.missing)){toast('Подключите исходник слоя');return null}
  return layer;
}
function moveLayerByComposition(layer,dx,dy){
  const delta=positionDeltaInParent(layer,dx,dy);if(!delta){toast('Нельзя переместить слой: масштаб родителя равен нулю');return false}
  if(Math.abs(delta.x)<1e-9&&Math.abs(delta.y)<1e-9)return false;
  const x=valueAt(layer,'x'),y=valueAt(layer,'y');recordHistory();
  if(Math.abs(delta.x)>1e-9)setPositionAt(layer,'x',x+delta.x);
  if(Math.abs(delta.y)>1e-9)setPositionAt(layer,'y',y+delta.y);
  selectedKeyframe=null;draw();return true;
}
function nudgeSelectedLayer(dx,dy){
  const layer=editableVisualLayer();if(!layer)return;
  if(playing)document.querySelector('#playBtn').click();
  moveLayerByComposition(layer,dx,dy);
}
// Align the layer's position/anchor, not its visible content bounding box.
function centerSelectedLayer(axis){
  const layer=editableVisualLayer();if(!layer)return;
  if(playing)document.querySelector('#playBtn').click();
  const position=worldTransform(layer);
  const dx=axis==='y'?0:composition.width/2-position.x,dy=axis==='x'?0:composition.height/2-position.y;
  if(moveLayerByComposition(layer,dx,dy))toast('Позиция выровнена по центру композиции');
}
// Preview dragging edits the selected layer's local position.  Screen movement
// is converted through the inverse parent transform so the layer follows the
// pointer even when a parent is rotated or scaled.
function bindPreviewDragging(frame){
  frame.addEventListener('pointerdown',event=>{
    if(event.button!==0||exportSession)return;
    // A text element spans the composition; only its actual text bounds should
    // intercept input, otherwise it prevents selecting media underneath it.
    const candidates=document.elementsFromPoint?document.elementsFromPoint(event.clientX,event.clientY):[event.target];
    const target=candidates.find(el=>{
      if(!el.matches?.('[data-layer-id]')||!frame.contains(el))return false;
      const item=clips.find(c=>c.id===el.dataset.layerId);if(!item||worldTransform(item).opacity<=0)return false;
      if(item.type!=='text'||!document.createRange)return true;
      const range=document.createRange();range.selectNodeContents(el);if(!range.getClientRects)return true;
      return [...range.getClientRects()].some(rect=>event.clientX>=rect.left&&event.clientX<=rect.right&&event.clientY>=rect.top&&event.clientY<=rect.bottom);
    });if(!target)return;
    const layer=clips.find(item=>item.id===target.dataset.layerId);
    if(!layer||!['text','image','video'].includes(layer.type)||!isLayerVisible(layer)||seconds<layer.start||seconds>=layer.start+layer.duration)return;
    event.preventDefault();const selectionChanged=selected!==layer.id;selected=layer.id;selectedKeyframe=null;
    if(playing)document.querySelector('#playBtn').click();
    const rect=frame.getBoundingClientRect();if(!rect.width||!rect.height){if(selectionChanged)draw();return}
    if(!positionDeltaInParent(layer,0,0)){if(selectionChanged)draw();toast('Нельзя переместить слой: масштаб родителя равен нулю');return}
    const initialX=valueAt(layer,'x'),initialY=valueAt(layer,'y'),startX=event.clientX,startY=event.clientY,time=seconds;
    let moved=false,blocked=false;
    const move=ev=>{
      if(ev.pointerId!==event.pointerId||exportSession)return;
      const px=ev.clientX-startX,py=ev.clientY-startY;if(!moved&&Math.hypot(px,py)<3)return;
      if(layer.locked){blocked=true;return}
      if(!moved){recordHistory();moved=true}
      const dx=px*composition.width/rect.width,dy=py*composition.height/rect.height;
      const delta=positionDeltaInParent(layer,dx,dy);if(!delta)return;
      setPositionAt(layer,'x',initialX+delta.x,time);setPositionAt(layer,'y',initialY+delta.y,time);
      if(!selectionChanged)syncInspector();applyPreview();
    };
    const finish=ev=>{if(ev.type!=='blur'&&ev.pointerId!==event.pointerId)return;document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',finish);document.removeEventListener('pointercancel',finish);window.removeEventListener('blur',finish);if(moved||selectionChanged)draw();if(blocked)toast('Слой заблокирован')};
    document.addEventListener('pointermove',move);document.addEventListener('pointerup',finish);document.addEventListener('pointercancel',finish);window.addEventListener('blur',finish);
  });
}
function draw(){
 const oldScroller=document.querySelector('#trackScroller'),oldInspector=document.querySelector('.inspector-scroll');const scrollState={left:oldScroller?.scrollLeft||0,top:oldScroller?.scrollTop||0,inspector:oldInspector?.scrollTop||0};
 app.innerHTML=`<header class="topbar"><div class="brand"><div class="brand-mark"><span></span><span></span><span></span></div><span>evrik<span class="brand-light">studio</span></span><span class="brand-beta">BETA</span></div><div class="project-title"><span class="project-name" id="projectName">${escapeHTML(projectName)}</span><span class="saved" id="saveStatus"><i></i> Проект готов</span><button class="icon-btn tiny" id="renameProject" title="Переименовать">${icon('more',17)}</button></div><div class="top-actions"><button class="icon-btn disabled" id="undoBtn" title="Отменить · Ctrl+Z">${icon('undo')}</button><button class="icon-btn disabled" id="redoBtn" title="Повторить · Ctrl+Shift+Z">${icon('redo')}</button><button class="icon-btn" id="saveProject" title="Сохранить проект">${icon('save')}</button><button class="icon-btn" id="openProject" title="Открыть проект">${icon('folder')}</button><input id="projectFile" type="file" accept=".json,.evrik.json,application/json" hidden><span class="top-divider"></span><button class="share-btn" id="exportBtn"><span class="export-glyph">↗</span> Экспортировать</button><button class="avatar">А</button></div></header>
 <nav class="ae-menubar" aria-label="Главное меню">${classicMenus.map(menu=>`<div class="ae-menu"><button type="button" class="ae-menu-trigger" aria-haspopup="menu" aria-expanded="false">${menu.label}</button><div class="ae-menu-popup" role="menu" hidden>${menu.items.map(item=>`<button type="button" role="menuitem" data-menu-command="${item.command}">${item.label}${item.shortcut?`<small>${item.shortcut}</small>`:''}</button>`).join('')}</div></div>`).join('')}<i></i><b>Стандартная рабочая среда</b></nav>
 <div class="ae-toolstrip"><div class="ae-tools"><button class="tool-active" type="button" data-tool-action="select" title="Выделение на таймлайне" aria-label="Выделение">↖</button><button type="button" data-tool-action="zoom" title="Увеличить окно композиции" aria-label="Масштаб">⌕</button><button type="button" data-tool-action="text" title="Добавить текстовый слой" aria-label="Добавить текст">T</button><button type="button" data-tool-action="mask" title="Добавить прямоугольную маску к выбранному слою" aria-label="Добавить маску">▱</button><button type="button" data-tool-action="import" title="Импортировать медиа" aria-label="Импорт">⇧</button></div><span class="tool-hint">Стрелки — позиция слоя · Shift — 10 px</span><span class="tool-workspace">Evrik Studio · Композиция</span></div>
 <main class="workspace"><aside class="left-panel"><div class="panel-head"><div><div class="eyebrow">ПРОЕКТ</div><h2>Проект</h2></div><button class="add-media" id="uploadBtn">${icon('plus',15)} Импорт</button><input id="fileInput" type="file" accept="video/*,image/*,audio/*" multiple hidden><input id="relinkInput" type="file" accept="video/*,image/*,audio/*" hidden></div><div class="search"><span>⌕</span><input placeholder="Найти файл..." id="assetSearch"></div><div class="asset-tabs"><button class="active">Все <span>${assets.length}</span></button><button>Видео</button><button>Аудио</button></div><div class="asset-list" id="assetList">${assets.map((a,i)=>assetHtml(a,i)).join('')}</div><button class="dropzone" id="dropzone"><span class="drop-icon">${icon('upload',19)}</span><span><b>Перетащите сюда файлы</b><small>или <u>выберите на компьютере</u></small></span></button><div class="storage"><div><span>Хранилище проекта</span><b>1.2 ГБ <em>/ 10 ГБ</em></b></div><div class="storage-track"><i></i></div></div></aside>
 <section class="center"><div class="viewer-toolbar"><div class="view-label"><span class="live-dot"></span> КОМПОЗИЦИЯ <span class="slash">/</span> Main</div><div class="viewer-controls"><button class="selectbox" id="resolution">Полное разрешение <span>⌄</span></button><button class="selectbox" id="zoomBtn">${Math.round(viewerZoom*100)}% <span>⌄</span></button><button class="icon-btn" id="fullscreenBtn" title="На весь экран">${icon('expand')}</button></div></div><div class="preview-area"><div class="canvas-wrap" id="canvasWrap" style="aspect-ratio:${composition.width}/${composition.height};transform:scale(${viewerZoom})"><div class="preview-scene"><video class="source-video" id="sourceVideo" muted playsinline></video><img class="source-image" id="sourceImage"><div class="scene-grain"></div><div class="scene-sky"></div><div class="moon"></div><div class="city"><div class="building b1"></div><div class="building b2"></div><div class="building b3"></div><div class="building b4"></div><div class="building b5"></div><div class="building b6"></div><div class="building b7"></div><div class="building b8"></div><div class="building b9"></div></div><div class="road"><div class="road-glow"></div><div class="road-line"></div></div><div class="scene-title" id="sceneTitle">${clips.find(c=>c.id==='title')?'NIGHT DRIVE':''}<span>AFTER HOURS · VOL. 01</span></div><div class="scene-corner">EVRIK FILMS <i>—</i> 2026</div><div class="safe-frame"></div></div></div><div class="time-readout"><span class="time-current" id="timeCurrent" role="button" tabindex="0" title="Перейти ко времени · Ctrl+G">${formatTimecode(seconds)}</span><span class="time-sep">/</span><span id="timeDuration">${formatTimecode(composition.duration)}</span></div></div><div class="transport"><div class="transport-left"><button class="transport-icon" id="jumpStart" title="В начало рабочей области">|◀</button><button class="transport-icon" id="stepBack" title="На кадр назад">◂</button><button class="play-button" id="playBtn">${icon(playing?'pause':'play',14)}</button><button class="transport-icon" id="stepForward" title="На кадр вперёд">▸</button><button class="transport-icon" id="jumpEnd" title="В конец рабочей области">▶|</button></div><div class="transport-center"><button class="loop-pill ${loopEnabled?'active':''}" id="loopToggle">↻ <span>Повтор</span></button><span class="transport-hint">Пробел — воспроизвести</span></div><div class="transport-right"><button class="icon-btn" id="muteToggle" title="${masterVolume===0?'Включить звук':'Выключить звук'}" aria-label="${masterVolume===0?'Включить звук':'Выключить звук'}" aria-pressed="${masterVolume===0}">${icon(masterVolume===0?'volumeOff':'volume')}</button><input class="volume-track" id="volumeControl" type="range" min="0" max="100" value="68" aria-label="Громкость"><button class="icon-btn" id="fitBtn" title="Вписать в окно">${icon('fit')}</button></div></div></section>
 <aside class="right-panel"><div class="right-tabs"><button class="active">Свойства</button><button>Эффекты <span class="tab-count">3</span></button><button class="icon-btn" title="Настройки">${icon('settings',16)}</button></div><div id="inspector"></div></aside></main>
 <section class="timeline"><div class="timeline-top"><div class="timeline-title"><span>ТАЙМЛАЙН</span><span class="sequence-name">Sequence 01 <i>·</i> ${timeLabel(composition.duration)}</span></div><div class="timeline-tools"><button class="icon-btn" id="addLayer" title="Добавить слой">${icon('plus')}</button><button class="icon-btn" id="layerUp" title="Переместить слой выше · Ctrl+Alt+↑" aria-label="Переместить слой выше">↑</button><button class="icon-btn" id="layerDown" title="Переместить слой ниже · Ctrl+Alt+↓" aria-label="Переместить слой ниже">↓</button><button class="icon-btn" id="trimIn" title="Начало слоя по плейхеду · Alt+[" aria-label="Обрезать начало слоя по плейхеду">[</button><button class="icon-btn" id="trimOut" title="Конец слоя по плейхеду · Alt+]" aria-label="Обрезать конец слоя по плейхеду">]</button><span class="top-divider"></span><button class="icon-btn ${snapEnabled?'active':''}" id="snapToggle" title="Привязка к кадрам и клипам">⌁</button><button class="icon-btn ${showKeyframes?'active':''}" id="keyframeToggle" title="Показать ключевые кадры">${icon('key',16)}</button><span class="top-divider"></span><button class="icon-btn" id="zoomOut">−</button><div class="timeline-zoom"><i id="zoomLevel"></i></div><button class="icon-btn" id="zoomIn">+</button><button class="icon-btn" id="easyEase" title="Плавный переход ключевых кадров · F9">⌁</button><span class="top-divider"></span><button class="icon-btn work-area-btn" id="workStart" title="Начало рабочей области · B">B</button><button class="icon-btn work-area-btn" id="workEnd" title="Конец рабочей области · N">N</button><button class="icon-btn" id="workReset" title="Сбросить рабочую область">↔</button><button class="icon-btn" id="previousMarker" title="Предыдущий маркер · Alt+PageUp" aria-label="Предыдущий маркер">◀</button><button class="icon-btn" id="nextMarker" title="Следующий маркер · Alt+PageDown" aria-label="Следующий маркер">▶</button><button class="icon-btn" id="addMarker" title="Добавить маркер · M">${icon('more')}</button></div></div><div class="timeline-body"><div class="track-labels" id="trackLabels"><div class="ruler-spacer"><span>СЛОИ</span><button id="toggleAllProperties" title="Развернуть или свернуть свойства слоёв" aria-label="Развернуть или свернуть свойства слоёв">⌄</button></div>${clips.map(c=>trackLabel(c)).join('')}</div><div class="track-scroller" id="trackScroller"><div class="ruler" id="ruler"></div><div class="tracks" id="tracks">${clips.map(c=>trackHtml(c)).join('')}<div class="playhead" id="playhead"><div class="playhead-cap"></div><div class="playhead-line"></div></div></div></div></div><div class="timeline-footer"><span><kbd>⌘</kbd> + <kbd>+</kbd> увеличить</span><span class="footer-mid">${composition.fps} fps <i>·</i> ${composition.width} × ${composition.height} <i>·</i> WebM</span><span id="workAreaReadout">${formatTimecode(workArea.start)} — ${formatTimecode(workArea.end)}</span><span>Кадр <b id="frameNum">${Math.floor(seconds*composition.fps)}</b></span></div></section>
 <div class="toast" id="toast"></div>`;
 renderInspector(); bindEvents(); setTimeline();const scroller=document.querySelector('#trackScroller');scroller.scrollLeft=scrollState.left;scroller.scrollTop=scrollState.top;document.querySelector('#trackLabels').scrollTop=scrollState.top;document.querySelector('.inspector-scroll').scrollTop=scrollState.inspector;applyPreview(); updateHistoryButtons(); ensureSourceMetadata();
}
function assetHtml(a,i){return `<div class="asset ${a.missing?'missing-asset':''}" draggable="${!a.missing}" data-asset="${i}"><div class="asset-thumb ${a.color}">${thumb(a.thumb)}</div><div class="asset-info"><b>${escapeHTML(a.name)}</b><span>${a.missing?'Медиа отсутствует':a.type==='audio'?'Аудио':a.type==='image'?'Изображение':'Видео'} <i>·</i> ${escapeHTML(a.size)}</span></div>${a.missing?`<button class="relink-asset" data-relink-asset="${i}" title="Найти исходный файл">Найти</button>`:'<button class="icon-btn asset-more">'+icon('more',15)+'</button>'}</div>`}

function thumb(t){if(t==='wave')return `<div class="wave-thumb">${Array.from({length:16},(_,i)=>`<i style="height:${6+Math.abs(Math.sin(i*1.7))*15}px"></i>`).join('')}</div>`; if(t==='dots')return '<span class="dots-thumb">✳</span>'; if(t==='title')return '<span class="title-thumb">Aa</span>'; return '<span class="film-thumb">▶</span>'}
function trackProperties(c){return Object.keys(c.keyframes||{}).filter(key=>(c.keyframes[key]||[]).length)}
function propertyTitle(key){return({x:'Позиция X',y:'Позиция Y',scale:'Масштаб',rotation:'Поворот',opacity:'Непрозрачность',audioLevel:'Уровень аудио',text:'Текст'})[key]||key}
function trackLabel(c){const props=trackProperties(c),expanded=expandedLayers.includes(c.id);return `<div class="track-label ${selected===c.id?'selected':''}" data-select="${c.id}"><button class="layer-expand ${props.length?'':'empty'}" data-expand-layer="${escapeHTML(c.id)}" title="${expanded?'Свернуть':'Развернуть'} свойства">${props.length?(expanded?'▾':'▸'):''}</button><span class="layer-kind ${c.type}">${icon(c.type==='text'?'text':c.type==='audio'?'waveform':c.type==='effect'?'effect':'video',14)}</span><span class="layer-name">${escapeHTML(c.name)}</span><button class="layer-eye">${icon('eye',13)}</button><button class="layer-solo ${soloLayers.includes(c.id)?'active':''}" data-solo-layer="${escapeHTML(c.id)}" title="Изолировать слой">●</button><button class="layer-lock ${c.locked?'off':''}" aria-pressed="${!!c.locked}" title="${c.locked?'Разблокировать слой':'Заблокировать слой'}">${icon('lock',12)}</button></div>${expanded?props.map(key=>`<div class="property-track-label" data-property-layer="${escapeHTML(c.id)}"><span>↳ ${propertyTitle(key)}</span></div>`).join(''):''}`}
function trackHtml(c){const span=timelineSpan(),props=trackProperties(c),expanded=expandedLayers.includes(c.id);let left=Math.min(c.start,composition.duration)/span*100,width=Math.max(0,Math.min(c.duration,composition.duration-c.start))/span*100;const marks=Object.entries(c.keyframes||{}).flatMap(([key,frames])=>frames.map((frame,index)=>`<button class="keyframe-marker ${selectedKeyframe?.clipId===c.id&&selectedKeyframe.key===key&&selectedKeyframe.index===index?'selected':''}" data-keyframe-layer="${escapeHTML(c.id)}" data-keyframe-key="${escapeHTML(key)}" data-keyframe-index="${index}" data-interpolation="${frame.interpolation||'linear'}" title="${escapeHTML(key)} · ${formatTimecode(frame.time)}" style="left:${Math.max(0,Math.min(100,(frame.time-c.start)/Math.max(.01,c.duration)*100))}%">◆</button>`)).join('');const row=`<div class="track-row" data-row="${c.id}"><div class="clip ${c.color} ${selected===c.id?'chosen':''} ${c.visible===false?'hidden-clip':''}" style="left:${left}%;width:${width}%" data-clip="${c.id}"><span class="trim-handle left" data-trim="left"></span><div class="clip-content" data-move="true">${c.type==='audio'?thumb('wave'):''}<b>${escapeHTML(c.name)}</b></div><div class="clip-ends"></div>${c.transitions&&c.duration>0?`<span class="clip-fade clip-fade-in" style="width:${Math.min(100,Math.max(0,(Number(c.transitions.fadeIn)||0)-(Number(c.transitions.inOffset)||0))/c.duration*100)}%"></span><span class="clip-fade clip-fade-out" style="width:${Math.min(100,Math.max(0,(Number(c.transitions.fadeOut)||0)-(Number(c.transitions.outOffset)||0))/c.duration*100)}%"></span>`:''}${c.type==='video'?'<div class="clip-filmstrip"><span>◈　◈　◈　◈　◈　◈　◈　◈</span></div>':''}${showKeyframes&&!expanded?`<div class="keyframes">${marks}</div>`:''}<span class="trim-handle right" data-trim="right"></span></div></div>`;const lanes=expanded?props.map(key=>`<div class="property-track-row" data-row="${escapeHTML(c.id)}" data-property="${escapeHTML(key)}"><span class="property-track-name">${propertyTitle(key)}</span>${showKeyframes?(c.keyframes[key]||[]).map((frame,index)=>`<button class="keyframe-marker ${selectedKeyframe?.clipId===c.id&&selectedKeyframe.key===key&&selectedKeyframe.index===index?'selected':''}" data-keyframe-layer="${escapeHTML(c.id)}" data-keyframe-key="${escapeHTML(key)}" data-keyframe-index="${index}" data-interpolation="${frame.interpolation||'linear'}" data-property-lane="true" title="${propertyTitle(key)} · ${formatTimecode(frame.time)}" style="left:${Math.max(0,Math.min(100,frame.time/span*100))}%">◆</button>`).join(''):''}</div>`).join(''):'';return row+lanes}
function renderInspector(){const c=clips.find(x=>x.id===selected)||clips[0]; const isText=c.type==='text';const effects=c.effects||[];const masks=c.masks||[];const textStyle=textStyleFor(c);const tv={};for(const k of Object.keys(propDefaults))tv[k]=valueAt(c,k);const marked=(keys)=>keys.split(',').some(k=>(c.keyframes?.[k]||[]).some(f=>Math.abs(f.time-seconds)<.02));document.querySelector('#inspector').innerHTML=`<div class="inspector-scroll"><div class="selected-item"><div class="selected-thumb ${c.color}">${thumb(c.type==='text'?'title':c.type==='audio'?'wave':c.type==='effect'?'dots':'film')}</div><div><b>${escapeHTML(c.name)}</b><small>${c.type==='text'?'Текстовый слой':c.type==='audio'?'Аудиодорожка':c.type==='effect'?'Эффект':'Видеослой'}</small></div><button class="icon-btn" id="selectedMore">${icon('more',15)}</button></div><div class="prop-section"><div class="section-title">ТРАНСФОРМАЦИЯ <button class="reset">Сбросить</button></div><div class="prop-row"><label>Позиция</label><div class="dual-fields"><span><small>X</small><input value="${Math.round(tv.x)}" data-prop="x"></span><span><small>Y</small><input value="${Math.round(tv.y)}" data-prop="y"></span></div><button class="keyframe ${marked('x,y')?'marked':''}" data-key="x,y">${marked('x,y')?'◆':'◇'}</button></div><div class="prop-row"><label>Масштаб</label><div class="single-field"><input value="${Math.round(tv.scale)}" data-prop="scale"><span>%</span></div><button class="link-toggle">⌁</button><button class="keyframe ${marked('scale')?'marked':''}" data-key="scale">${marked('scale')?'◆':'◇'}</button></div><div class="prop-row"><label>Поворот</label><div class="single-field"><input value="${Math.round(tv.rotation)}" data-prop="rotation"><span>°</span></div><button class="keyframe ${marked('rotation')?'marked':''}" data-key="rotation">${marked('rotation')?'◆':'◇'}</button></div><div class="prop-row"><label>Непрозрачность</label><div class="single-field"><input value="${Math.round(tv.opacity)}" data-prop="opacity"><span>%</span></div><button class="keyframe ${marked('opacity')?'marked':''}" data-key="opacity">${marked('opacity')?'◆':'◇'}</button></div></div>${['text','image','video'].includes(c.type)?`<div class="prop-section align-section"><div class="section-title">ЦЕНТР ПОЗИЦИИ В КОМПОЗИЦИИ</div><div class="align-buttons"><button type="button" data-center-position="x" title="Выровнять позицию по горизонтальному центру">По X</button><button type="button" data-center-position="y" title="Выровнять позицию по вертикальному центру">По Y</button><button type="button" data-center-position="both" title="Выровнять позицию по центру композиции">По X и Y</button></div></div>`:''}<div class="prop-section parent-section"><div class="section-title">РОДИТЕЛЬСКАЯ СВЯЗЬ</div><div class="prop-row"><label for="parentSelect">Родитель</label><select id="parentSelect" aria-label="Родительский слой"><option value="">Нет</option>${clips.filter(x=>x.id!==c.id&&!wouldCreateParentCycle(c,x.id)).map(x=>`<option value="${escapeHTML(x.id)}" ${c.parentId===x.id?'selected':''}>${escapeHTML(x.name)}</option>`).join('')}</select></div></div>${c.type==='audio'?`<div class="prop-section audio-props"><div class="section-title">АУДИОУРОВЕНЬ <button class="keyframe ${marked('audioLevel')?'marked':''}" data-key="audioLevel">${marked('audioLevel')?'◆':'◇'}</button></div><div class="audio-level-row"><input id="audioLevel" type="range" min="-60" max="12" step="0.1" value="${valueAt(c,'audioLevel').toFixed(1)}"><output id="audioLevelValue">${valueAt(c,'audioLevel').toFixed(1)} dB</output></div><div class="audio-meter"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div>`:''}${isText?`<div class="prop-section text-props"><div class="section-title">ТЕКСТ <button class="keyframe ${marked('text')?'marked':''}" data-key="text">${marked('text')?'◆':'◇'}</button></div><textarea id="titleInput" rows="2">${escapeHTML(textAt(c))}</textarea><div class="text-style"><button class="font-select" id="fontSelect">${textStyle.font} <span>⌄</span></button><label class="font-size"><input id="textSize" type="number" min="8" max="300" value="${textStyle.fontSize}"><span>px</span></label></div><div class="style-buttons"><button id="boldToggle" class="${textStyle.bold?'active':''}" title="Полужирный">B</button><button id="italicToggle" class="${textStyle.italic?'active':''}" title="Курсив">I</button><button id="alignToggle" title="Выравнивание">${textStyle.align==='center'?'☷':textStyle.align==='left'?'≡':'⇥'}</button><label class="color-swatch"><input id="textColor" type="color" value="${textStyle.color}" aria-label="Цвет текста"></label><span class="style-spacer"></span><button id="trackingDown" title="Уменьшить интервал">−</button><button id="trackingUp" title="Увеличить интервал">+</button></div><div class="prop-row"><label>Межбуквенный</label><div class="single-field"><input id="letterSpacing" type="number" value="${textStyle.letterSpacing}"><span>px</span></div></div></div>`:''}<div class="prop-section"><div class="section-title">СМЕШИВАНИЕ</div><div class="prop-row"><label>Режим</label><button class="blend-select" id="blendSelect">${escapeHTML(c.blendMode||'Обычный')} <span>⌄</span></button></div></div>${c.type!=='audio'?`<div class="prop-section mask-props"><div class="section-title">МАСКИ <div class="mask-add-buttons"><button data-mask-add="rectangle">+ Прямоугольник</button><button data-mask-add="ellipse">+ Эллипс</button></div></div>${masks.length?masks.map((mask,i)=>`<div class="mask-row"><div class="mask-controls"><span class="mask-shape-icon">${mask.shape==='ellipse'?'◯':'▭'}</span><select data-mask-shape="${i}" aria-label="Форма маски"><option value="rectangle" ${mask.shape==='rectangle'?'selected':''}>Прямоугольник ${i+1}</option><option value="ellipse" ${mask.shape==='ellipse'?'selected':''}>Эллипс ${i+1}</option></select><label title="Включить маску"><input type="checkbox" data-mask-enabled="${i}" ${mask.enabled===false?'':'checked'}></label><input type="range" min="0" max="100" value="${mask.opacity??100}" data-mask-opacity="${i}" aria-label="Непрозрачность маски"><output>${mask.opacity??100}%</output><button class="remove-effect" data-mask-remove="${i}" title="Удалить маску">×</button></div><div class="mask-geometry">${['x','y','width','height'].map((prop)=>`<label>${prop.toUpperCase()}<input type="number" min="0" max="100" value="${mask[prop]??(prop==='x'||prop==='y'?10:80)}" data-mask-geometry="${i}:${prop}"></label>`).join('')}</div></div>`).join(''):'<div class="empty-effects">Маски управляют видимой областью слоя</div>'}</div>`:''}${['text','image','video'].includes(c.type)?`<div class="prop-section transition-section"><div class="section-title">ПЕРЕХОДЫ</div><div class="prop-row"><label for="fadeIn">Появление</label><div class="single-field"><input id="fadeIn" type="number" min="0" max="${Math.max(c.duration,Number(c.transitions?.fadeIn)||0)}" step="0.1" value="${Number(c.transitions?.fadeIn)||0}"><span>с</span></div></div><div class="prop-row"><label for="fadeOut">Исчезновение</label><div class="single-field"><input id="fadeOut" type="number" min="0" max="${Math.max(c.duration,Number(c.transitions?.fadeOut)||0)}" step="0.1" value="${Number(c.transitions?.fadeOut)||0}"><span>с</span></div></div><div class="prop-row"><label for="transitionType">Тип</label><select id="transitionType"><option value="dissolve" ${resolvedTransitionType(c)==='dissolve'?'selected':''}>Растворение</option><option value="wipe-left" ${resolvedTransitionType(c)==='wipe-left'?'selected':''}>Слева направо</option><option value="wipe-right" ${resolvedTransitionType(c)==='wipe-right'?'selected':''}>Справа налево</option>${['image','video'].includes(c.type)?`<option value="wipe-down" ${resolvedTransitionType(c)==='wipe-down'?'selected':''}>Сверху вниз</option><option value="wipe-up" ${resolvedTransitionType(c)==='wipe-up'?'selected':''}>Снизу вверх</option><option value="iris" ${resolvedTransitionType(c)==='iris'?'selected':''}>Из центра</option>`:''}</select></div><div class="transition-presets"><button type="button" data-cross-dissolve>Растворение с нижним слоем</button><button type="button" data-cross-cut>Создать на стыке</button><button type="button" data-fade-preset="in">Появление 1 с</button><button type="button" data-fade-preset="out">Исчезновение 1 с</button><button type="button" data-fade-preset="clear">Сбросить</button></div><div class="prop-row"><label for="fadeCurve">Кривая</label><select id="fadeCurve"><option value="linear" ${c.transitions?.curve!=='ease'?'selected':''}>Линейная</option><option value="ease" ${c.transitions?.curve==='ease'?'selected':''}>Плавная</option></select></div><small>Наложите слои для растворения. Громкость звука не изменяется; при сдвиге видео звук сдвигается вместе с ним.</small></div>`:''}<div class="prop-section"><div class="section-title">ЭФФЕКТЫ <button class="add-effect">+ Добавить</button></div>${effects.length?`<div class="effect-stack">${effects.map((fx,i)=>`<div class="effect-card"><button type="button" class="effect-badge effect-toggle" data-effect-toggle="${i}" aria-pressed="${fx.enabled!==false}" title="${fx.enabled===false?'Включить':'Отключить'} эффект ${escapeHTML(fx.name)}">${fx.enabled===false?'○':'✦'}</button><span class="effect-copy"><b>${escapeHTML(fx.name)}</b><small>Интенсивность · <output>${fx.amount}%</output></small></span><input class="effect-range" type="range" min="${['Яркость','Контраст','Насыщенность'].includes(fx.name)?-100:0}" max="100" value="${fx.amount}" data-effect-range="${i}"><div class="effect-order"><button type="button" data-effect-move="${i}:-1" ${i===0?'disabled':''} aria-label="Переместить ${escapeHTML(fx.name)} выше">↑</button><button type="button" data-effect-move="${i}:1" ${i===effects.length-1?'disabled':''} aria-label="Переместить ${escapeHTML(fx.name)} ниже">↓</button></div><button class="remove-effect" data-effect-remove="${i}" title="Удалить эффект">×</button></div>`).join('')}</div>`:'<div class="empty-effects">Выберите «Добавить», чтобы применить эффект</div>'}</div><div class="prop-section"><div class="section-title">КОМПОЗИЦИЯ</div><div class="prop-row"><label>Длительность</label><div class="single-field"><input value="${composition.duration.toFixed(2)}" readonly><span>с</span></div></div></div></div>`;
 document.querySelectorAll('[data-prop]').forEach(el=>el.addEventListener('input',()=>{const key=el.dataset.prop,val=Number(el.value);if(!Number.isFinite(val))return;recordHistory();transformFor(c)[key]=val;const keys=c.keyframes[key]||[];if(keys.length){let active=keys.find(k=>Math.abs(k.time-seconds)<.02);if(active)active.value=val;else keys.push({time:seconds,value:val})}el.classList.add('edited');applyPreview()}));
 // Locked layers remain readable/selectable, but their inspector must not
 // mutate project data through mouse, keyboard, or synthetic input events.
 if(c.locked){
   const scroll=document.querySelector('.inspector-scroll');scroll.classList.add('layer-inspector-locked');
   scroll.querySelectorAll('input,textarea,select').forEach(control=>{
     if(control.matches('textarea,input:not([type]),input[type="text"],input[type="number"]'))control.readOnly=true;
     else control.disabled=true;
   });
   scroll.querySelectorAll('button').forEach(button=>button.setAttribute('aria-disabled','true'));
   for(const type of ['click','input','change'])scroll.addEventListener(type,event=>{if(!event.target.closest('button,input,textarea,select'))return;event.preventDefault();event.stopImmediatePropagation();if(type==='click'&&!event.target.matches('textarea,input:not([type]),input[type="text"],input[type="number"]'))toast('Слой заблокирован')},true);
 }
 for(const [id,key] of [['fadeIn','fadeIn'],['fadeOut','fadeOut']]){const input=document.querySelector('#'+id);if(input)input.onchange=()=>{const value=Number(input.value);if(input.value.trim()===''||!Number.isFinite(value)||value<0||value>c.duration){input.value=String(c.transitions?.[key]||0);toast('Длительность перехода должна быть в пределах слоя');return}if(value===(c.transitions?.[key]||0))return;recordHistory();c.transitions={...c.transitions,[key]:value,[key==='fadeIn'?'inOffset':'outOffset']:0};draw()}}
 document.querySelectorAll('[data-fade-preset]').forEach(button=>button.onclick=()=>{const preset=button.dataset.fadePreset,old=c.transitions||{},duration=Math.min(1,c.duration);const next=preset==='clear'?{...old,fadeIn:0,fadeOut:0,inOffset:0,outOffset:0}:preset==='in'?{...old,fadeIn:duration,inOffset:0}:{...old,fadeOut:duration,outOffset:0};if(['fadeIn','fadeOut','inOffset','outOffset'].every(key=>(Number(old[key])||0)===(Number(next[key])||0)))return;recordHistory();c.transitions=next;draw()});
 const transitionType=document.querySelector('#transitionType');if(transitionType)transitionType.onchange=()=>{if(!['dissolve','wipe-left','wipe-right',...(['image','video'].includes(c.type)?['wipe-down','wipe-up','iris']:[])].includes(transitionType.value)||transitionType.value===(c.transitions?.type||'dissolve'))return;recordHistory();c.transitions={...c.transitions,type:transitionType.value};draw()};
 document.querySelector('[data-cross-dissolve]')?.addEventListener('click',applyCrossDissolve);document.querySelector('[data-cross-cut]')?.addEventListener('click',crossDissolveAtCut);
 const fadeCurve=document.querySelector('#fadeCurve');if(fadeCurve)fadeCurve.onchange=()=>{if(!['linear','ease'].includes(fadeCurve.value)||fadeCurve.value===(c.transitions?.curve||'linear'))return;recordHistory();c.transitions={...c.transitions,curve:fadeCurve.value};draw()};
 document.querySelectorAll('[data-center-position]').forEach(button=>button.onclick=()=>centerSelectedLayer(button.dataset.centerPosition));
 const parentSelect=document.querySelector('#parentSelect');if(parentSelect)parentSelect.onchange=()=>{const parentId=parentSelect.value||null;if(parentId&&wouldCreateParentCycle(c,parentId)){toast('Нельзя создать циклическую связь слоёв');return}recordHistory();c.parentId=parentId;draw();toast(parentId?'Родительский слой задан':'Связь с родительским слоем снята')};
 const audioLevel=document.querySelector('#audioLevel');if(audioLevel)audioLevel.oninput=()=>{recordHistory();const level=Number(audioLevel.value);transformFor(c).audioLevel=level;const keys=c.keyframes.audioLevel||[];const active=keys.find(k=>Math.abs(k.time-seconds)<.02);if(keys.length){if(active)active.value=level;else keys.push({time:seconds,value:level})}document.querySelector('#audioLevelValue').textContent=`${level.toFixed(1)} dB`;applyPreview()};
 document.querySelectorAll('[data-mask-add]').forEach(button=>button.onclick=()=>{recordHistory();c.masks=c.masks||[];c.masks.push({shape:button.dataset.maskAdd,x:10,y:10,width:80,height:80,opacity:100,enabled:true});draw();toast('Маска добавлена')});
 document.querySelectorAll('[data-mask-shape]').forEach(input=>input.onchange=()=>{recordHistory();c.masks[Number(input.dataset.maskShape)].shape=input.value;draw();applyPreview()});
 document.querySelectorAll('[data-mask-enabled]').forEach(input=>input.onchange=()=>{recordHistory();c.masks[Number(input.dataset.maskEnabled)].enabled=input.checked;applyPreview()});
 document.querySelectorAll('[data-mask-geometry]').forEach(input=>input.oninput=()=>{recordHistory();const [index,key]=input.dataset.maskGeometry.split(':');const mask=c.masks[Number(index)];let value=Math.max(0,Math.min(100,Number(input.value)||0));if(key==='x')value=Math.min(value,100-mask.width);if(key==='y')value=Math.min(value,100-mask.height);if(key==='width')value=Math.min(value,100-mask.x);if(key==='height')value=Math.min(value,100-mask.y);mask[key]=value;applyPreview()});
 document.querySelectorAll('[data-mask-opacity]').forEach(input=>input.oninput=()=>{recordHistory();const mask=c.masks[Number(input.dataset.maskOpacity)];mask.opacity=Number(input.value);input.parentElement.querySelector('output').textContent=`${mask.opacity}%`;applyPreview()});
 document.querySelectorAll('[data-mask-remove]').forEach(button=>button.onclick=()=>{recordHistory();c.masks.splice(Number(button.dataset.maskRemove),1);draw();applyPreview()});
 const ti=document.querySelector('#titleInput');if(ti)ti.addEventListener('input',()=>{recordHistory();c.text=ti.value;const textKeys=c.keyframes.text||[];const active=textKeys.find(k=>Math.abs(k.time-seconds)<.02);if(active)active.value=ti.value;else if(textKeys.length)textKeys.push({time:seconds,value:ti.value});if(!c.nameCustomized)c.name=`Титр · ${ti.value||'Без названия'}`;document.querySelector('[data-select="'+c.id+'"] .layer-name').textContent=c.name;document.querySelector('[data-clip="'+c.id+'"] b').textContent=c.name;applyPreview()});
 const fs=document.querySelector('#textSize'),ls=document.querySelector('#letterSpacing'),tc=document.querySelector('#textColor');if(fs)fs.oninput=()=>{recordHistory();textStyle.fontSize=Math.max(8,Math.min(300,Number(fs.value)||64));applyPreview()};if(ls)ls.oninput=()=>{recordHistory();textStyle.letterSpacing=Math.max(-10,Math.min(80,Number(ls.value)||0));applyPreview()};if(tc)tc.oninput=()=>{recordHistory();textStyle.color=tc.value;applyPreview()};const bold=document.querySelector('#boldToggle'),italic=document.querySelector('#italicToggle'),align=document.querySelector('#alignToggle');if(bold)bold.onclick=()=>{recordHistory();textStyle.bold=!textStyle.bold;draw()};if(italic)italic.onclick=()=>{recordHistory();textStyle.italic=!textStyle.italic;draw()};if(align)align.onclick=()=>{recordHistory();textStyle.align=textStyle.align==='left'?'center':textStyle.align==='center'?'right':'left';draw()};document.querySelector('#fontSelect')?.addEventListener('click',()=>{recordHistory();textStyle.font=textStyle.font==='Manrope'?'Georgia':textStyle.font==='Georgia'?'Arial':'Manrope';draw()});document.querySelector('#trackingDown')?.addEventListener('click',()=>{recordHistory();textStyle.letterSpacing=Math.max(-10,textStyle.letterSpacing-2);draw()});document.querySelector('#trackingUp')?.addEventListener('click',()=>{recordHistory();textStyle.letterSpacing=Math.min(80,textStyle.letterSpacing+2);draw()});
}
function toggleEasyEase(){const c=clips.find(x=>x.id===selected);if(!c)return;if(c.locked){toast('Слой заблокирован');return}const selectedFrame=selectedKeyframe?.clipId===c.id?c.keyframes?.[selectedKeyframe.key]?.[selectedKeyframe.index]:null;const keys=selectedFrame?[selectedFrame]:Object.values(c.keyframes||{}).flat();if(!keys.length){toast('Сначала добавьте ключевые кадры для выбранного слоя');return}recordHistory();const ease=keys.some(k=>k.interpolation!=='ease');keys.forEach(k=>k.interpolation=ease?'ease':'linear');draw();toast(ease?'Плавность Easy Ease применена':'Возвращена линейная интерполяция')}
function openKeyframeMenu(event,marker){event.preventDefault();event.stopPropagation();document.querySelector('.keyframe-context-menu')?.remove();const clip=clips.find(item=>item.id===(marker.closest('[data-clip]')?.dataset.clip||marker.dataset.keyframeLayer)),key=marker.dataset.keyframeKey,index=Number(marker.dataset.keyframeIndex),frame=clip?.keyframes?.[key]?.[index];if(!frame)return;const menu=document.createElement('div');menu.className='keyframe-context-menu';menu.style.left=`${Math.max(4,Math.min(event.clientX,window.innerWidth-190))}px`;menu.style.top=`${Math.max(4,Math.min(event.clientY,window.innerHeight-220))}px`;menu.innerHTML=`<div class="keyframe-menu-title">${escapeHTML(propertyTitle(key))} · ${formatTimecode(frame.time)}</div><button data-interpolation="linear">Линейная</button><button data-interpolation="ease">Easy Ease</button><button data-interpolation="hold">Удерживать</button><div class="keyframe-menu-separator"></div><button data-copy-keyframe>Копировать ключевой кадр</button><button data-remove-keyframe>Удалить ключевой кадр</button>`;const dismiss=e=>{if(!menu.contains(e.target)){menu.remove();document.removeEventListener('pointerdown',dismiss)}};menu.addEventListener('pointerdown',e=>e.stopPropagation());document.body.append(menu);document.addEventListener('pointerdown',dismiss);menu.querySelectorAll('[data-interpolation]').forEach(button=>button.onclick=()=>{if(clip.locked){toast('Слой заблокирован');return}recordHistory();frame.interpolation=button.dataset.interpolation;document.removeEventListener('pointerdown',dismiss);menu.remove();draw();toast(`Интерполяция: ${button.textContent}`)});menu.querySelector('[data-copy-keyframe]').onclick=()=>{copyKeyframe(clip,key,index);document.removeEventListener('pointerdown',dismiss);menu.remove()};menu.querySelector('[data-remove-keyframe]').onclick=()=>{if(clip.locked){toast('Слой заблокирован');return}recordHistory();clip.keyframes[key].splice(index,1);selectedKeyframe=null;document.removeEventListener('pointerdown',dismiss);menu.remove();draw();toast('Ключевой кадр удалён')}}

function updateWorkAreaUI(){const span=timelineSpan(),band=document.querySelector('.work-area-band'),start=document.querySelector('[data-work-handle="start"]'),end=document.querySelector('[data-work-handle="end"]');if(band){band.style.left=`${workArea.start/span*100}%`;band.style.width=`${Math.max(0,workArea.end-workArea.start)/span*100}%`}if(start)start.style.left=`${workArea.start/span*100}%`;if(end)end.style.left=`${workArea.end/span*100}%`;const label=document.querySelector('#workAreaReadout');if(label)label.textContent=`${formatTimecode(workArea.start)} — ${formatTimecode(workArea.end)}`}
function setWorkAreaEdge(edge){const frame=1/composition.fps,next=edge==='start'?Math.max(0,Math.min(seconds,workArea.end-frame)):Math.min(composition.duration,Math.max(seconds,workArea.start+frame));if(Math.abs(next-workArea[edge])<frame/2)return;recordHistory();workArea[edge]=next;draw();toast(`Рабочая область: ${formatTimecode(workArea.start)} — ${formatTimecode(workArea.end)}`)}
function workAreaFromLayer(){const layer=clips.find(clip=>clip.id===selected);if(!layer){toast('Выберите слой');return}const start=Math.max(0,Math.min(composition.duration,layer.start)),end=Math.max(0,Math.min(composition.duration,layer.start+layer.duration));if(!Number.isFinite(start)||!Number.isFinite(end)||end-start<1/composition.fps-1e-7){toast('Слой вне композиции или короче одного кадра');return}if(Math.abs(start-workArea.start)<1e-7&&Math.abs(end-workArea.end)<1e-7)return;recordHistory();workArea={start,end};draw();toast(`Рабочая область: ${formatTimecode(start)} — ${formatTimecode(end)}`)}
function resetWorkArea(){if(workArea.start===0&&workArea.end===composition.duration)return;recordHistory();workArea={start:0,end:composition.duration};draw();toast('Рабочая область сброшена')}
function setTimeline(){let ruler=document.querySelector('#ruler'),span=timelineSpan();const count=Math.ceil(span),contentWidth=Math.max(1,timelineZoom)*100+'%';ruler.style.width=contentWidth;const tracks=document.querySelector('#tracks');tracks.style.width=contentWidth;tracks.style.backgroundSize=`calc((100% - 24px)/${count}) 100%`;ruler.innerHTML=`<div class="ticks">${Array.from({length:count+1},(_,i)=>`<div class="tick" style="left:${i/span*100}%"><i></i><span>${timeLabel(i)}</span></div>`).join('')}</div><div class="work-area-band" style="left:${workArea.start/span*100}%;width:${Math.max(0,workArea.end-workArea.start)/span*100}%"><span>РАБОЧАЯ ОБЛАСТЬ</span></div><button class="work-handle start" data-work-handle="start" style="left:${workArea.start/span*100}%" title="Начало рабочей области"></button><button class="work-handle end" data-work-handle="end" style="left:${workArea.end/span*100}%" title="Конец рабочей области"></button>${markers.map((m,i)=>`<button class="timeline-marker" data-marker="${i}" style="left:${m.time/span*100}%" title="${escapeHTML(m.label)} · ${formatTimecode(m.time)} · двойной щелчок: редактировать">◆</button>`).join('')}`;ruler.querySelectorAll('[data-marker]').forEach(el=>{el.onclick=e=>{e.stopPropagation();seconds=markers[Number(el.dataset.marker)].time;updatePlayhead()};el.ondblclick=e=>{e.stopPropagation();openMarkerEditor(Number(el.dataset.marker))};el.oncontextmenu=e=>{e.preventDefault();e.stopPropagation();openMarkerEditor(Number(el.dataset.marker))}});ruler.querySelectorAll('[data-work-handle]').forEach(handle=>{handle.onpointerdown=e=>{e.preventDefault();e.stopPropagation();const edge=handle.dataset.workHandle,scroller=document.querySelector('#trackScroller');let moved=false,recorded=false;const update=ev=>{const rect=scroller.getBoundingClientRect(),time=Math.max(0,Math.min(composition.duration,(scroller.scrollLeft+ev.clientX-rect.left)/rect.width*timelineViewportSpan()));if(Math.abs(time-workArea[edge])>1/composition.fps/2){if(!recorded){recordHistory();recorded=true}moved=true;const frame=1/composition.fps;if(edge==='start')workArea.start=Math.min(time,workArea.end-frame);else workArea.end=Math.max(time,workArea.start+frame);updateWorkAreaUI()}};const up=()=>{document.removeEventListener('pointermove',update);document.removeEventListener('pointerup',up);if(moved)draw()};document.addEventListener('pointermove',update);document.addEventListener('pointerup',up,{once:true})}});updateWorkAreaUI();const zl=document.querySelector('#zoomLevel');if(zl)zl.style.width=`${(timelineZoom-.6)/.9*100}%`;updatePlayhead()}
function updatePlayhead(){seconds=Math.max(0,Math.min(composition.duration,seconds));const span=timelineSpan();const x=Math.max(0,Math.min(span,seconds))/span*100;let p=document.querySelector('#playhead');if(p)p.style.left=x+'%';const el=document.querySelector('#timeCurrent');if(el)el.textContent=formatTimecode(seconds);const duration=document.querySelector('#timeDuration');if(duration)duration.textContent=formatTimecode(composition.duration);const fr=document.querySelector('#frameNum');if(fr)fr.textContent=Math.floor(seconds*composition.fps+1e-7);syncInspector();applyPreview()}
function jumpToWorkArea(edge){seconds=workArea[edge];updatePlayhead()}
function navigateMarker(direction){const threshold=1e-7,times=markers.map(marker=>Number(marker.time)).filter(time=>Number.isFinite(time)&&time>=0&&time<=composition.duration).sort((a,b)=>a-b),target=direction<0?times.filter(time=>time<seconds-threshold).at(-1):times.find(time=>time>seconds+threshold);if(target===undefined){toast(direction<0?'Нет предыдущего маркера':'Нет следующего маркера');return}if(playing)document.querySelector('#playBtn').click();seconds=target;selectedKeyframe=null;document.querySelectorAll('.keyframe-marker.selected').forEach(marker=>marker.classList.remove('selected'));updatePlayhead()}
function navigateKeyframe(direction){const layer=clips.find(clip=>clip.id===selected);const times=[...new Set(Object.values(layer?.keyframes||{}).flat().map(frame=>Number(frame.time)).filter(time=>Number.isFinite(time)&&time>=0&&time<=composition.duration))].sort((a,b)=>a-b),threshold=1/composition.fps/2;const target=direction<0?times.filter(time=>time<seconds-threshold).at(-1):times.find(time=>time>seconds+threshold);if(target===undefined){toast(direction<0?'Нет предыдущего ключевого кадра':'Нет следующего ключевого кадра');return}seconds=target;updatePlayhead()}
function syncInspector(){const c=clips.find(x=>x.id===selected);if(!c)return;document.querySelectorAll('[data-prop]').forEach(el=>{if(document.activeElement!==el)el.value=Math.round(valueAt(c,el.dataset.prop))});const ti=document.querySelector('#titleInput');if(ti&&document.activeElement!==ti)ti.value=textAt(c);const audioLevel=document.querySelector('#audioLevel');if(audioLevel&&document.activeElement!==audioLevel){const level=valueAt(c,'audioLevel');audioLevel.value=level;document.querySelector('#audioLevelValue').textContent=`${level.toFixed(1)} dB`}}
function toast(msg){const t=document.querySelector('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2300)}
function exportLayerFilter(layer){return(layer.effects||[]).map(effect=>{
  if(effect.enabled===false)return null;const signed=['Яркость','Контраст','Насыщенность'].includes(effect.name);const amount=Math.max(signed?-100:0,Math.min(100,Number(effect.amount)||0));
  switch(effect.name){case 'Размытие':return `blur(${amount/12}px)`;case 'Цветовой тон':return `hue-rotate(${amount*3.6}deg) saturate(${1+amount/500})`;case 'Яркость':return `brightness(${1+amount/100})`;case 'Контраст':return `contrast(${1+amount/100})`;case 'Насыщенность':return `saturate(${1+amount/100})`;case 'Чёрно-белый':return `grayscale(${amount/100})`;case 'Сепия':return `sepia(${amount/100})`;default:return null}
}).filter(Boolean).join(' ')||'none'}
function exportBlendMode(layer){return({Обычный:'source-over',Экран:'screen',Умножение:'multiply',Перекрытие:'overlay'})[layer.blendMode||'Обычный']||'source-over'}
function drawFilmGrain(ctx,w,h,amount,centered=false){const strength=Math.max(0,Math.min(100,amount));if(!strength)return;const count=Math.round(24+strength*2.2),size=Math.max(1,w/1920);ctx.save();ctx.globalAlpha=strength/100*.32;for(let i=0;i<count;i++){ctx.fillStyle=Math.random()>.5?'#fff':'#000';const x=centered?(Math.random()-.5)*w:Math.random()*w,y=centered?(Math.random()-.5)*h:Math.random()*h;ctx.fillRect(x,y,size,size)}ctx.restore()}
function drawExportFrame(ctx,time){const w=ctx.canvas.width,h=ctx.canvas.height,sf=w/1280;ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);const renderLayers=clips.filter(layer=>isLayerVisible(layer)&&time>=layer.start&&time<layer.start+layer.duration),hasVisual=renderLayers.some(layer=>layer.url&&['video','image'].includes(layer.type));if(!hasVisual&&renderLayers.some(layer=>layer.id==='video'&&!layer.url)){ctx.fillStyle='#111a20';for(let i=0;i<18;i++){const bw=(42+(i*23%72))*sf,bh=(110+(i*47%185))*sf,x=(i*74-18)*sf,y=h*.72-bh;ctx.fillRect(x,y,bw,bh);ctx.fillStyle='#daa77b55';for(let wx=x+8*sf;wx<x+bw-5*sf;wx+=14*sf)for(let wy=y+13*sf;wy<y+bh-4*sf;wy+=19*sf)ctx.fillRect(wx,wy,4*sf,6*sf);ctx.fillStyle='#111a20'}ctx.fillStyle='#080b0d';ctx.beginPath();ctx.moveTo(w*.43,h*.68);ctx.lineTo(w*.57,h*.68);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fill();ctx.strokeStyle='#eeb98880';ctx.lineWidth=3*sf;ctx.setLineDash([18,24]);ctx.beginPath();ctx.moveTo(w*.5,h*.68);ctx.lineTo(w*.5,h);ctx.stroke();ctx.setLineDash([])}for(const layer of renderLayers.slice().reverse()){if(layer.type==='effect'){const grain=layer.effects?.find(effect=>effect.name==='Плёночное зерно');if(grain?grain.enabled!==false:(layer.name||'').includes('зерно'))drawFilmGrain(ctx,w,h,grain?.amount??12);continue}if(layer.type==='audio')continue;const tr=worldTransform(layer,time);ctx.save();try{ctx.globalAlpha=tr.opacity/100*transitionOpacity(layer,time);ctx.globalCompositeOperation=exportBlendMode(layer);ctx.filter=exportLayerFilter(layer);ctx.translate(w/2+(tr.x-composition.width/2)*w/composition.width,h/2+(tr.y-composition.height/2)*h/composition.height);ctx.rotate(tr.rotation*Math.PI/180);ctx.scale(tr.scale/100,tr.scale/100);clipCanvasToTransition(ctx,layer,time,w,h);clipCanvasToMasks(ctx,layer,w,h);if(layer.type==='text'){const style=textStyleFor(layer);ctx.fillStyle=style.color;ctx.shadowColor='#111';ctx.shadowBlur=18;ctx.textAlign=style.align;ctx.textBaseline='middle';if('letterSpacing' in ctx)ctx.letterSpacing=`${style.letterSpacing*w/composition.width}px`;ctx.font=`${style.italic?'italic ':''}${style.bold?'800':'500'} ${Math.round(style.fontSize*w/composition.width)}px ${style.font}, sans-serif`;ctx.fillText(textAt(layer,time),style.align==='left'?-w/2:style.align==='right'?w/2:0,0);ctx.shadowBlur=0}else if(layer.url&&['video','image'].includes(layer.type)){const image=visualElements.get(layer.id);if(image&&image.readyState!==0&&image.complete!==false){const iw=image.videoWidth||image.naturalWidth,ih=image.videoHeight||image.naturalHeight;if(iw&&ih){const scale=Math.max(w/iw,h/ih),sw=w/scale,sh=h/scale;ctx.drawImage(image,(iw-sw)/2,(ih-sh)/2,sw,sh,-w/2,-h/2,w,h)}else ctx.drawImage(image,-w/2,-h/2,w,h)}}const grain=layer.effects?.find(effect=>effect.name==='Плёночное зерно'&&effect.enabled!==false);if(grain)drawFilmGrain(ctx,w,h,grain.amount,true)}finally{ctx.restore()}}}

function waitForExportMedia(element,type,signal){
  return new Promise((resolve,reject)=>{
    let timer;
    const clean=()=>{clearTimeout(timer);element.removeEventListener(type==='image'?'load':'loadeddata',check);element.removeEventListener('error',failed);signal.removeEventListener('abort',aborted)};
    const failed=()=>{clean();reject(new Error('не удалось загрузить исходное медиа'))};
    const aborted=()=>{clean();reject(new Error('экспорт отменён'))};
    const check=()=>{
      if(type==='image'){if(element.complete&&element.naturalWidth>0){clean();resolve()}else if(element.complete)failed()}
      else if(element.error)failed();else if(element.readyState>=2){clean();resolve()}
    };
    element.addEventListener(type==='image'?'load':'loadeddata',check);element.addEventListener('error',failed);signal.addEventListener('abort',aborted,{once:true});
    timer=setTimeout(()=>{clean();reject(new Error('время загрузки исходного медиа истекло'))},15000);
    if(signal.aborted)aborted();else{if(type!=='image')element.preload='auto';check()}
  });
}
function seekExportMedia(element,target,signal){
  if(Math.abs(element.currentTime-target)<.5/composition.fps&&!element.seeking)return Promise.resolve();
  return new Promise((resolve,reject)=>{
    let timer;
    const clean=()=>{clearTimeout(timer);element.removeEventListener('seeked',done);element.removeEventListener('error',failed);signal.removeEventListener('abort',aborted)};
    const done=()=>{clean();resolve()},failed=()=>{clean();reject(new Error('не удалось перейти к началу медиа'))},aborted=()=>{clean();reject(new Error('экспорт отменён'))};
    element.addEventListener('seeked',done,{once:true});element.addEventListener('error',failed,{once:true});signal.addEventListener('abort',aborted,{once:true});
    timer=setTimeout(()=>{clean();reject(new Error('время ожидания перехода по медиа истекло'))},15000);
    try{if(signal.aborted){aborted();return}element.currentTime=target;if(!element.seeking)done()}catch{failed()}
  });
}
let exportSession=null;
async function exportComposition(){
  if(exportSession)return;
  if(clips.some(c=>c.missing&&isLayerVisible(c)&&c.start<workArea.end&&c.start+c.duration>workArea.start)){toast('Найдите отсутствующие исходники перед экспортом');return}
  if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){toast('Экспорт WebM не поддерживается этим браузером');return}
  const startTime=seconds,wasPlaying=playing,renderStart=workArea.start,renderDuration=workArea.end-workArea.start;
  const session={finished:false,cancelled:false,completed:false,recorder:null,stream:null,renderTimer:null,audioDestination:null,audioConnections:[],abort:new AbortController()};exportSession=session;
  const overlay=document.createElement('div');overlay.className='export-overlay';overlay.innerHTML='<div class="export-dialog" role="dialog" aria-modal="true" aria-label="Экспорт композиции"><strong>Экспорт композиции</strong><span class="export-progress">Подготовка…</span><button type="button" class="export-cancel">Отменить</button></div>';document.body.append(overlay);
  function finish(message){
    if(session.finished)return;session.finished=true;session.abort.abort();
    if(session.renderTimer!==null)clearTimeout(session.renderTimer);
    session.audioConnections.forEach(node=>{try{node.disconnect(session.audioDestination)}catch{}});
    session.stream?.getTracks().forEach(track=>track.stop());session.canvas?.remove();overlay.remove();exportSession=null;
    playing=wasPlaying;seconds=startTime;for(const item of deferredMetadata.splice(0))applySourceMetadata(item.sourceId,item.url,item.duration);if(wasPlaying)startPlay();else updatePlayhead();
    const playButton=document.querySelector('#playBtn');if(playButton)playButton.innerHTML=icon(playing?'pause':'play',14);
    toast(message);
  }
  session.fail=message=>{if(session.finished)return;session.error=message;try{if(session.recorder&&session.recorder.state!=='inactive')session.recorder.stop()}catch{}finish('Ошибка экспорта: '+message)};
  session.cancel=()=>{
    if(session.finished)return;session.cancelled=true;
    try{if(session.recorder&&session.recorder.state!=='inactive')session.recorder.stop()}catch{}
    finish('Экспорт отменён');
  };
  overlay.querySelector('.export-cancel').onclick=session.cancel;
  playing=false;clearInterval(timer);updatePlayhead();
  try{
    // Chromium may not capture frames from a detached canvas. Keep it rendered
    // off-screen for the lifetime of the recording, then remove it afterwards.
    const canvas=document.createElement('canvas');canvas.width=Math.round(composition.width*previewQuality);canvas.height=Math.round(composition.height*previewQuality);canvas.style.cssText='position:fixed;left:-10000px;top:0;pointer-events:none';document.body.append(canvas);session.canvas=canvas;
    const ctx=canvas.getContext('2d');if(!ctx)throw new Error('не удалось создать холст');
    session.stream=canvas.captureStream(composition.fps);
    const intersects=c=>isLayerVisible(c)&&c.start<workArea.end&&c.start+c.duration>workArea.start;
    const sourceLayers=clips.filter(c=>intersects(c)&&c.url&&['image','video','audio'].includes(c.type));
    const sources=sourceLayers.map(layer=>({layer,element:layer.type==='audio'?layer.media:visualElements.get(layer.id)}));
    if(sources.some(source=>!source.element))throw new Error('исходное медиа недоступно');
    overlay.querySelector('.export-progress').textContent='Загрузка исходных медиа…';
    await Promise.all(sources.map(({layer,element})=>waitForExportMedia(element,layer.type,session.abort.signal)));if(session.finished)return;
    await Promise.all(sources.filter(({layer})=>layer.type!=='image'&&renderStart>=layer.start&&renderStart<layer.start+layer.duration).map(({layer,element})=>seekExportMedia(element,Math.max(0,(layer.sourceOffset||0)+renderStart-layer.start),session.abort.signal)));if(session.finished)return;
    const audioElements=clips.filter(c=>intersects(c)&&c.media).map(c=>c.media);
    clips.filter(c=>intersects(c)&&c.type==='video'&&c.url).forEach(c=>{const video=visualElements.get(c.id);if(video)audioElements.push(video)});
    if(audioElements.length){
      if(typeof AudioContext==='undefined')throw new Error('браузер не поддерживает экспорт звука');
      sharedAudioContext||=new AudioContext();await sharedAudioContext.resume();if(session.finished)return;
      session.audioDestination=sharedAudioContext.createMediaStreamDestination();
      for(const element of audioElements){
        let node=audioNodes.get(element);if(!node){node=sharedAudioContext.createMediaElementSource(element);node.connect(sharedAudioContext.destination);audioNodes.set(element,node)}
        node.connect(session.audioDestination);session.audioConnections.push(node);
      }
      session.audioDestination.stream.getAudioTracks().forEach(track=>session.stream.addTrack(track));
    }
    const mime=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
    const chunks=[],recorder=new MediaRecorder(session.stream,mime?{mimeType:mime}:undefined);session.recorder=recorder;
    recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};
    recorder.onerror=()=>{if(session.finished)return;session.error='ошибка записи видео';try{if(recorder.state!=='inactive')recorder.stop()}catch{}finish('Ошибка экспорта: '+session.error)};
    recorder.onstop=()=>{
      if(session.finished)return;
      if(session.cancelled){finish('Экспорт отменён');return}
      if(session.error||!session.completed||!chunks.length){finish('Ошибка экспорта: '+(session.error||'запись прервана или не содержит данных'));return}
      try{const blob=new Blob(chunks,{type:recorder.mimeType||'video/webm'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`${projectName.replace(/[^a-z0-9а-яё_-]+/gi,'_')||'evrik-video'}.webm`;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);finish('Готово · видео сохранено в WebM')}catch{finish('Ошибка экспорта: не удалось сохранить файл')}
    };
    seconds=renderStart;updatePlayhead();
    // Prime the canvas capture before recording starts.
    for(let warm=0;warm<4;warm++){if(session.finished)return;drawExportFrame(ctx,seconds);await new Promise(resolve=>setTimeout(resolve,75))}
    if(session.finished)return;
    // Flush canvas drawing before capture: some Chromium backends otherwise
    // record a stale first frame for image-only and filtered compositions.
    const flushCapture=()=>ctx.getImageData?.(0,0,1,1);
    playing=true;updatePlayhead();if(session.finished)return;recorder.start(250);drawExportFrame(ctx,seconds);flushCapture();
    const started=performance.now();
    const render=()=>{
      if(session.finished)return;
      try{
        const elapsed=(performance.now()-started)/1000;seconds=Math.min(workArea.end,renderStart+elapsed);updatePlayhead();drawExportFrame(ctx,seconds);flushCapture();
        overlay.querySelector('.export-progress').textContent=`${Math.min(100,Math.floor(elapsed/renderDuration*100))}% · ${canvas.width} × ${canvas.height}`;
        if(elapsed>=renderDuration){session.completed=true;recorder.stop();return}
        session.renderTimer=setTimeout(render,Math.max(4,1000/composition.fps));
      }catch(error){session.error=error?.message||'ошибка рендеринга';try{if(recorder.state!=='inactive')recorder.stop()}catch{}finish('Ошибка экспорта: '+session.error)}
    };
    render();
  }catch(error){finish('Ошибка экспорта: '+(error?.message||'не удалось запустить запись'))}
}
// Project files describe sources, not temporary object URLs. History snapshots
// still retain live URLs so undo and redo work within the current session.
function portableProject(){
  const project=JSON.parse(projectSnapshot());project.version=2;
  for(const asset of project.assets){if(asset.missing||asset.url?.startsWith('blob:')){delete asset.url;asset.missing=true}}
  for(const clip of project.clips){if(clip.missing||clip.url?.startsWith('blob:')){delete clip.url;clip.missing=true}}
  return project;
}
function prepareLoadedProject(project){
  const byUrl=new Map();
  for(const asset of project.assets){
    if(asset.url?.startsWith('blob:')||asset.missing){
      asset.sourceId||=`source-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      if(asset.url)byUrl.set(asset.url,asset.sourceId);
      delete asset.url;asset.missing=true;
    }
  }
  for(const clip of project.clips){
    if(clip.url?.startsWith('blob:')||clip.missing){
      clip.sourceId||=byUrl.get(clip.url);
      if(!clip.sourceId){
        clip.sourceId=`source-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        if(clip.url)byUrl.set(clip.url,clip.sourceId);
        project.assets.push({sourceId:clip.sourceId,name:clip.sourceName||clip.name,type:clip.type,color:clip.color,size:'—',thumb:clip.thumb,missing:true});
      }
      delete clip.url;clip.missing=true;
    }
  }
  return project;
}
function saveProjectFile(){const blob=new Blob([JSON.stringify(portableProject())],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`${projectName.replace(/[^a-z0-9а-яё_-]+/gi,'_')||'evrik-project'}.evrik.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);const status=document.querySelector('#saveStatus');if(status)status.innerHTML='<i></i> Сохранено в .evrik.json';toast('Проект сохранён · исходные файлы нужно будет подключить отдельно')}
function loadProjectFile(file){if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const project=JSON.parse(reader.result);if(!Array.isArray(project.clips)||!Array.isArray(project.assets))throw new Error('Некорректный файл проекта');prepareLoadedProject(project);recordHistory();restoreSnapshot(JSON.stringify(project));layerClipboard=null;keyframeClipboard=null;clipboardKind=null;const count=assets.filter(a=>a.missing).length;toast(count?`Проект открыт · найдите отсутствующие исходники: ${count}`:'Проект открыт')}catch(error){toast(`Не удалось открыть проект: ${error.message}`)}};reader.readAsText(file)}
function relinkAsset(index,file){
  const asset=assets[index];if(!asset?.missing||!file)return;
  if(file.type&&!file.type.startsWith(`${asset.type}/`)){toast('Выберите файл того же типа');return}
  recordHistory();const url=URL.createObjectURL(file);asset.url=url;asset.missing=false;asset.byteSize=file.size;asset.mimeType=file.type;delete asset.sourceDuration;
  for(const clip of clips.filter(c=>c.sourceId===asset.sourceId)){
    clip.media?.pause();clip.url=url;clip.missing=false;delete clip.sourceDuration;
    if(clip.type==='audio'){clip.media=new Audio(url);clip.media.preload='metadata'}
  }
  draw();toast(`Исходник подключён: ${file.name}`);
}
function openNameDialog({kicker,title,label,id,value,save}){
  if(document.querySelector('.modal-backdrop'))return;
  const modal=document.createElement('div');modal.className='modal-backdrop';modal.innerHTML=`<form class="settings-dialog rename-dialog"><header><div><span class="dialog-kicker">${kicker}</span><h2>${title}</h2></div><button type="button" class="icon-btn" data-modal-close aria-label="Закрыть">×</button></header><div class="rename-body"><label for="${id}">${label}</label><input id="${id}" type="text" maxlength="200" required></div><footer><button type="button" data-modal-close>Отмена</button><button type="submit" class="dialog-apply">Сохранить</button></footer></form>`;
  app.append(modal);const input=modal.querySelector('input');input.value=value;
  modal.querySelectorAll('[data-modal-close]').forEach(button=>button.onclick=()=>modal.remove());
  modal.onclick=event=>{if(event.target===modal)modal.remove()};modal.onkeydown=event=>{if(event.key==='Escape'){event.stopPropagation();modal.remove()}};
  modal.querySelector('form').onsubmit=event=>{event.preventDefault();const name=input.value.trim();if(!name){input.setCustomValidity('Введите название');input.reportValidity();return}input.setCustomValidity('');modal.remove();if(name!==value)save(name)};
  input.oninput=()=>input.setCustomValidity('');input.focus();input.select();
}
function renameSelectedLayer(){
  const layer=clips.find(c=>c.id===selected);if(!layer||document.querySelector('.modal-backdrop'))return;
  if(layer.locked){toast('Слой заблокирован');return}
  openNameDialog({kicker:'СЛОЙ',title:'Переименовать слой',label:'Название слоя',id:'layerNameInput',value:layer.name,save:name=>{recordHistory();layer.name=name;layer.nameCustomized=true;draw();toast('Слой переименован')}});
}
function renameProject(){openNameDialog({kicker:'ПРОЕКТ',title:'Переименовать проект',label:'Название проекта',id:'projectNameInput',value:projectName,save:name=>{recordHistory();projectName=name;draw();toast('Проект переименован')}})}
function openGoToTime(){
  if(document.querySelector('.modal-backdrop'))return;
  const modal=document.createElement('div');modal.className='modal-backdrop';modal.innerHTML=`<form class="settings-dialog goto-dialog"><header><div><span class="dialog-kicker">КОМПОЗИЦИЯ</span><h2>Перейти ко времени</h2></div><button type="button" class="icon-btn" data-modal-close aria-label="Закрыть">×</button></header><div class="rename-body"><label for="gotoTimeInput">Часы : минуты : секунды : кадры</label><input id="gotoTimeInput" type="text" inputmode="numeric" required><small>Кадры: 0–${composition.fps-1} · до ${formatTimecode(composition.duration)}</small></div><footer><button type="button" data-modal-close>Отмена</button><button type="submit" class="dialog-apply">Перейти</button></footer></form>`;
  app.append(modal);const input=modal.querySelector('#gotoTimeInput');input.value=formatTimecode(seconds);
  modal.querySelectorAll('[data-modal-close]').forEach(button=>button.onclick=()=>modal.remove());modal.onclick=event=>{if(event.target===modal)modal.remove()};modal.onkeydown=event=>{if(event.key==='Escape'){event.stopPropagation();modal.remove()}};
  input.oninput=()=>input.setCustomValidity('');modal.querySelector('form').onsubmit=event=>{
    event.preventDefault();const time=parseTimecode(input.value);
    if(time===null){input.setCustomValidity('Введите допустимый таймкод в пределах композиции');input.reportValidity();return}
    if(playing)document.querySelector('#playBtn').click();seconds=Math.min(time,composition.duration);selectedKeyframe=null;document.querySelectorAll('.keyframe-marker.selected').forEach(marker=>marker.classList.remove('selected'));modal.remove();updatePlayhead();
  };input.focus();input.select();
}

function openCompositionSettings(){if(document.querySelector('.modal-backdrop'))return;const modal=document.createElement('div');modal.className='modal-backdrop';modal.innerHTML=`<form class="settings-dialog"><header><div><span class="dialog-kicker">НАСТРОЙКИ КОМПОЗИЦИИ</span><h2>Основные параметры</h2></div><button type="button" class="icon-btn" data-modal-close aria-label="Закрыть">×</button></header><div class="dialog-body"><label>Ширина<input id="compWidth" type="number" min="320" max="7680" step="2" value="${composition.width}"><small>px</small></label><label>Высота<input id="compHeight" type="number" min="240" max="4320" step="2" value="${composition.height}"><small>px</small></label><label>Частота кадров<input id="compFps" type="number" min="1" max="120" step="1" value="${composition.fps}"><small>fps</small></label><label>Длительность<input id="compDuration" type="number" min="1" max="600" step="0.01" value="${composition.duration.toFixed(2)}"><small>сек</small></label></div><footer><button type="button" data-modal-close>Отмена</button><button type="submit" class="dialog-apply">Применить</button></footer></form>`;app.append(modal);modal.querySelectorAll('[data-modal-close]').forEach(button=>button.onclick=()=>modal.remove());modal.onclick=e=>{if(e.target===modal)modal.remove()};modal.querySelector('form').onsubmit=e=>{e.preventDefault();const next={width:Number(modal.querySelector('#compWidth').value),height:Number(modal.querySelector('#compHeight').value),fps:Number(modal.querySelector('#compFps').value),duration:Number(modal.querySelector('#compDuration').value)};if(!Number.isFinite(next.width)||next.width<320||next.width>7680||!Number.isFinite(next.height)||next.height<240||next.height>4320||!Number.isInteger(next.fps)||next.fps<1||next.fps>120||!Number.isFinite(next.duration)||next.duration<1||next.duration>600){toast('Проверьте значения: 320–7680 × 240–4320, 1–120 fps, 1–600 секунд');return}next.width=Math.round(next.width/2)*2;next.height=Math.round(next.height/2)*2;recordHistory();const old=composition;const sx=next.width/old.width,sy=next.height/old.height;clips.forEach(layer=>{if(layer.transform){layer.transform.x*=sx;layer.transform.y*=sy}for(const frame of layer.keyframes?.x||[])frame.value*=sx;for(const frame of layer.keyframes?.y||[])frame.value*=sy});const wasFullWorkArea=Math.abs(workArea.end-old.duration)<1/old.fps;composition=next;workArea={start:Math.min(workArea.start,next.duration),end:wasFullWorkArea?next.duration:Math.min(workArea.end,next.duration)};if(workArea.end-workArea.start<1/next.fps)workArea={start:0,end:next.duration};propDefaults.x=next.width/2;propDefaults.y=next.height/2;seconds=Math.min(seconds,next.duration);modal.remove();draw();toast(`Композиция: ${next.width} × ${next.height} · ${next.fps} fps · ${timeLabel(next.duration)}`)};modal.querySelector('#compWidth').focus()}
function openMarkerEditor(index){
  const marker=markers[index];if(!marker||document.querySelector('.modal-backdrop'))return;
  const modal=document.createElement('div');modal.className='modal-backdrop';modal.innerHTML=`<form class="settings-dialog marker-dialog"><header><div><span class="dialog-kicker">ТАЙМЛАЙН</span><h2>Редактировать маркер</h2></div><button type="button" class="icon-btn" data-modal-close aria-label="Закрыть">×</button></header><div class="rename-body"><label for="markerLabel">Название</label><input id="markerLabel" type="text" maxlength="200" required><label for="markerTime">Время · часы : минуты : секунды : кадры</label><input id="markerTime" type="text" required><small>Кадры: 0–${composition.fps-1} · до ${formatTimecode(composition.duration)}</small></div><footer><button type="button" data-delete-marker>Удалить</button><button type="button" data-modal-close>Отмена</button><button type="submit" class="dialog-apply">Сохранить</button></footer></form>`;
  app.append(modal);const label=modal.querySelector('#markerLabel'),time=modal.querySelector('#markerTime'),originalTime=formatTimecode(marker.time);label.value=marker.label;time.value=originalTime;
  modal.querySelectorAll('[data-modal-close]').forEach(button=>button.onclick=()=>modal.remove());modal.onclick=event=>{if(event.target===modal)modal.remove()};modal.onkeydown=event=>{if(event.key==='Escape'){event.stopPropagation();modal.remove()}};
  label.oninput=()=>label.setCustomValidity('');time.oninput=()=>time.setCustomValidity('');
  modal.querySelector('[data-delete-marker]').onclick=()=>{recordHistory();markers.splice(index,1);modal.remove();draw();toast('Маркер удалён')};
  modal.querySelector('form').onsubmit=event=>{event.preventDefault();const name=label.value.trim(),next=time.value.trim()===originalTime?marker.time:parseTimecode(time.value);
    if(!name){label.setCustomValidity('Введите название маркера');label.reportValidity();return}if(next===null){time.setCustomValidity('Введите допустимый таймкод');time.reportValidity();return}
    modal.remove();if(name!==marker.label||Math.abs(next-marker.time)>1e-9){recordHistory();marker.label=name;marker.time=next;draw();toast('Маркер обновлён')}
  };label.focus();label.select();
}
function addMarker(){recordHistory();markers.push({time:seconds,label:`Маркер ${markers.length+1}`});draw();toast(`Маркер добавлен · ${seconds.toFixed(2)} с`)}
function bindEvents(){
 const c=clips.find(x=>x.id===selected)||clips[0];
 bindPreviewDragging(document.querySelector('.preview-scene'));
 document.querySelectorAll('.ae-menu-trigger').forEach(button=>button.onclick=()=>{const popup=button.nextElementSibling,open=popup.hidden;closeClassicMenus();popup.hidden=!open;button.setAttribute('aria-expanded',String(open))});
 document.querySelectorAll('[data-menu-command]').forEach(button=>button.onclick=()=>{const command=button.dataset.menuCommand;closeClassicMenus();invokeClassicCommand(command)});
 document.querySelectorAll('[data-tool-action]').forEach(button=>button.onclick=()=>{const action=button.dataset.toolAction;if(action==='select'){toast('Выберите слой на таймлайне');return}if(action==='zoom')document.querySelector('#zoomBtn').click();if(action==='text')document.querySelector('#addLayer').click();if(action==='import')document.querySelector('#uploadBtn').click();if(action==='mask'){const mask=document.querySelector('[data-mask-add="rectangle"]');if(mask)mask.click();else toast('Маски доступны для визуальных слоёв')}});
 document.querySelector('#playBtn').onclick=()=>{if(!playing&&(seconds<workArea.start||seconds>=workArea.end)){seconds=workArea.start;updatePlayhead()}playing=!playing;document.querySelector('#playBtn').innerHTML=icon(playing?'pause':'play',14);if(playing)startPlay();else{clearInterval(timer);updatePlayhead()}};
 document.querySelector('#undoBtn').onclick=undo;document.querySelector('#redoBtn').onclick=redo;document.querySelector('#saveProject').onclick=saveProjectFile;document.querySelector('#openProject').onclick=()=>document.querySelector('#projectFile').click();document.querySelector('#projectFile').onchange=e=>{loadProjectFile(e.target.files[0]);e.target.value=''};
 document.querySelector('#timeCurrent').onclick=openGoToTime;document.querySelector('#timeCurrent').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openGoToTime()}};
 document.querySelector('#projectName').ondblclick=renameProject;document.querySelector('#renameProject').onclick=renameProject;document.querySelector('#addMarker').onclick=addMarker;document.querySelector('#previousMarker').onclick=()=>navigateMarker(-1);document.querySelector('#nextMarker').onclick=()=>navigateMarker(1);document.querySelector('#easyEase').onclick=toggleEasyEase;document.querySelector('#workStart').onclick=()=>setWorkAreaEdge('start');document.querySelector('#workEnd').onclick=()=>setWorkAreaEdge('end');document.querySelector('#workReset').onclick=resetWorkArea;
 document.querySelector('#jumpStart').onclick=()=>jumpToWorkArea('start');document.querySelector('#jumpEnd').onclick=()=>jumpToWorkArea('end');
 document.querySelector('#loopToggle').onclick=e=>{loopEnabled=!loopEnabled;e.currentTarget.classList.toggle('active',loopEnabled)};
 document.querySelector('#trimIn').onclick=()=>trimSelectedAtPlayhead('in');document.querySelector('#trimOut').onclick=()=>trimSelectedAtPlayhead('out');
 document.querySelector('#snapToggle').onclick=e=>{snapEnabled=!snapEnabled;e.currentTarget.classList.toggle('active',snapEnabled)};document.querySelector('#keyframeToggle').onclick=e=>{showKeyframes=!showKeyframes;e.currentTarget.classList.toggle('active',showKeyframes);document.querySelectorAll('.keyframes').forEach(x=>x.style.display=showKeyframes?'block':'none')};
 const updateMuteButton=()=>{const button=document.querySelector('#muteToggle'),muted=masterVolume===0;button.innerHTML=icon(muted?'volumeOff':'volume');button.setAttribute('aria-pressed',String(muted));button.setAttribute('aria-label',muted?'Включить звук':'Выключить звук');button.title=muted?'Включить звук':'Выключить звук'};
 document.querySelector('#volumeControl').value=Math.round(masterVolume*100);document.querySelector('#volumeControl').oninput=e=>{masterVolume=Number(e.target.value)/100;if(masterVolume>0)lastAudibleVolume=masterVolume;updateMuteButton();applyPreview()};document.querySelector('#muteToggle').onclick=()=>{if(masterVolume>0){lastAudibleVolume=masterVolume;masterVolume=0}else masterVolume=lastAudibleVolume||.68;document.querySelector('#volumeControl').value=Math.round(masterVolume*100);updateMuteButton();applyPreview()};
 document.querySelector('#fullscreenBtn').onclick=()=>{const target=document.querySelector('#canvasWrap');if(!document.fullscreenElement)target.requestFullscreen?.();else document.exitFullscreen?.()};document.querySelector('#fitBtn').onclick=()=>{viewerZoom=1;document.querySelector('#canvasWrap').style.transform='scale(1)';document.querySelector('#zoomBtn').innerHTML='100% <span>⌄</span>'};
 document.querySelector('#resolution').onclick=e=>{previewQuality=previewQuality===1?.5:previewQuality===.5?.25:1;e.currentTarget.innerHTML=`${previewQuality===1?'Полное разрешение':previewQuality===.5?'Половина':'Четверть'} <span>⌄</span>`;document.querySelector('.preview-scene').style.imageRendering=previewQuality<1?'pixelated':'auto'};
 document.querySelectorAll('.asset-tabs button').forEach((button,index)=>button.onclick=()=>{document.querySelectorAll('.asset-tabs button').forEach(x=>x.classList.remove('active'));button.classList.add('active');const filter=index===1?'video':index===2?'audio':'all';document.querySelectorAll('.asset').forEach((el,i)=>el.style.display=filter==='all'||assets[i]?.type===filter?'flex':'none')});
 document.querySelectorAll('.right-tabs button').forEach((button,index)=>button.addEventListener('click',()=>{if(index===1){const heading=[...document.querySelectorAll('.section-title')].find(x=>x.textContent.includes('ЭФФЕКТЫ'));heading?.scrollIntoView({behavior:'smooth',block:'center'})}}));
 document.querySelector('#stepBack').onclick=()=>{seconds=Math.max(0,seconds-1/composition.fps);updatePlayhead()};document.querySelector('#stepForward').onclick=()=>{seconds=Math.min(composition.duration,seconds+1/composition.fps);updatePlayhead()};
 const trackScroller=document.querySelector('#trackScroller'),trackLabels=document.querySelector('#trackLabels');trackScroller.addEventListener('scroll',()=>{if(trackLabels.scrollTop!==trackScroller.scrollTop)trackLabels.scrollTop=trackScroller.scrollTop});trackLabels.addEventListener('scroll',()=>{if(trackScroller.scrollTop!==trackLabels.scrollTop)trackScroller.scrollTop=trackLabels.scrollTop});trackScroller.addEventListener('click',e=>{if(e.target.closest('.clip,.keyframe-marker'))return;let r=e.currentTarget.getBoundingClientRect(),span=timelineViewportSpan();seconds=Math.max(0,Math.min(composition.duration,e.currentTarget.scrollLeft/r.width*span+(e.clientX-r.left)/r.width*span));updatePlayhead()});
 document.querySelector('#toggleAllProperties').onclick=()=>{const keyed=clips.filter(layer=>trackProperties(layer).length).map(layer=>layer.id);if(!keyed.length){toast('Нет свойств с ключевыми кадрами');return}const allOpen=keyed.every(id=>expandedLayers.includes(id));expandedLayers=allOpen?expandedLayers.filter(id=>!keyed.includes(id)):[...new Set([...expandedLayers,...keyed])];draw();toast(allOpen?'Свойства слоёв свёрнуты':'Свойства слоёв развёрнуты')};
 document.querySelectorAll('[data-select]').forEach(el=>el.onclick=()=>{selectedKeyframe=null;selected=el.dataset.select;draw()});document.querySelectorAll('[data-expand-layer]').forEach(button=>button.onclick=e=>{e.stopPropagation();const id=button.dataset.expandLayer,index=expandedLayers.indexOf(id);if(index>=0)expandedLayers.splice(index,1);else expandedLayers.push(id);draw()});
 document.querySelectorAll('.keyframe-marker').forEach(marker=>{marker.onpointerdown=e=>{e.preventDefault();e.stopPropagation();const clip=clips.find(item=>item.id===(marker.closest('[data-clip]')?.dataset.clip||marker.dataset.keyframeLayer)),key=marker.dataset.keyframeKey,index=Number(marker.dataset.keyframeIndex),frames=clip?.keyframes?.[key],frame=frames?.[index];if(!clip||!frame)return;const selectionChanged=selected!==clip.id;selectedKeyframe={clipId:clip.id,key,index};selected=clip.id;document.querySelectorAll('.keyframe-marker.selected').forEach(item=>item.classList.remove('selected'));marker.classList.add('selected');const originalTime=frame.time,scroller=document.querySelector('#trackScroller'),rect=scroller.getBoundingClientRect(),scale=timelineViewportSpan()/rect.width,others=frames.filter((item,i)=>i!==index),previous=others.filter(item=>item.time<originalTime).reduce((value,item)=>Math.max(value,item.time),-Infinity),next=others.filter(item=>item.time>originalTime).reduce((value,item)=>Math.min(value,item.time),Infinity);let moved=false,recorded=false;const move=ev=>{const delta=(ev.clientX-e.clientX)*scale;if(Math.abs(delta)<1/composition.fps/2)return;if(clip.locked){toast('Слой заблокирован');return}if(!recorded){recordHistory();recorded=true}moved=true;let time=Math.round((originalTime+delta)*composition.fps)/composition.fps;if(previous!==undefined)time=Math.max(time,previous+1/composition.fps);if(next!==undefined)time=Math.min(time,next-1/composition.fps);frame.time=Math.max(0,Math.min(composition.duration,time));marker.style.left=marker.dataset.propertyLane==='true'?`${Math.max(0,Math.min(100,frame.time/timelineSpan()*100))}%`:`${Math.max(0,Math.min(100,(frame.time-clip.start)/Math.max(.01,clip.duration)*100))}%`;marker.title=`${key} · ${formatTimecode(frame.time)}`;applyPreview()};const up=()=>{document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',up);if(moved)draw();else{seconds=originalTime;if(selectionChanged)draw();else updatePlayhead()}};document.addEventListener('pointermove',move);document.addEventListener('pointerup',up,{once:true})};marker.onclick=e=>e.stopPropagation();marker.oncontextmenu=e=>openKeyframeMenu(e,marker);marker.ondblclick=e=>{e.preventDefault();e.stopPropagation();const clip=clips.find(item=>item.id===(marker.closest('[data-clip]')?.dataset.clip||marker.dataset.keyframeLayer)),frames=clip?.keyframes?.[marker.dataset.keyframeKey],index=Number(marker.dataset.keyframeIndex);if(!frames?.[index])return;if(clip.locked){toast('Слой заблокирован');return}recordHistory();frames.splice(index,1);selectedKeyframe=null;draw();toast('Ключевой кадр удалён')}});
 document.querySelectorAll('[data-clip]').forEach(el=>{el.onclick=e=>{e.stopPropagation();if(!window.didDragClip){selectedKeyframe=null;selected=el.dataset.clip;draw()}window.didDragClip=false};el.onpointerdown=e=>{const c=clips.find(x=>x.id===el.dataset.clip);if(!c||c.locked)return;clipDragActive=true;const finishDrag=()=>{clipDragActive=false;document.removeEventListener('pointerup',finishDrag);document.removeEventListener('pointercancel',finishDrag);for(const item of deferredMetadata.splice(0))applySourceMetadata(item.sourceId,item.url,item.duration)};document.addEventListener('pointerup',finishDrag);document.addEventListener('pointercancel',finishDrag);const edge=e.target.closest('[data-trim]')?.dataset.trim;const scroller=document.querySelector('#trackScroller'),scale=timelineViewportSpan()/scroller.getBoundingClientRect().width,startX=e.clientX,origStart=c.start,origDur=c.duration,origOffset=c.sourceOffset||0,origTransitionIn=Number(c.transitions?.inOffset)||0,origTransitionOut=Number(c.transitions?.outOffset)||0,originalKeys=Object.values(c.keyframes||{}).flat().map(frame=>({frame,time:frame.time}));let recorded=false;el.setPointerCapture(e.pointerId);const move=ev=>{const delta=(ev.clientX-startX)*scale;if(Math.abs(delta)<=.04)return;window.didDragClip=true;if(!recorded){recordHistory();recorded=true}if(edge)c.autoDuration=false;if(edge==='left'){const end=origStart+origDur,minLength=Math.min(.2,origDur);c.start=Math.max((c.url||c.sourceId)&&['video','audio'].includes(c.type)?Math.max(0,origStart-origOffset):0,Math.min(end-minLength,snapTime(origStart+delta,c.id)));if((c.url||c.sourceId)&&['video','audio'].includes(c.type))c.sourceOffset=origOffset+c.start-origStart;c.duration=end-c.start;if(c.transitions)c.transitions.inOffset=Math.max(0,origTransitionIn+c.start-origStart)}else if(edge==='right'){const end=snapTime(origStart+origDur+delta,c.id),available=Number.isFinite(c.sourceDuration)?Math.max(0,c.sourceDuration-(c.sourceOffset||0)):Infinity,maxDuration=Math.max(0,Math.min(composition.duration-c.start,available)),minLength=Math.min(.2,maxDuration);c.duration=Math.max(minLength,Math.min(maxDuration,end-c.start));if(c.transitions)c.transitions.outOffset=Math.max(0,origTransitionOut+origDur-c.duration)}else{c.start=Math.max(0,Math.min(composition.duration-c.duration,snapTime(origStart+delta,c.id)));for(const key of originalKeys)key.frame.time=key.time+c.start-origStart}const span=timelineSpan();el.style.left=`${c.start/span*100}%`;el.style.width=`${c.duration/span*100}%`};const up=()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);if(window.didDragClip){selectedKeyframe=null;selected=c.id;draw()}};el.addEventListener('pointermove',move);el.addEventListener('pointerup',up,{once:true});el.addEventListener('pointercancel',up,{once:true})}});
 document.querySelector('#trackScroller').ondragover=e=>e.preventDefault();document.querySelector('#trackScroller').ondrop=e=>{e.preventDefault();const files=[...e.dataTransfer.files],asset=e.dataTransfer.getData('asset');if(!files.length&&asset==='')return;const i=Number(asset);if(!files.length&&!Number.isInteger(i))return;const rect=e.currentTarget.getBoundingClientRect();const span=timelineViewportSpan();seconds=Math.max(0,Math.min(composition.duration-.2,e.currentTarget.scrollLeft/rect.width*span+(e.clientX-rect.left)/rect.width*span));if(files.length)addFiles(files);else addClip(assets[i])};
 document.querySelector('#uploadBtn').onclick=()=>document.querySelector('#fileInput').click();document.querySelector('#dropzone').onclick=()=>document.querySelector('#fileInput').click();document.querySelector('#dropzone').ondragover=e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault()};document.querySelector('#dropzone').ondrop=e=>{e.preventDefault();if(e.dataTransfer.files.length)addFiles([...e.dataTransfer.files])};document.querySelector('#fileInput').onchange=e=>addFiles([...e.target.files]);
 document.querySelector('#assetSearch').oninput=e=>{const q=e.target.value.toLowerCase();document.querySelectorAll('.asset').forEach(a=>a.style.display=a.textContent.toLowerCase().includes(q)?'flex':'none')};
 document.querySelectorAll('.asset').forEach(el=>{el.ondragstart=e=>{if(assets[el.dataset.asset]?.missing){e.preventDefault();return}e.dataTransfer.setData('asset',el.dataset.asset)};el.ondblclick=()=>{const a=assets[el.dataset.asset];if(a?.missing){el.querySelector('[data-relink-asset]')?.click();return}if(a)addClip(a)};const more=el.querySelector('.asset-more');if(more)more.onclick=e=>{e.stopPropagation();const a=assets[el.dataset.asset];if(a)addClip(a)};const relink=el.querySelector('[data-relink-asset]');if(relink)relink.onclick=e=>{e.stopPropagation();const input=document.querySelector('#relinkInput');input.onchange=()=>{relinkAsset(Number(el.dataset.asset),input.files[0]);input.value=''};input.click()}});
 document.querySelectorAll('.track-label').forEach(el=>el.ondragover=e=>e.preventDefault());
 document.querySelector('#layerUp').onclick=()=>moveSelectedLayer(-1);document.querySelector('#layerDown').onclick=()=>moveSelectedLayer(1);
 document.querySelector('#addLayer').onclick=()=>{recordHistory();const start=Math.min(seconds,Math.max(0,composition.duration-1/composition.fps));const c={id:'text'+Date.now(),name:'Титр · НОВЫЙ ТЕКСТ',text:'НОВЫЙ ТЕКСТ',type:'text',color:'purple',start,duration:Math.min(5,composition.duration-start),thumb:'title'};clips.unshift(c);selectedKeyframe=null;selected=c.id;draw();toast('Текстовый слой добавлен')};
 document.querySelector('#zoomIn').onclick=()=>{timelineZoom=Math.min(1.5,Math.round((timelineZoom+.1)*10)/10);draw()};document.querySelector('#zoomOut').onclick=()=>{timelineZoom=Math.max(.6,Math.round((timelineZoom-.1)*10)/10);draw()};document.querySelector('#zoomBtn').onclick=()=>{viewerZoom=viewerZoom>=1.5?1:Math.round((viewerZoom+.25)*100)/100;document.querySelector('#zoomBtn').innerHTML=`${Math.round(viewerZoom*100)}% <span>⌄</span>`;document.querySelector('#canvasWrap').style.transform=`scale(${viewerZoom})`};document.querySelector('#exportBtn').onclick=exportComposition;
 document.querySelector('#selectedMore').onclick=e=>{e.stopPropagation();let menu=document.querySelector('.layer-menu');if(menu){menu.remove();return}menu=document.createElement('div');menu.className='layer-menu';menu.innerHTML='<button data-layer-action="align-in">Начало к плейхеду · [</button><button data-layer-action="align-out">Конец к плейхеду · ]</button><button data-layer-action="duplicate">Дублировать слой</button><button data-layer-action="delete">Удалить слой</button>';e.currentTarget.closest('.selected-item').append(menu);menu.querySelector('[data-layer-action="align-in"]').onclick=()=>{menu.remove();moveSelectedToPlayhead('in')};menu.querySelector('[data-layer-action="align-out"]').onclick=()=>{menu.remove();moveSelectedToPlayhead('out')};menu.querySelector('[data-layer-action="duplicate"]').onclick=duplicateSelected;menu.querySelector('[data-layer-action="delete"]').onclick=removeSelected};document.querySelectorAll('.right-tabs button').forEach((b,i)=>b.onclick=()=>{if(i===2){openCompositionSettings();return}document.querySelectorAll('.right-tabs button').forEach(x=>x.classList.remove('active'));b.classList.add('active');if(i===1){const heading=[...document.querySelectorAll('.section-title')].find(x=>x.textContent.includes('ЭФФЕКТЫ'));heading?.scrollIntoView({behavior:'smooth',block:'center'})}else document.querySelector('.inspector-scroll')?.scrollTo({top:0,behavior:'smooth'})});
 document.querySelectorAll('.keyframe').forEach(b=>b.onclick=()=>{recordHistory();const props=(b.dataset.key||'text').split(',');for(const key of props){const arr=c.keyframes[key]||(c.keyframes[key]=[]);const i=arr.findIndex(k=>Math.abs(k.time-seconds)<.02);if(i>=0)arr.splice(i,1);else arr.push({time:seconds,value:key==='text'?textAt(c):valueAt(c,key)})}selectedKeyframe=null;draw();toast('Ключевой кадр обновлён · '+seconds.toFixed(2)+' с')});
 document.querySelectorAll('.layer-eye').forEach((b,i)=>b.onclick=e=>{e.stopPropagation();const c=clips[i];recordHistory();c.visible=c.visible===false?true:false;b.classList.toggle('off');applyPreview();document.querySelector(`[data-clip="${c.id}"]`)?.classList.toggle('hidden-clip',c.visible===false)}); document.querySelectorAll('.layer-lock').forEach((b,i)=>b.onclick=e=>{e.stopPropagation();const c=clips[i];recordHistory();c.locked=!c.locked;draw();toast(c.locked?'Слой заблокирован':'Слой разблокирован')});document.querySelectorAll('[data-solo-layer]').forEach(button=>button.onclick=e=>{e.stopPropagation();const id=button.dataset.soloLayer,index=soloLayers.indexOf(id);recordHistory();if(index>=0)soloLayers.splice(index,1);else soloLayers.push(id);draw();toast(soloLayers.includes(id)?'Слой изолирован':'Изоляция снята')});
 document.querySelectorAll('.add-effect').forEach(b=>b.onclick=()=>{const section=b.closest('.prop-section');let menu=section.querySelector('.effect-menu');if(menu){menu.remove();return}menu=document.createElement('div');menu.className='effect-menu';menu.innerHTML=['Плёночное зерно','Размытие','Цветовой тон','Яркость','Контраст','Насыщенность','Чёрно-белый','Сепия'].map((name,i)=>`<button data-effect-name="${name}"><span>${['✳','◌','◉','☼','◐','◉','◑','◒'][i]}</span>${name}<i>+</i></button>`).join('');section.append(menu);menu.querySelectorAll('[data-effect-name]').forEach(item=>item.onclick=()=>{recordHistory();c.effects=c.effects||[];c.effects.push({name:item.dataset.effectName,amount:35});draw();toast(`Эффект «${item.dataset.effectName}» добавлен`)})});document.querySelectorAll('[data-effect-move]').forEach(button=>button.onclick=()=>{const [index,delta]=button.dataset.effectMove.split(':').map(Number),next=index+delta;if(next<0||next>=c.effects.length)return;recordHistory();[c.effects[index],c.effects[next]]=[c.effects[next],c.effects[index]];draw()});document.querySelectorAll('[data-effect-toggle]').forEach(button=>button.onclick=()=>{recordHistory();const effect=c.effects[Number(button.dataset.effectToggle)];effect.enabled=effect.enabled===false;draw()});document.querySelectorAll('[data-effect-range]').forEach(input=>input.oninput=()=>{recordHistory();const fx=c.effects[Number(input.dataset.effectRange)];fx.amount=Number(input.value);input.parentElement.querySelector('output').value=fx.amount;applyPreview()});document.querySelectorAll('[data-effect-remove]').forEach(button=>button.onclick=()=>{recordHistory();c.effects.splice(Number(button.dataset.effectRemove),1);draw()});document.querySelectorAll('.reset').forEach(b=>b.onclick=()=>{recordHistory();c.transform={...propDefaults};c.keyframes={};selectedKeyframe=null;draw();toast('Трансформация сброшена')});document.querySelector('#blendSelect').onclick=()=>{recordHistory();const modes=['Обычный','Экран','Умножение','Перекрытие'];c.blendMode=modes[(modes.indexOf(c.blendMode||'Обычный')+1)%modes.length];draw()};
}
function updateZoom(){const zl=document.querySelector('#zoomLevel');if(zl)zl.style.width=`${(timelineZoom-.6)/.9*100}%`;const zb=document.querySelector('#zoomBtn');if(zb)zb.innerHTML=`${Math.round(viewerZoom*100)}% <span>⌄</span>`}
const audioNodes=new WeakMap();let sharedAudioContext=null,timer;
function startPlay(){
  clearInterval(timer);let lastTime=performance.now();updatePlayhead();
  timer=setInterval(()=>{
    if(!playing){clearInterval(timer);return}
    const now=performance.now();seconds+=Math.max(0,now-lastTime)/1000;lastTime=now;
    if(seconds>=workArea.end){
      if(loopEnabled){const span=workArea.end-workArea.start;seconds=workArea.start+(seconds-workArea.start)%span}
      else{seconds=workArea.end;playing=false;clearInterval(timer);const button=document.querySelector('#playBtn');if(button)button.innerHTML=icon('play',14)}
    }
    updatePlayhead();
  },1000/composition.fps);
}
function snapTime(time,ignore){let result=time;if(!snapEnabled)return result;result=Math.round(result*composition.fps)/composition.fps;const points=[0,...clips.filter(c=>c.id!==ignore).flatMap(c=>[c.start,c.start+c.duration])];const nearest=points.reduce((a,b)=>Math.abs(b-time)<Math.abs(a-time)?b:a,points[0]);if(Math.abs(nearest-time)<.12)result=nearest;return result}
function addFiles(files){if(!files.length)return;recordHistory();for(const f of files){let type=f.type.startsWith('audio')?'audio':f.type.startsWith('image')?'image':'video';let url=URL.createObjectURL(f);let a={sourceId:`source-${Date.now()}-${Math.random().toString(36).slice(2)}`,sourceName:f.name,byteSize:f.size,mimeType:f.type,name:f.name,type,color:type==='audio'?'blue':type==='image'?'purple':'teal',size:type==='image'?'Изображение':'Загрузка…',thumb:type==='audio'?'wave':'film',url};assets.unshift(a);const start=Math.min(seconds,Math.max(0,composition.duration-1/composition.fps));let c={...a,id:'clip'+Date.now()+Math.random(),duration:Math.min(8,composition.duration-start),start,autoDuration:type!=='image'};if(type==='audio'){c.media=new Audio(url);c.media.preload='metadata';c.media.volume=.55}clips.unshift(c);selectedKeyframe=null;selected=c.id}draw();toast(`${files.length} ${files.length===1?'файл добавлен':'файла добавлено'} в проект`)}
function addClip(a){if(!a||a.missing){toast('Сначала подключите исходный файл');return}recordHistory();const start=Math.min(seconds,Math.max(0,composition.duration-1/composition.fps)),known=Number.isFinite(a.sourceDuration)&&a.sourceDuration>0;const c={...a,id:'clip'+Date.now()+Math.random(),duration:Math.min(known?a.sourceDuration:8,composition.duration-start),start,autoDuration:!known&&!!a.url&&['audio','video'].includes(a.type)};if(a.type==='audio'&&a.url){c.media=new Audio(a.url);c.media.preload='metadata';c.media.volume=.55}clips.unshift(c);selectedKeyframe=null;selected=c.id;draw();toast('Клип добавлен на таймлайн')}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.ae-menu'))closeClassicMenus()});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('.ae-menu-popup:not([hidden])')){closeClassicMenus();return}if(exportSession){e.preventDefault();if(e.key==='Escape')exportSession.cancel();return}if(document.querySelector('.modal-backdrop'))return;if(e.target.matches('input,textarea,select,[contenteditable="true"]'))return;if((e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey&&!document.querySelector('.modal-backdrop')&&['c','v'].includes(e.key.toLowerCase())){if(e.key.toLowerCase()==='c'&&window.getSelection()?.toString())return;e.preventDefault();e.key.toLowerCase()==='c'?(selectedKeyframe?copySelectedKeyframe():copySelectedLayer()):(clipboardKind==='keyframe'?pasteKeyframe():pasteLayer());return}if((e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='g'&&!document.querySelector('.modal-backdrop')){e.preventDefault();openGoToTime();return}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo();return}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='y'){e.preventDefault();redo();return}if(e.key==='Enter'&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!document.querySelector('.modal-backdrop')&&!document.querySelector('.ae-menu-popup:not([hidden])')&&(e.target===document.body||e.target.matches('.track-label,.clip'))){e.preventDefault();renameSelectedLayer();return}if(!e.altKey&&!e.metaKey&&!e.ctrlKey&&!document.querySelector('.modal-backdrop')&&!document.querySelector('.ae-menu-popup:not([hidden])')&&!selectedKeyframe&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){const layer=clips.find(c=>c.id===selected);if(layer&&['text','image','video'].includes(layer.type)){e.preventDefault();const step=e.shiftKey?10:1;nudgeSelectedLayer((e.key==='ArrowRight'?step:e.key==='ArrowLeft'?-step:0),(e.key==='ArrowDown'?step:e.key==='ArrowUp'?-step:0));return}}if((e.metaKey||e.ctrlKey)&&e.altKey&&(e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();moveSelectedLayer(e.key==='ArrowUp'?-1:1);return}if(e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.getModifierState('AltGraph')&&!document.querySelector('.modal-backdrop')&&(e.code==='BracketLeft'||e.code==='BracketRight'||e.key==='['||e.key===']')){e.preventDefault();trimSelectedAtPlayhead(e.code==='BracketLeft'||e.key==='['?'in':'out');return}if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!document.querySelector('.modal-backdrop')&&(e.code==='BracketLeft'||e.code==='BracketRight'||e.key==='['||e.key===']')){e.preventDefault();moveSelectedToPlayhead(e.code==='BracketLeft'||e.key==='['?'in':'out');return}if(!e.altKey&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!document.querySelector('.modal-backdrop')&&!document.querySelector('.ae-menu-popup:not([hidden])')&&['i','o'].includes(e.key.toLowerCase())){e.preventDefault();jumpToLayerEdge(e.key.toLowerCase()==='i'?'in':'out');return}if(e.key==='F9'){e.preventDefault();toggleEasyEase();return}if(e.key==='Home'){e.preventDefault();jumpToWorkArea('start');return}if(e.key==='End'){e.preventDefault();jumpToWorkArea('end');return}if(e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.getModifierState('AltGraph')&&!document.querySelector('.ae-menu-popup:not([hidden])')&&(e.key==='PageUp'||e.key==='PageDown')){e.preventDefault();navigateMarker(e.key==='PageUp'?-1:1);return}if(e.key==='PageUp'||e.key==='PageDown'){e.preventDefault();seconds=Math.max(0,Math.min(composition.duration,seconds+(e.key==='PageUp'?-1:1)*(e.shiftKey?10:1)/composition.fps));updatePlayhead();return}if(e.key.toLowerCase()==='j'){navigateKeyframe(-1);return}if(e.key.toLowerCase()==='k'){navigateKeyframe(1);return}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='o'){e.preventDefault();document.querySelector('#projectFile').click();return}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='s'){e.preventDefault();saveProjectFile();return}if(e.code==='Space'){e.preventDefault();document.querySelector('#playBtn')?.click();return}if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();if(selectedKeyframe){const {clipId,key,index}=selectedKeyframe,frames=clips.find(c=>c.id===clipId)?.keyframes?.[key];if(frames?.[index]){if(clips.find(c=>c.id===clipId)?.locked){toast('Слой заблокирован');return}recordHistory();frames.splice(index,1);selectedKeyframe=null;draw();toast('Ключевой кадр удалён');return}selectedKeyframe=null}removeSelected();return}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='d'){e.preventDefault();duplicateSelected();return}if(e.key.toLowerCase()==='s'&&!e.metaKey&&!e.ctrlKey){splitSelected();return}if(e.key.toLowerCase()==='b'){setWorkAreaEdge('start');return}if(e.key.toLowerCase()==='n'){setWorkAreaEdge('end');return}if(e.key.toLowerCase()==='m'){addMarker()}});
function removeSelected(){const layer=clips.find(c=>c.id===selected);if(layer?.locked){toast('Слой заблокирован');return}if(clips.some(c=>c.parentId===selected&&c.locked)){toast('Сначала разблокируйте дочерние слои');return}if(clips.length<=1){toast('В композиции должен остаться хотя бы один слой');return}recordHistory();const removed=clips.find(c=>c.id===selected);removed?.media?.pause();clips.filter(c=>c.parentId===removed?.id).forEach(c=>{c.parentId=null});clips=clips.filter(c=>c.id!==selected);expandedLayers=expandedLayers.filter(id=>id!==selected);soloLayers=soloLayers.filter(id=>id!==selected);selected=clips[0].id;draw();toast('Слой удалён · дочерние слои отсоединены')}
function moveSelectedLayer(direction){const index=clips.findIndex(c=>c.id===selected),next=index+direction;if(index<0||next<0||next>=clips.length)return;if(clips[index].locked){toast('Слой заблокирован');return}recordHistory();[clips[index],clips[next]]=[clips[next],clips[index]];draw();toast(direction<0?'Слой перемещён выше':'Слой перемещён ниже')}
function cloneClip(c,id){const copy={...c,id,keyframes:structuredClone(c.keyframes||{}),effects:structuredClone(c.effects||[]),masks:structuredClone(c.masks||[]),transitions:c.transitions?{...c.transitions}:undefined,textStyle:c.textStyle?{...c.textStyle}:undefined,transform:{...(c.transform||propDefaults)}};if(c.media){copy.media=new Audio(c.url);copy.media.preload='metadata';copy.media.volume=c.media.volume}return copy}
// The layer clipboard is deliberately local to this editor session, not the
// operating-system clipboard. Keep a detached snapshot so subsequent edits to
// either the source or a pasted copy cannot mutate the stored layer.
// A single internal clipboard distinguishes layer copies from keyframe copies.
// Keyframe paste targets the same property on the selected layer at the playhead.
function copyKeyframe(clip,key,index){
  const frame=clip?.keyframes?.[key]?.[index];if(!frame){toast('Сначала выберите ключевой кадр');return}
  keyframeClipboard={key,frame:structuredClone(frame)};layerClipboard=null;clipboardKind='keyframe';
  toast(`Скопирован ключевой кадр: ${propertyTitle(key)}`);
}
function copySelectedKeyframe(){
  const selection=selectedKeyframe,clip=clips.find(item=>item.id===selection?.clipId);
  if(!selection||!clip){toast('Сначала выберите ключевой кадр');return}
  copyKeyframe(clip,selection.key,selection.index);
}
function pasteKeyframe(){
  if(clipboardKind!=='keyframe'||!keyframeClipboard){toast('Сначала скопируйте ключевой кадр');return}
  const clip=clips.find(item=>item.id===selected);if(!clip)return;
  if(clip.locked){toast('Слой заблокирован');return}
  const {key,frame}=keyframeClipboard;
  if((key==='text'&&clip.type!=='text')||(key==='audioLevel'&&!['audio','video'].includes(clip.type))||!['x','y','scale','rotation','opacity','audioLevel','text'].includes(key)){toast('Это свойство недоступно для выбранного слоя');return}
  if(playing)document.querySelector('#playBtn').click();
  const frames=clip.keyframes?.[key]||[],tolerance=.5/composition.fps;
  let index=frames.findIndex(item=>Math.abs(item.time-seconds)<tolerance);
  const pasted={...structuredClone(frame),time:seconds};
  if(index>=0&&JSON.stringify(frames[index])===JSON.stringify(pasted)){toast('Ключевой кадр уже находится в этой точке');return}
  recordHistory();clip.keyframes||={};clip.keyframes[key]||=[];
  if(index<0){index=clip.keyframes[key].length;clip.keyframes[key].push(pasted)}else clip.keyframes[key][index]=pasted;
  selectedKeyframe={clipId:clip.id,key,index};draw();toast(`Ключевой кадр вставлен: ${propertyTitle(key)}`);
}
function copySelectedLayer(){
  const layer=clips.find(c=>c.id===selected);if(!layer)return;
  const {media,mediaNode,...data}=layer;layerClipboard=structuredClone(data);keyframeClipboard=null;clipboardKind='layer';
  toast('Слой скопирован');
}
function pasteLayer(){
  if(!layerClipboard){toast('Сначала скопируйте слой');return}
  if(layerClipboard.start<0||layerClipboard.start+layerClipboard.duration>composition.duration+1e-7){toast('Скопированный слой не помещается в композицию');return}
  const asset=layerClipboard.sourceId&&assets.find(a=>a.sourceId===layerClipboard.sourceId);
  if(layerClipboard.sourceId&&!asset){toast('Исходник скопированного слоя отсутствует в проекте');return}
  const layer=structuredClone(layerClipboard);layer.id=`paste-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  layer.name+=' — копия';if(layer.parentId&&!clips.some(c=>c.id===layer.parentId))layer.parentId=null;
  if(asset){
    layer.url=asset.url;layer.missing=!!asset.missing;
    if(Number.isFinite(asset.sourceDuration)){
      layer.sourceDuration=asset.sourceDuration;
      const offset=Math.max(0,Math.min(layer.sourceOffset||0,Math.max(0,asset.sourceDuration-1/composition.fps)));
      layer.sourceOffset=offset;const available=Math.min(asset.sourceDuration-offset,composition.duration-layer.start);
      if(available>0)layer.duration=layer.autoDuration?available:Math.min(layer.duration,available);
      layer.autoDuration=false;
    }else delete layer.sourceDuration;
  }
  if(layer.type==='audio'&&layer.url&&!layer.missing){layer.media=new Audio(layer.url);layer.media.preload='metadata';layer.media.volume=.55}
  recordHistory();const index=clips.findIndex(c=>c.id===selected);clips.splice(index<0?0:index,0,layer);
  selected=layer.id;selectedKeyframe=null;draw();toast('Слой вставлен на исходное время');
}
function duplicateSelected(){const c=clips.find(x=>x.id===selected);if(!c)return;recordHistory();const copy=cloneClip(c,'copy'+Date.now());copy.name=c.name+' — копия';clips.unshift(copy);selectedKeyframe=null;selected=copy.id;draw();toast('Слой дублирован · ⌘D')}
// Align a layer edge without changing its duration or media source offset.
// Its animation travels with it, just as it does when the clip is dragged.
function moveSelectedToPlayhead(edge){
  const clip=clips.find(c=>c.id===selected);if(!clip)return;
  if(clip.locked){toast('Слой заблокирован');return}
  const target=edge==='in'?seconds:seconds-clip.duration,epsilon=1e-7;
  if(target < -epsilon || target+clip.duration>composition.duration+epsilon){toast('Слой не помещается в пределах композиции');return}
  const start=Math.max(0,Math.min(composition.duration-clip.duration,target)),delta=start-clip.start;
  if(Math.abs(delta)<epsilon)return;
  recordHistory();clip.start=start;
  for(const frames of Object.values(clip.keyframes||{}))for(const frame of frames)frame.time+=delta;
  selectedKeyframe=null;draw();toast(edge==='in'?'Начало слоя совмещено с плейхедом':'Конец слоя совмещён с плейхедом');
}
// Adjust only the layer boundary; keyframes stay at composition times and
// sourceOffset tracks the original media frame at the new in-point.
function trimSelectedAtPlayhead(edge){
  const clip=clips.find(c=>c.id===selected);if(!clip)return;
  if(clip.locked){toast('Слой заблокирован');return}
  const oldStart=clip.start,oldEnd=clip.start+clip.duration,offset=clip.sourceOffset||0;
  const hasMedia=!!(clip.url||clip.sourceId)&&['video','audio'].includes(clip.type);
  const minStart=hasMedia?Math.max(0,oldStart-offset):0;
  // Until metadata is known, allow shortening but not speculative extension.
  const maxEnd=hasMedia?(Number.isFinite(clip.sourceDuration)?Math.min(composition.duration,oldStart+clip.sourceDuration-offset):oldEnd):composition.duration;
  const frame=1/composition.fps,epsilon=1e-7;
  if(edge==='in'){
    if(seconds<minStart-epsilon||seconds>oldEnd-frame+epsilon){toast('Плейхед вне допустимых границ начала слоя');return}
    if(Math.abs(seconds-oldStart)<epsilon)return;
    recordHistory();if(clip.transitions)clip.transitions.inOffset=Math.max(0,(Number(clip.transitions.inOffset)||0)+seconds-oldStart);clip.start=seconds;clip.duration=oldEnd-seconds;if(hasMedia)clip.sourceOffset=Math.max(0,offset+seconds-oldStart);
  }else{
    if(seconds<oldStart+frame-epsilon||seconds>maxEnd+epsilon){toast('Плейхед вне допустимых границ конца слоя');return}
    if(Math.abs(seconds-oldEnd)<epsilon)return;
    recordHistory();if(clip.transitions)clip.transitions.outOffset=Math.max(0,(Number(clip.transitions.outOffset)||0)+oldEnd-seconds);clip.duration=seconds-oldStart;
  }
  clip.autoDuration=false;selectedKeyframe=null;draw();toast(edge==='in'?'Начало слоя установлено по плейхеду':'Конец слоя установлен по плейхеду');
}
function splitSelected(){const c=clips.find(x=>x.id===selected);if(c?.locked){toast('Слой заблокирован');return}if(!c||seconds<=c.start+.1||seconds>=c.start+c.duration-.1){toast('Плейхед должен находиться внутри клипа');return}recordHistory();const right=cloneClip(c,'split'+Date.now());if(c.transitions){const leftLength=seconds-c.start,rightLength=c.start+c.duration-seconds;right.transitions.inOffset=(Number(c.transitions.inOffset)||0)+leftLength;c.transitions.outOffset=(Number(c.transitions.outOffset)||0)+rightLength}right.name=c.name+' · 2';right.autoDuration=false;c.autoDuration=false;if((c.url||c.sourceId)&&['video','audio'].includes(c.type))right.sourceOffset=(c.sourceOffset||0)+seconds-c.start;right.duration=c.start+c.duration-seconds;right.start=seconds;c.duration=seconds-c.start;clips.splice(clips.indexOf(c),0,right);selectedKeyframe=null;selected=right.id;draw();toast('Клип разделён в точке воспроизведения · S')}

draw();
