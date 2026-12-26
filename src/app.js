import {SHARPS,FLATS,TUNINGS,SCALES,CHORDS,mod,noteName,diatonicTriads,chordVoicings,transposeProgression} from './music.js';
const $=id=>document.getElementById(id);
const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
const svg=(tag,attrs={})=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e};
const keys=SHARPS.map((n,i)=>[String(i),n===FLATS[i]?n:n+' / '+FLATS[i]]);
function options(id,items,value){const el=$(id);el.replaceChildren(...items.map(item=>{const [v,label]=Array.isArray(item)?item:[item,item];return new Option(label,v)}));if(value!==undefined)el.value=value;}
for(const id of ['root','chord-root','from-key','to-key','capo-key'])options(id,keys,({root:0,'chord-root':0,'from-key':7,'to-key':9,'capo-key':9})[id]);
options('scale',Object.keys(SCALES),'Major');options('tuning',Object.keys(TUNINGS),'Standard');
options('chord-quality',Object.keys(CHORDS),'Major');options('capo-fret',Array.from({length:13},(_,i)=>String(i)),'2');
const pages={
  fretboard:['Learn the neck.','See how notes, scales and chords fit together across the guitar.'],
  chords:['Know your chords.','Explore chord construction and learn different ways to play each shape.'],
  transpose:['Play in any key.','Prepare chord charts and capo positions for rehearsals, worship and live performances.'],
  practice:['Make progress.','Build fretboard knowledge, steady timing and a consistent practice habit.']
};
let currentPage='';
function route(){
  let page=location.hash.slice(1);if(!pages[page])page='fretboard';
  if(currentPage==='practice'&&page!=='practice')stopMetronome();
  currentPage=page;
  document.querySelectorAll('[data-page]').forEach(e=>e.hidden=e.id!==page);
  document.querySelectorAll('[data-nav]').forEach(e=>e.dataset.nav===page?e.setAttribute('aria-current','page'):e.removeAttribute('aria-current'));
  $('page-title').textContent=pages[page][0];$('page-description').textContent=pages[page][1];
  document.title='Fretflow — '+pages[page][0];
}
window.addEventListener('hashchange',route);
let selected=null;
const useFlats=id=>$(id).value==='flats';
function cards(target,notes,degrees){
  target.replaceChildren(...notes.map((n,i)=>{const card=node('div','note-card');card.append(node('strong','',n),node('span','',degrees[i]));return card}));
}
function renderBoard(){
  const root=Number($('root').value),scale=$('scale').value,frets=Number($('frets').value),tuning=TUNINGS[$('tuning').value],flats=useFlats('accidentals'),labels=$('labels').value;
  const {offsets,degrees}=SCALES[scale], board=$('board');
  board.className='board';board.style.setProperty('--columns',frets+1);board.replaceChildren();
  board.append(node('span','fret-num',''));
  for(let f=0;f<=frets;f++)board.append(node('span','fret-num',f===0?'OPEN':f));
  for(let r=0;r<6;r++){
    const string=5-r,open=tuning[string];
    board.append(node('span','string-name',noteName(open,flats)));
    for(let f=0;f<=frets;f++){
      const note=mod(open+f),interval=mod(note-root),idx=offsets.indexOf(interval),name=noteName(note,flats);
      const button=node('button','fret-cell');
      button.type='button';button.dataset.fret=f;button.dataset.row=r;
      button.style.setProperty('--string-thickness',(0.7+r*0.24)+'px');
      button.setAttribute('aria-label',noteName(open,flats)+' string '+(r+1)+', fret '+f+', '+name+(idx>=0?', scale degree '+degrees[idx]:''));
      button.setAttribute('aria-pressed',String(selected?.string===string&&selected?.fret===f));
      if(selected?.string===string&&selected?.fret===f)button.classList.add('selected');
      const dot=node('span','note-dot '+(interval===0?'root':idx>=0?'scale':'out'),labels==='none'?'':labels==='degrees'?(idx>=0?degrees[idx]:'·'):name);
      button.append(dot);
      button.addEventListener('click',()=>{selected={string,fret:f};refreshSelected();});
      board.append(button);
    }
  }
  board.append(node('span','fret-num',''));
  for(let f=0;f<=frets;f++)board.append(node('span','fret-num marker',f===12?'••':[3,5,7,9,15,17,19,21].includes(f)?'•':''));
  $('scale-heading').textContent=noteName(root,flats)+' '+scale.toLowerCase()+' scale';
  cards($('scale-notes'),offsets.map(i=>noteName(root+i,flats)),degrees);
  const triads=diatonicTriads(root,scale,flats),harmony=$('harmony');harmony.replaceChildren();
  $('harmony-description').textContent=triads.length?'Build a triad on each scale degree. Select a chord to see its shapes.':'Diatonic triads are shown for seven-note scales.';
  for(const triad of triads){
    const b=node('button','',triad.name);b.append(node('small','',triad.degree));
    b.addEventListener('click',()=>{
      $('chord-root').value=triad.root;$('chord-quality').value=({major:'Major',minor:'Minor',dim:'Diminished',aug:'Augmented'})[triad.quality];
      $('chord-accidentals').value=$('accidentals').value;renderChords();location.hash='chords';
    });harmony.append(b);
  }
  refreshSelected();
}
function refreshSelected(){
  const root=Number($('root').value),tuning=TUNINGS[$('tuning').value],{offsets,degrees}=SCALES[$('scale').value];const flats=useFlats('accidentals');
  if(selected&&selected.fret>Number($('frets').value))selected=null;
  document.querySelectorAll('.fret-cell').forEach(b=>{const yes=!!selected&&Number(b.dataset.row)===5-selected.string&&Number(b.dataset.fret)===selected.fret;b.classList.toggle('selected',yes);b.setAttribute('aria-pressed',String(yes));});
  if(!selected){$('selected-note').textContent='Select a note on the fretboard to explore it.';return}
  const midi=tuning[selected.string]+selected.fret, note=noteName(midi,flats),idx=offsets.indexOf(mod(midi-root));
  $('selected-note').textContent=note+String(Math.floor(midi/12)-1)+' · String '+(6-selected.string)+' ('+noteName(tuning[selected.string],flats)+') · Fret '+selected.fret+' · '+(idx<0?'Outside selected scale':'Scale degree '+degrees[idx]);
}
for(const id of ['root','scale','tuning','frets','labels','accidentals'])$(id).addEventListener('change',renderBoard);
$('clear-note').addEventListener('click',()=>{selected=null;refreshSelected()});
function chordDiagram(frets,flats,title){
  const positive=frets.filter(f=>f>0);const base=Math.max(1,Math.min(...positive));const max=Math.max(...positive);
  const start=base<=2&&max<=5?1:base;const rows=Math.max(5,max-start+1);
  const d=svg('svg',{viewBox:'0 0 180 '+(45+rows*24),role:'img','aria-label':title+', low to high frets '+frets.map(f=>f<0?'muted':f).join(', ')});
  const x=i=>30+i*24,y=j=>22+j*24;
  for(let i=0;i<6;i++)d.append(svg('line',{x1:x(i),x2:x(i),y1:y(0),y2:y(rows),stroke:'#92a78e','stroke-width':1}));
  for(let j=0;j<=rows;j++)d.append(svg('line',{x1:x(0),x2:x(5),y1:y(j),y2:y(j),stroke:'#92a78e','stroke-width':j===0&&start===1?4:1}));
  const label=(x,y,text,color='#d0dbce')=>{const t=svg('text',{x,y,'text-anchor':'middle','font-size':11,fill:color,'font-family':'system-ui,sans-serif','font-weight':'700'});t.textContent=text;return t};
  if(start>1)d.append(label(15,38,start+'fr'));
  frets.forEach((f,i)=>{if(f<=0)d.append(label(x(i),13,f===0?'O':'×',f===0?'#b9ef72':'#a7b9ab'));else d.append(svg('circle',{cx:x(i),cy:y(f-start+.5),r:8,fill:'#b9ef72'}));d.append(label(x(i),y(rows)+16,noteName(TUNINGS.Standard[i],flats)));});
  return d;
}
function renderChords(){
  const root=Number($('chord-root').value),quality=$('chord-quality').value,flats=useFlats('chord-accidentals'),chord=CHORDS[quality],name=noteName(root,flats)+chord.suffix;
  $('chord-name').textContent=name+' · '+quality;cards($('chord-tones'),chord.intervals.map(i=>noteName(root+i,flats)),chord.degrees);
  $('voicings').replaceChildren(...chordVoicings(root,quality).map(v=>{const card=node('article','voicing');card.append(node('h4','',v.label),chordDiagram(v.frets,flats,name+' '+v.label),node('code','',v.frets.map(f=>f<0?'×':f).join(' · ')));return card}));
}
for(const id of ['chord-root','chord-quality','chord-accidentals'])$(id).addEventListener('change',renderChords);
function renderTranspose(){
  const from=Number($('from-key').value),to=Number($('to-key').value),mode=$('transpose-spelling').value,n=mod(to-from),short=n>6?n-12:n;
  const flats=mode==='flats'||(mode==='auto'&&[1,3,5,8,10].includes(to));
  $('transposed').value=transposeProgression($('progression').value,short,flats);
  $('transpose-info').textContent=(short===0?'Same key':(short>0?'Up ':'Down ')+Math.abs(short)+' semitone'+(Math.abs(short)===1?'':'s'))+' · '+noteName(from,flats)+' → '+noteName(to,flats);
}
for(const id of ['from-key','to-key','transpose-spelling'])$(id).addEventListener('change',renderTranspose);
$('progression').addEventListener('input',renderTranspose);
$('copy').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText($('transposed').value);$('transpose-info').textContent='Copied transposed chords.'}catch{$('transposed').focus();$('transposed').select();$('transpose-info').textContent='Select and copy the output manually.'}
});
$('download').addEventListener('click',()=>{
  const blob=new Blob([$('transposed').value],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=node('a');a.href=url;a.download='fretflow-'+noteName(Number($('to-key').value)).replace('#','-sharp')+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
function renderCapo(){
  const key=Number($('capo-key').value),fret=Number($('capo-fret').value),flats=useFlats('capo-spelling');
  $('capo-output').textContent='Play '+noteName(key-fret,flats)+' chord shapes with '+(fret===0?'no capo':'a capo on fret '+fret)+' to sound in '+noteName(key,flats)+'.';
}
for(const id of ['capo-key','capo-fret','capo-spelling'])$(id).addEventListener('change',renderCapo);
let question,answerCount=0,correctCount=0,answered=false;
function newQuestion(){
  const max=Number($('quiz-range').value);let string,fret;
  do{string=Math.floor(Math.random()*6);fret=Math.floor(Math.random()*(max+1));}while(question&&question.string===string&&question.fret===fret);
  question={string,fret,note:mod(TUNINGS.Standard[string]+fret)};answered=false;
  $('question').textContent='String '+(6-string)+' ('+noteName(TUNINGS.Standard[string])+'), fret '+fret;
  $('feedback').textContent='Choose the correct note.';$('next-question').disabled=true;
  $('answers').replaceChildren(...SHARPS.map((name,i)=>{const b=node('button','',name);b.type='button';b.dataset.note=i;b.addEventListener('click',()=>submitAnswer(i));return b}));
}
function submitAnswer(guess){
  if(answered)return;answered=true;answerCount++;const good=guess===question.note;if(good)correctCount++;
  $('feedback').textContent=good?'Correct! '+noteName(question.note)+' is right.':'Not quite — the note is '+noteName(question.note)+'.';
  $('score').textContent=correctCount+' correct · '+answerCount+' answered';
  [...$('answers').children].forEach(b=>{const n=Number(b.dataset.note);b.disabled=true;if(n===question.note)b.classList.add('correct');else if(n===guess)b.classList.add('wrong')});
  $('next-question').disabled=false;$('next-question').focus();
}
$('next-question').addEventListener('click',newQuestion);$('quiz-range').addEventListener('change',newQuestion);
let audioCtx=null,timer=null,running=false,beat=0,nextTime=0;const visualTimers=new Set();const voices=new Set();
function renderLights(){const count=Number($('beats').value);$('beat-lights').replaceChildren(...Array.from({length:count},()=>node('span','beat-light')))}
function pulse(index){[...$('beat-lights').children].forEach((e,i)=>e.classList.toggle('active',i===index))}
function soundTick(time,index){
  if(!audioCtx||$('click-sound').value==='off')return;
  const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.frequency.value=index===0?1050:760;
  gain.gain.setValueAtTime(.13,time);gain.gain.exponentialRampToValueAtTime(.001,time+.045);
  osc.connect(gain).connect(audioCtx.destination);voices.add(osc);osc.onended=()=>{voices.delete(osc);osc.disconnect();gain.disconnect()};osc.start(time);osc.stop(time+.05);
}
function schedule(){
  if(!running||!audioCtx)return;
  const now=audioCtx.currentTime,step=60/Number($('tempo').value);
  // Avoid a burst of overdue clicks after a background tab resumes.
  if(nextTime<now-.15)nextTime=now+.025;
  while(nextTime<now+.11){
    const i=beat%Number($('beats').value);soundTick(Math.max(now,nextTime),i);
    const id=setTimeout(()=>{visualTimers.delete(id);if(running)pulse(i)},Math.max(0,(nextTime-now)*1000));visualTimers.add(id);beat++;nextTime+=step;
  }
}
function stopMetronome(){
  running=false;clearInterval(timer);timer=null;visualTimers.forEach(clearTimeout);visualTimers.clear();for(const osc of voices){try{osc.stop()}catch{}}voices.clear();pulse(-1);
  $('metronome-start').textContent='Start metronome';$('metronome-start').setAttribute('aria-pressed','false');
}
$('metronome-start').addEventListener('click',async()=>{
  if(running){stopMetronome();return}
  try{audioCtx??=new (window.AudioContext||window.webkitAudioContext)();await audioCtx.resume();if(currentPage!=='practice')return;running=true;beat=0;nextTime=audioCtx.currentTime+.04;schedule();timer=setInterval(schedule,25);$('metronome-start').textContent='Stop metronome';$('metronome-start').setAttribute('aria-pressed','true')}
  catch{stopMetronome();$('metronome-start').textContent='Audio unavailable — retry'}
});
$('tempo').addEventListener('input',()=>$('tempo-value').textContent=$('tempo').value);
$('beats').addEventListener('change',()=>{renderLights();beat=0});
window.addEventListener('pagehide',stopMetronome);
const storageKey='fretflow-practice-v1';
let log=[];
try{const data=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(data))log=data.filter(x=>typeof x?.focus==='string'&&Number.isInteger(x.minutes)&&x.minutes>0&&typeof x.date==='string')}catch{}
function persistLog(){try{localStorage.setItem(storageKey,JSON.stringify(log));return true}catch{return false}}
function renderLog(storageOk=true){
  const total=log.reduce((t,x)=>t+x.minutes,0);
  $('log-summary').textContent=log.length+' session'+(log.length===1?'':'s')+' · '+total+' minute'+(total===1?'':'s')+' practiced'+(storageOk?'':' · Unable to save on this device');
  $('practice-log').replaceChildren();if(!log.length){$('practice-log').append(node('li','empty','No practice sessions yet.'));return}
  log.forEach((item,index)=>{const li=node('li','');const strong=node('strong','',item.focus);const info=node('span','',item.minutes+' min · '+item.date);const btn=node('button','secondary','Remove');btn.setAttribute('aria-label','Remove '+item.focus+' session');btn.addEventListener('click',()=>{log.splice(index,1);renderLog(persistLog())});li.append(strong,info,btn);$('practice-log').append(li)});
}
$('practice-form').addEventListener('submit',e=>{
  e.preventDefault();const focus=$('focus').value.trim(),minutes=Number($('minutes').value);if(!focus||!Number.isInteger(minutes)||minutes<1||minutes>600)return;
  log.unshift({focus,minutes,date:new Date().toLocaleDateString()});$('focus').value='';renderLog(persistLog());$('focus').focus();
});
renderBoard();renderChords();renderTranspose();renderCapo();newQuestion();renderLights();renderLog();route();
