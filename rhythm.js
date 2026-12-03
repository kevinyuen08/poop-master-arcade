'use strict';
const $=id=>document.getElementById(id), cab=$('cab');
const info={tap:['●','點一下！','符號入黃圈就點。'],mash:['»','連按！','喺呢拍連點四下。'],hold:['━','撳住！','撳住填滿氣槽。'],short:['♪','短聲！','「嗯」一聲，跟住收聲。'],long:['━','長聲！','「嗯——」到氣槽填滿。'],rest:['×','收住！','呢一拍唔好撳，唔好出聲。']};
const songs=[
 ['屋企廁所','coil',88,36,[[4,'tap'],[6,'tap'],[8,'tap'],[10,'hold'],[14,'tap'],[16,'tap'],[18,'mash'],[22,'tap'],[24,'hold'],[28,'tap'],[30,'tap'],[33,'mash']]],
 ['學校小息','burger',98,40,[[4,'tap'],[5,'tap'],[7,'tap'],[8,'tap'],[10,'hold'],[14,'tap'],[15,'tap'],[17,'mash'],[21,'tap'],[22,'tap'],[25,'hold'],[29,'tap'],[30,'tap'],[33,'mash'],[37,'tap']]],
 ['茶餐廳忙到癲','burger',108,44,[[4,'tap'],[6,'mash'],[10,'tap'],[11,'tap'],[13,'mash'],[17,'hold'],[21,'tap'],[22,'tap'],[24,'mash'],[28,'mash'],[32,'hold'],[36,'tap'],[37,'tap'],[39,'mash']]],
 ['遊樂場長氣王','tower',108,44,[[4,'hold'],[8,'tap'],[10,'hold'],[14,'tap'],[15,'tap'],[17,'hold'],[21,'mash'],[25,'hold'],[29,'tap'],[30,'tap'],[32,'hold'],[36,'tap'],[38,'hold']]],
 ['鬼屋唔好出聲','coil',115,48,[[4,'tap'],[6,'rest'],[8,'tap'],[9,'tap'],[11,'hold'],[15,'rest'],[17,'mash'],[21,'tap'],[22,'tap'],[24,'rest'],[26,'hold'],[30,'tap'],[32,'rest'],[34,'mash'],[38,'rest'],[40,'tap'],[42,'hold']]],
 ['太空站終極挑戰','tower',128,56,[[4,'tap'],[5,'tap'],[6,'tap'],[8,'mash'],[12,'hold'],[16,'rest'],[18,'tap'],[19,'tap'],[21,'hold'],[25,'mash'],[29,'rest'],[31,'tap'],[32,'tap'],[33,'tap'],[35,'hold'],[39,'rest'],[41,'mash'],[45,'tap'],[46,'tap'],[48,'hold'],[52,'mash']]]
];
const palettes=[
 ['#42bfac','#66c8ae','#208b82','<rect x="22" y="57" width="90" height="45" rx="8" fill="#fff0ba"/><path d="M33 70h62M33 82h49" stroke="#59a798" stroke-width="5"/>'],
 ['#eac66e','#edaa65','#b9804b','<circle cx="61" cy="77" r="24" fill="#fff0ba"/><path d="M61 61v17l10 5" fill="none" stroke="#6c473a" stroke-width="3"/>'],
 ['#f18ab8','#dd997e','#b35478','<path d="M24 64h105v43H24z" fill="#ffdf76"/><path d="M38 78h72M38 91h42" stroke="#9b3c59" stroke-width="4"/>'],
 ['#8dbce7','#739fc9','#506bb1','<circle cx="67" cy="97" r="33" fill="#f4b9df"/><path d="M67 63v69M34 97h66M43 73l48 48m0-48-48 48" stroke="#5d5ac4" stroke-width="3"/>'],
 ['#8f6ba9','#9370a8','#603c76','<path d="M41 117V76a22 22 0 0 1 44 0v41l-11-9-11 9-11-9z" fill="#e3d9f8"/><circle cx="54" cy="80" r="3"/><circle cx="72" cy="80" r="3"/>'],
 ['#6a88bd','#83a2c5','#425f86','<circle cx="70" cy="93" r="38" fill="#243852" stroke="#f2bc7f" stroke-width="5"/><circle cx="70" cy="91" r="18" fill="#56baae"/><circle cx="91" cy="70" r="3" fill="#fff"/>']
];
const motifs=[[60,64,67,72,69,67,64,62],[65,65,69,72,74,72,69,67],[60,63,67,70,69,67,63,58],[67,71,74,79,76,81,74,71],[57,60,63,69,68,63,60,56],[64,67,71,76,74,79,71,83]];
let chain=0,totalPieces=0,longest=0,stageBest=0,expert=false,practice=-1,fade=0,beginWith=0;
const holdMs=()=>i===3||i===5?1060:900, voiceMs=()=>i===3||i===5?1020:850;
const tapW=()=>expert?175:275, leadW=()=>expert?150:245;
const wave=(x,y,max,w)=>{let d='M'+x+' '+y;for(let a=1;a<=max;a++)d+=' q '+(a%2?w:-w)+' -6 0 -11';return d;};
const art=(d,label,x=0,y=0)=>'<path class="route" d="'+d+'"/><path class="route2" d="'+d+'"/><path class="route3" d="'+d+'"/>'+(label?'<text class="rlabel" x="'+x+'" y="'+y+'" text-anchor="middle">'+label+'</text>':'');
let en=false;try{en=localStorage.getItem('laise-lang')==='en'}catch{}
const words={"開打":"Play now","粒粒":"Pellets","花卷":"Swirl","長條":"Long curl","點一下！": "Tap!", "符號入黃圈就點。": "Tap as the cue enters the yellow ring.", "連按！": "Mash!", "喺呢拍連點四下。": "Tap four times before the cue ends.", "撳住！": "Hold!", "撳住填滿氣槽。": "Hold until the gauge fills.", "短聲！": "Short hum!", "「嗯」一聲，跟住收聲。": "Hum briefly, then stop.", "長聲！": "Long hum!", "「嗯——」到氣槽填滿。": "Hum until the gauge fills.", "收住！": "Wait!", "呢一拍唔好撳，唔好出聲。": "Stay quiet. Do not tap.", "屋企廁所": "Home Bathroom", "學校小息": "School Break", "茶餐廳忙到癲": "Café Rush", "遊樂場長氣王": "Fairground Marathon", "鬼屋唔好出聲": "Haunted Hush", "太空站終極挑戰": "Space Finale", "叫聲模式只用咪打拍子。只即時測音量，唔錄音、唔上傳。": "Voice mode uses your mic only. Sound levels are checked live, never recorded or uploaded.", "♪ 開啟純叫聲模式": "♪ Enable voice mode", "開始節奏挑戰": "Start rhythm game", "呢個瀏覽器暫時開唔到咪。試吓用 Chrome 或 Safari 開連結。": "This browser cannot access the mic. Try Chrome or Safari.", "等緊咪高峰權限…": "Waiting for microphone permission…", "♪ 關閉叫聲模式": "♪ Turn off voice mode", "校準中，靜一靜先…": "Calibrating. Stay quiet for a moment…", "未開到咪。想玩叫聲版，請先允許咪高峰。": "Microphone access was blocked. Allow it to play voice mode.", "咪已關閉。想繼續叫聲挑戰，請重新開咪。": "The mic was turned off. Enable it to play voice mode again.", "開始純叫聲挑戰": "Start voice challenge", "咪已開：♪「嗯」一下，━「嗯——」一長聲。": "Mic ready: ♪ short hum, ━ long hum.", "長聲中咗！": "Long hum hit!", "短聲中咗！": "Short hum hit!", "跟我個拍子！": "Follow my beat!", "便便節奏大師！": "Rhythm Master!", "一條過都幾長喎！": "That was one long run!", "再嚟多首歌？": "One more song?", "返封面開咪再玩": "Back to title to play with mic", "再玩一局": "Play again", "忍得好！連段保住": "Nice restraint! Streak saved.", "中拍！": "On beat!", "仲未斷呀！": "Still going!", "嘘……": "Shh…", "正中！": "Perfect!", "谷住先！": "Keep it going!", "走拍喇！": "Missed the beat!", "咔！斷咗！": "Snap!", "下一拍再嚟！": "Try the next beat!", "再中一拍，同一條會再長。": "Hit the next beat to grow the same piece.", "睇住截低嗰條彈上評分台。": "Watch that piece land on the stand.", "預備！": "Get ready!", "等下一拍…": "Wait for the next beat…", "♪ 短聲、━ 長聲。唔好一路嗌，等符號入黃圈。": "♪ Short, ━ long. Wait for the cue to enter the ring.", "符號入黃圈嗰刻，跟住做。": "Follow each cue when it enters the ring.", "結算緊…": "Tallying…", "下一關會自己開始。": "Next level starts automatically.", "暫停咗": "Paused", "輕觸畫面繼續。": "Tap anywhere to continue.", "開聲效": "Unmute", "關聲效": "Mute"};
function tr(s){
 if(!en)return s;
 if(words[s])return words[s];
 for(const [pattern,to] of [
  [/^連中 (\d+)$/,'Streak $1'],[/^今條 (\d+) cm$/,'Now $1 cm'],[/^本機最高 (\d+) 分$/,'Local best: $1'],[/^第 (\d+)／6 關・(\d+) BPM$/,'Level $1/6 · $2 BPM'],[/^第 (\d+) 關完成！$/,'Level $1 complete!'],[/^第 (\d+) 關$/,'Level $1'],[/^(\d+) 分$/,'$1 pts'],[/^續緊 (\d+) cm$/,'Growing $1 cm'],[/^最長 (\d+) cm・共 (\d+) 條・最高 (\d+) 連中$/,'Longest: $1 cm · $2 pieces · Best streak: $3'],[/^一條過！連中 (\d+)$/,'Still going! $1 in a row'],[/^呢拍要忍！截咗 (\d+) cm$/,'Stay quiet! Cut at $1 cm'],[/^呢拍要忍！$/,'That was a rest!'],[/^走拍，截成 (\d+) cm$/,'Missed! Cut at $1 cm'],[/^連按 (\d+)／4$/,'Mash $1/4'],[/^長按 (\d+)%$/,'Hold $1%'],[/^長聲 (\d+)%$/,'Hum $1%']
 ]) if(pattern.test(s))return s.replace(pattern,to);
 const plus=s.match(/^(.+) ＋(\d+) cm$/);return plus?(words[plus[1]]??plus[1])+' +'+plus[2]+' cm':s;
}
function lang(){
 document.documentElement.lang=en?'en':'zh-HK';document.title=en?'Laise Master':'拉屎の達人 | Laise Master';
 document.querySelectorAll('[data-en]').forEach(e=>{if(e.dataset.zh===undefined)e.dataset.zh=e.innerHTML;e.innerHTML=en?e.dataset.en:e.dataset.zh;});
 document.querySelectorAll('[data-en-label]').forEach(e=>{if(e.dataset.zhLabel===undefined)e.dataset.zhLabel=e.getAttribute('aria-label');const a=en?e.dataset.enLabel:e.dataset.zhLabel;e.setAttribute('aria-label',a);if(e.title)e.title=a;});
 $('language').textContent=tr(en?'中文':'EN');$('language').setAttribute('aria-label',en?'切換至繁體中文':'Switch to English');
 $('start').textContent=tr(tr(mic?'開始純叫聲挑戰':'開打'));$('mic').textContent=tr(tr(mic?'♪ 關閉叫聲模式':'♪ 開啟純叫聲模式'));
 $('micstatus').textContent=tr(tr(mic?'咪已開：♪「嗯」一下，━「嗯——」一長聲。':privacy));sound();updateBest();
}

const motionMedia=matchMedia('(prefers-reduced-motion: reduce)'),low=motionMedia.matches, gd='height', svg='http://www.w3.org/2000/svg';
let mode='home',voice=false,i=0,t0=0,beat=0,dur=0,chart=[],next=0,pause=0,
  combo=0,topCombo=0,pile=0,parts=[],local=0,hits=0,notes=0,score=0,effects=[],pointer=null,
  ac=null,mute=false,mic=null,ticket=0,previous=0,judged='',flash=0,best=0,stunt=0;
const privacy='叫聲模式只用咪打拍子。只即時測音量，唔錄音、唔上傳。';
try{mute=localStorage.getItem('wc-club-v1-muted')==='1'}catch{}
const soundtrack={0:{file:'elevator-jazz.mp3',gain:.77},1:{file:'rubber-duck-band.mp3',gain:.75},3:{file:'fairground-rag.mp3',gain:.76},2:{file:'hold-that-poo.mp3',gain:.69},4:{file:'haunted-hush.mp3',gain:.72},5:{file:'fart-chorus.mp3',gain:.75}};
const voiceTracks=Object.fromEntries(songs.map((_,n)=>['v'+n,{file:'voice-beat-'+(n+1)+'.mp3',gain:.94}]));
const pcm={}, pending={}, mix={src:null,bus:null,level:-1,stamp:-1,silent:null,target:null};
const trackBytes=Object.fromEntries(Object.entries(soundtrack).map(([k,v])=>[k,fetch('audio/'+v.file).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)]));
const film=$('coverVideo');
function coverMotion(){
 if(!film)return;
 if(mode!=='home'||$('cover').dataset.screen!=='title'||document.hidden||motionMedia.matches||navigator.connection?.saveData){film.pause();film.classList.remove('playing');return;}
 if(!film.getAttribute('src'))film.src='cover/tower-loop.mp4';
 film.play().catch(()=>{film.classList.remove('playing')});
}
film.addEventListener('playing',()=>{if(mode==='home')film.classList.add('playing');});
motionMedia.addEventListener?.('change',coverMotion);
document.addEventListener('visibilitychange',coverMotion);
function stopTrack(){
 if(mix.src){try{mix.src.stop()}catch{}mix.src.disconnect();mix.bus.disconnect();}
 mix.src=mix.bus=null;mix.level=mix.stamp=-1;mix.silent=mix.target=null;
}
function tryDecode(level){
 const info=soundtrack[level]||voiceTracks[level];if(!info||pending[level]||!ac)return;
 const load=trackBytes[level]||fetch('audio/'+info.file).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
 pending[level]=load.then(b=>b?ac.decodeAudioData(b):null).then(b=>{if(b)pcm[level]=b}).catch(()=>{});
}
function musicTrack(now){
 const key=voice?'v'+i:i, track=voice?voiceTracks[key]:soundtrack[i];
 if(!track)return false;
 if(!pcm[key]){tryDecode(key);return false}
 if(!ac||ac.state!=='running')return false;
 const level=mute?0:track.gain;
 if(mix.level!==key||mix.stamp!==t0){
  stopTrack();
  const src=ac.createBufferSource(),bus=ac.createGain(),bar=32*beat/1000;
  src.buffer=pcm[key];src.loop=true;src.loopEnd=Math.min(bar,src.buffer.duration);
  bus.gain.value=level;src.connect(bus);bus.connect(ac.destination);
  src.start(0,Math.max(0,(now-t0)/1000)%src.loopEnd);
  mix.src=src;mix.bus=bus;mix.level=key;mix.stamp=t0;mix.target=level;mix.silent=mute;
 }else if(level!==mix.target){
  mix.bus.gain.cancelScheduledValues(ac.currentTime);
  if(mute){mix.bus.gain.value=0;mix.bus.gain.setValueAtTime(0,ac.currentTime);}
  else mix.bus.gain.setTargetAtTime(level,ac.currentTime,.022);
  mix.target=level;mix.silent=mute;
 }
 return true;
}
function audio(){try{ac||=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume().catch(()=>{});for(const k in soundtrack)tryDecode(k);}catch{}}
function tone(f,to,len,vol,w='sine'){
 if(mute||!ac||ac.state!=='running')return;
 let o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime;o.type=w;o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(to,s+len);g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(vol,s+.012);g.gain.exponentialRampToValueAtTime(.0001,s+len);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+len+.01);
}
function music(k,scale=1){
 const instrument=(f,to,len,vol,w)=>{if(scale)tone(f,to,len,vol*scale,w)};
 const a=motifs[i], m=a[(k+(k>>3)*(i%3+1))%a.length],hz=q=>440*2**((q-69)/12);
 if(i!==4||k%4!==2)instrument(hz(m),hz(m),[.2,.13,.16,.28,.31,.16][i],.055,['triangle','sine','triangle','sine','triangle','triangle'][i]);
 if(k%2===0)instrument(i===4?77:128,44,.125,.1);
 else if(i!==4)instrument(i===1?1200:775,360,.07,.032,'triangle');
 if((i===3||i===5)&&k%4===0)instrument(hz(m-12),hz(m-12),.29,.045,'triangle');
 if(i===2&&k%4===2)instrument(hz(m+12),hz(m+11),.075,.040);

}
function guideMode(){const v=Boolean(mic);$('touchMoves').hidden=v;$('voiceMoves').hidden=!v;}
function showPanel(p,focus){const guide=p==='guide';$('cover').dataset.screen=p;$('welcome').hidden=guide;$('guide').hidden=!guide;if(!guide&&mic)stopMic();if(focus)(guide?$('guideTitle'):$('enter')).focus({preventScroll:true});coverMotion();}
function stopMic(){
 ticket++;if(mic){mic.source.disconnect();mic.filter.disconnect();mic.stream.getTracks().forEach(x=>x.stop());mic=null;}
 $('mic').disabled=false;$('start').disabled=false;$('mic').setAttribute('aria-pressed','false');$('mic').textContent=tr('♪ 開啟純叫聲模式');$('start').textContent=tr('開打');guideMode();
}
async function openMic(){
 if(mic){stopMic();$('micstatus').textContent=tr(privacy);return}
 if(!navigator.mediaDevices?.getUserMedia){$('micstatus').textContent=tr('呢個瀏覽器暫時開唔到咪。試吓用 Chrome 或 Safari 開連結。');return}
 audio();tryDecode('v'+Math.max(0,+$('level').value));const id=++ticket;$('mic').disabled=true;$('start').disabled=true;$('micstatus').textContent=tr('等緊咪高峰權限…');let stream;
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:false},video:false});
  if(id!==ticket||mode!=='home'){stream.getTracks().forEach(x=>x.stop());return}
  if(ac.state==='suspended')await ac.resume();
  if(id!==ticket||mode!=='home'){stream.getTracks().forEach(x=>x.stop());return}
  const source=ac.createMediaStreamSource(stream),filter=ac.createBiquadFilter(),an=ac.createAnalyser();filter.type='bandpass';filter.frequency.value=800;filter.Q.value=.48;an.fftSize=1024;source.connect(filter);filter.connect(an);
  mic={stream,source,filter,an,buf:new Float32Array(1024),cal:performance.now()+780,quiet:[],ambient:0,th:.034,onset:0,lowAt:0,waiting:false};
  stream.getAudioTracks().forEach(x=>x.addEventListener('ended',()=>{if(mic?.stream===stream)micLost();}));
  $('mic').setAttribute('aria-pressed','true');guideMode();$('mic').textContent=tr('♪ 關閉叫聲模式');$('micstatus').textContent=tr('校準中，靜一靜先…');
 }catch{stream?.getTracks().forEach(x=>x.stop());if(id!==ticket)return;stopMic();$('micstatus').textContent=tr('未開到咪。想玩叫聲版，請先允許咪高峰。');}
 finally{if(id===ticket)$('mic').disabled=false;}
}
function micLost(){showHome();$('micstatus').textContent=tr('咪已關閉。想繼續叫聲挑戰，請重新開咪。');}
function sample(now){
 if(!mic)return;
 mic.an.getFloatTimeDomainData(mic.buf);const rms=Math.sqrt(mic.buf.reduce((a,x)=>a+x*x,0)/mic.buf.length);
 if(mic.cal){
  if(now<mic.cal){mic.quiet.push(rms);return}
  const q=mic.quiet.sort((a,b)=>a-b);
  mic.th=Math.max(.012,Math.min(.16,(q[Math.floor(q.length*.8)]||.002)*2.65+.007));mic.quiet=[];mic.cal=0;
  $('start').disabled=false;$('start').textContent=tr('開始純叫聲挑戰');$('micstatus').textContent=tr('咪已開：♪「嗯」一下，━「嗯——」一長聲。');return;
 }
 if(mode!=='play'||!voice)return;
 const t=now-t0;
 // Estimate room/speaker bleed only away from playable cues; retain the quiet-room calibration.
 const near=chart.some(n=>!n.done&&t>=n.at-435&&t<=n.at+timeout(n));
 if(!near&&!mic.onset){const sample=Math.min(rms,.075);mic.ambient+=(sample-mic.ambient)*(sample<mic.ambient?.028:.010);}
 const threshold=Math.max(mic.th,Math.min(.12,mic.ambient*2.3+.009));
 if(rms>=threshold*(mic.onset?.65:1)){
  mic.lowAt=0;
  if(mic.waiting)return;
  if(!mic.onset){mic.onset=now;mic.cue=chart.filter(n=>!n.done&&t>=n.at-(expert?170:270)&&t<=n.at+(n.type==='rest'?300:(expert?380:540))).sort((a,b)=>Math.abs(t-a.at)-Math.abs(t-b.at))[0];}
  const n=mic.cue;
  if(n?.type==='rest'&&!n.done&&now-mic.onset>=65){miss(n,now,true);mic.waiting=true;}
  if(n?.type==='long'&&!n.done&&now-mic.onset>=voiceMs()){judge(n,now,'長聲中咗！');mic.waiting=true;}
 }else{
  if(!mic.lowAt)mic.lowAt=now;
  if(now-mic.lowAt<47)return;
  const n=mic.cue,len=mic.lowAt-mic.onset;
  if(!mic.waiting&&mic.onset&&n&&!n.done&&n.type==='short'&&len>=65&&len<=480)judge(n,now,'短聲中咗！');
  mic.onset=0;mic.waiting=false;mic.cue=null;
 }
}
function stats(){$('score').textContent=String(score).padStart(3,'0');$('combo').textContent=tr('連中 '+combo);$('combo').classList.toggle('hot',combo>=4);$('pileCount').textContent=tr('今條 '+chain+' cm');}
function updateBest(){try{best=+localStorage.getItem('wc-rhythm-best-'+(voice?'voice':'touch')+'-'+(expert?'expert':'normal')+'-'+practice)||0}catch{}$('coverbest').textContent=tr('本機最高 '+best+' 分');}
function start(){
 voice=Boolean(mic&&!mic.cal);audio();i=0;score=combo=topCombo=pile=hits=notes=chain=totalPieces=longest=0;parts=[];expert=$('difficulty').value==='expert';practice=+$('level').value;i=Math.max(0,practice);beginWith=i;updateBest();
 $('cover').classList.remove('show');$('end').classList.remove('show');
 document.querySelectorAll('.legend span').forEach(e=>e.hidden=voice?e.id!=='voiceLegend':e.id==='voiceLegend');
 $('legendstatus')?.remove();stage(performance.now());if(!document.fullscreenElement&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{});
}
function stage(now){
 stopTrack();
 const [name,,b,n,track]=songs[i];t0=now;beat=60000/b;dur=n*beat;next=0;pause=0;stunt=0;flash=0;local=0;pointer=null;effects=[];chain=0;stageBest=0;fade=0;combo=0;
 if(mic){mic.onset=0;mic.waiting=false;mic.cue=null;}
 $('heap').replaceChildren();$('heap').dataset.length=0;$('flights').replaceChildren();$('liveChain').replaceChildren();
 const [wall,floor,tile,scene]=palettes[i];const room=document.querySelector('.room');room.style.setProperty('--wall',wall);room.style.setProperty('--floor',floor);room.style.setProperty('--tile',tile);$('scenery').innerHTML=i===0?'':scene;$('roomMotion').innerHTML=sideScenes[i];$('shapeTag').textContent='';landed=0;lastCut=0;$('notes').replaceChildren();$('cartoon').replaceChildren();
 $('roundno').textContent=tr('第 '+(i+1)+'／6 關・'+b+' BPM');$('name').textContent=tr(name);
 $('stamps').innerHTML=songs.map((_,j)=>'<i class="stamp '+(i===j?'on':i>j?'past':'')+'">'+(i>j?'✓':j+1)+'</i>').join('');
 $('ghost').style.visibility='hidden';$('piece').style.visibility='hidden';$('bubble').textContent=tr('跟我個拍子！');
 $('arc').style.opacity=.28;
 chart=track.flatMap(([at,k])=>voice&&i===2&&k==='mash'?[[at,'tap'],[at+1,'tap']]:[[at,k]]).map(([at,k])=>{let type=voice?(k==='rest'?'rest':k==='tap'?'short':'long'):k, node=document.createElement('i');node.className='note '+({short:'voice',long:'hold'}[type]||type);node.textContent=info[type][0];$('notes').append(node);return{at:at*beat,type,node,done:false,taps:0,held:null};});
 notes+=chart.length;mode='play';cab.dataset.mode=mode;coverMotion();stats();
}
function finish(){
 stopTrack();
 stopMic();pointer=null;mode='end';cab.dataset.mode=mode;best=Math.max(score,best);try{localStorage.setItem('wc-rhythm-best-'+(voice?'voice':'touch')+'-'+(expert?'expert':'normal')+'-'+practice,best)}catch{}
 $('sum').textContent=tr(score+' 分');$('trophy').textContent=tr(hits/notes>=.84?'便便節奏大師！':hits/notes>=.55?'一條過都幾長喎！':'再嚟多首歌？');
 $('album').innerHTML=parts.map((n,j)=>'<div><img alt="" src="'+songs[beginWith+j][1]+'.webp">'+tr('第 '+(beginWith+j+1)+' 關')+'<br>'+n+' cm</div>').join('');
 $('progress').textContent=tr('最長 '+longest+' cm・共 '+totalPieces+' 條・最高 '+topCombo+' 連中');$('best').textContent=tr('本機最高 '+best+' 分');$('again').textContent=tr(voice?'返封面開咪再玩':'再玩一局');$('end').classList.add('show');
}
function showHome(){stopTrack();mode='home';cab.dataset.mode=mode;stopMic();pointer=null;voice=false;updateBest();$('micstatus').textContent=tr(privacy);$('end').classList.remove('show');$('cover').classList.add('show');showPanel('title',false);}
function growing(){
 if(!chain){$('liveChain').replaceChildren();return}
 const steps=Math.min(6,Math.max(1,Math.ceil(chain/23)));
 $('liveChain').innerHTML=art(wave(185,240,steps,9),tr('續緊 '+chain+' cm'),144,235-steps*11);
}
const portrait='<g transform="translate(50 59)"><rect x="0" y="0" width="70" height="72" rx="4" fill="#3b2847" stroke="#271a33" stroke-width="2"/><rect x="5" y="5" width="60" height="62" rx="2" fill="#e8aa53"/><rect x="9" y="9" width="52" height="54" fill="#386d66"/><path d="M12 59q8-14 22-16 15 0 23 16z" fill="#2a2441"/><path d="M23 46q-7-11-3-23 4-12 16-10 17 2 15 18l-3 15z" fill="#493351"/><ellipse cx="36" cy="31" rx="12" ry="13" fill="#f9bc83"/><ellipse cx="30" cy="30" rx="4.3" ry="3.1" fill="#fff2d9"/><ellipse cx="39" cy="30" rx="4.3" ry="3.1" fill="#fff2d9"/><g id="lisaEyes" fill="#2f1d3b"><circle cx="30" cy="30" r="1.65"/><circle cx="39" cy="30" r="1.65"/></g><path d="M33 36q4 3 7-1" fill="none" stroke="#813c53" stroke-width="1.4" stroke-linecap="round"/><path d="m27 52 15 0" stroke="#ecb580" stroke-width="3.4" stroke-linecap="round"/></g>';
const sideScenes=[
 portrait,
 '<g transform="translate(121 131)"><g class="sceneTick" fill="none" stroke="#954b6d" stroke-width="2.6" stroke-linecap="round"><path d="M-9 4H9l-2-4v-4a7 7 0 0 0-14 0v4z"/><path d="M-3 8h6m-16-12-4-3m30 3 4-3"/></g></g>',
 '<g transform="translate(121 143)"><g class="sceneFloat"><path d="M-13 0h22v12q0 5-10 5t-12-5zm23 0q13 2 5 9l-5 1" fill="#fff4c5" stroke="#713956" stroke-width="2"/><path d="M-4-5q-7-5 1-11m5 11q6-5 1-12" stroke="#fff0c4" stroke-width="2" fill="none"/></g></g>',
 '<g transform="translate(111 104)"><g class="sceneFloat"><ellipse rx="11" ry="15" fill="#f6a1de" stroke="#5f397d" stroke-width="2"/><path d="M0 14q8 14 1 25" stroke="#5f397d" fill="none"/></g></g>',
 '<g transform="translate(93 113)"><g class="sceneFloat"><path d="M-13 13v-22q0-13 13-13T13-9v22l-6-5-7 5-7-5z" fill="#f1e0ff" stroke="#72488f" stroke-width="2"/><circle cx="-4" cy="-5" r="2.3" fill="#57386e"/><circle cx="4" cy="-5" r="2.3" fill="#57386e"/></g></g>',
 '<g transform="translate(133 89)"><g class="sceneGlow" fill="#fff4a1"><path d="M0-12 2-2 11 0 2 2 0 11-2 2-11 0-2-2Z"/><circle cx="-17" cy="14" r="2"/></g></g>'
];
let lastCut=0, landed=0;
function shapeFor(length){return length<=15?'pellet':length<=46?'coil':'long';}
function pieceArt(length,kind){
 if(kind==='pellet')return '<ellipse cx="-8" cy="-4" rx="5.6" ry="4.5" fill="#81442c" stroke="#452033" stroke-width="1.7"/><ellipse cx="1" cy="-9" rx="6.4" ry="6" fill="#9e5836" stroke="#452033" stroke-width="1.8"/><ellipse cx="9" cy="-4" rx="6.1" ry="5" fill="#aa6540" stroke="#452033" stroke-width="1.8"/><path d="M-1-11l3-1m6 7 3-1" stroke="#dea165" stroke-width="1.6" stroke-linecap="round"/>';
 if(kind==='coil')return '<image href="coil.webp" x="-15" y="-30" width="30" height="30"/>';
 const waves=Math.min(6,Math.max(3,Math.ceil(length/24)));
 let d='M-8 -4';for(let j=0;j<waves;j++){d+='q'+(j%2?'-25':'27')+' -3 '+(j%2?'-2':'8')+' -7';}
 return '<g transform="translate(-3 0)"><path d="'+d+'" fill="none" stroke="#552536" stroke-width="8" stroke-linecap="round"/><path d="'+d+'" fill="none" stroke="#a85b3b" stroke-width="5.6" stroke-linecap="round"/><path d="'+d+'" transform="translate(-1 -1)" fill="none" stroke="#dd9b64" opacity=".8" stroke-width="1.1" stroke-linecap="round"/></g>';
}
function cut(now){
 if(!chain)return;
 const len=chain,kind=shapeFor(len),e=document.createElementNS(svg,'g');e.innerHTML=pieceArt(len,kind);
 e.dataset.shape=kind;e.setAttribute('transform','translate(185 238) scale(.7)');$('flights').append(e);
 const slot=landed++%3;
 effects.push({e,now,len,kind,slot});lastCut=now;
 totalPieces++;stageBest=Math.max(stageBest,len);longest=Math.max(longest,len);chain=0;growing();stats();
}
function frame(now){
 const eyes=$('lisaEyes');if(eyes){
  const x=low?0:now-lastCut<1300?-1.8:Math.sin(now/670)*1.6;
  const y=low?0:now-lastCut<1300?1.2:Math.sin(now/900)*.55;
  eyes.setAttribute('transform','translate('+x+' '+y+')');
 }
 for(const a of effects){
  const u=Math.min(1,(now-a.now)/700),goal=[59,87,114][a.slot],x=185*(1-u)**2+2*u*(1-u)*145+goal*u*u,y=239*(1-u)**2+2*u*(1-u)*122+200*u*u;
  a.e.setAttribute('transform','translate('+x+' '+y+') rotate('+(low?0:-23*Math.sin(u*Math.PI))+') scale('+(.58+.42*u)+')');
  if(u===1){
   const stack=$('heap');stack.querySelector('[data-slot="'+a.slot+'"]')?.remove();a.e.dataset.slot=a.slot;stack.append(a.e);
   $('shapeTag').textContent=tr({pellet:'粒粒',coil:'花卷',long:'長條'}[a.kind])+' · '+a.len+' cm';
   a.done=true;
  }
 }
 effects=effects.filter(a=>!a.done);
}
function judge(n,now,custom){
 if(n.done)return;n.done=true;hits++;combo++;topCombo=Math.max(topCombo,combo);
 const exact=n.type==='tap'&&Math.abs(now-t0-n.at)<=(expert?90:130);
 const amount=n.type==='rest'?0:n.type==='mash'?13:['hold','long'].includes(n.type)?15:exact?11:8;
 chain+=amount;longest=Math.max(longest,chain);
 const special=combo%5===0;
 if(special){stunt=now+790;$('cartoon').innerHTML='<g><use href="#star" x="154" y="180"/><use href="#star" x="125" y="220"/><use href="#star" x="174" y="204"/></g>';}
 score+=amount*4+Math.min(combo*2,40);stats();growing();
 judged=n.type==='rest'?'忍得好！連段保住':special?'一條過！連中 '+combo:(custom||'中拍！')+' ＋'+amount+' cm';flash=now+(special?780:510);
 $('bubble').textContent=tr(special?'仲未斷呀！':n.type==='rest'?'嘘……':exact?'正中！':'谷住先！');
 if(!voice&&n.type!=='rest')tone(special?216:420,special?65:770,special?.23:.13,.075,'triangle');
}
function miss(n,now,restFail=false){
 if(n.done)return;
 n.done=true;const before=chain;cut(now);combo=0;stats();
 judged=restFail?'呢拍要忍！'+(before?'截咗 '+before+' cm':''):before?'走拍，截成 '+before+' cm':'走拍喇！';flash=now+720;$('bubble').textContent=tr(before?'咔！斷咗！':'下一拍再嚟！');
 if(!voice)tone(145,68,.12,.06,'triangle');
}
function timeout(n){return n.type==='rest'?300:n.type==='mash'?(expert?950:1110):n.type==='hold'?1900:n.type==='long'?1690:n.type==='short'?1070:tapW();}
function say(a,b){a=tr(a);b=tr(b);if($('hint').textContent!==a)$('hint').textContent=a;if($('sub').textContent!==b)$('sub').textContent=b}
function actor(now,t,n){
 if(low)return;
 const f=(t%beat)/beat, bob=Math.pow(1-f,3);
 const hold=n?.held!==null&&n?.held!==undefined||n?.type==='long'&&mic?.cue===n&&mic?.onset;
 let dy=hold?5+bob*2:-4*bob,rot=hold?-3:Math.sin(t/beat*Math.PI)*1.5,scale=hold?1.04:1;
 if(now<stunt){dy=-8*Math.abs(Math.sin(now/60));rot=3*Math.sin(now/49);}
 else if(now<flash&&combo>0){dy=-6*Math.max(0,Math.sin((flash-now)/505*Math.PI));rot=3;}
 $('actor').style.transform='translateY('+dy+'px) rotate('+rot+'deg) scale('+scale+','+(2-scale)+')';
}
function loop(now){
 sample(now);if(mode==='play'||mode==='between')frame(now);
 if(mode==='play'){
  const t=now-t0, n=chart.find(x=>!x.done);
  const recorded=musicTrack(now);
  while(next*beat<=t&&next*beat<dur){if(!recorded&&t-next*beat<120)music(next,mute?0:voice?1.7:1);next++;}
  for(const x of chart){
   if(!x.done&&x.type==='hold'&&x.held!==null&&t-x.held>=holdMs())judge(x,now);
   const d=x.at-t, end=timeout(x);
   if(!x.done&&d<-end){if(x.type==='rest')judge(x,now);else miss(x,now);}
   const show=!x.done&&d<=2150&&d>=-end;
   x.node.style.display=show?'grid':'none';
   if(show)x.node.style.left=Math.max(19,19+d/2150*79)+'%';
  }
  const rem=Math.ceil(Math.max(0,dur-t)/1000);
  $('time').textContent='00:'+String(rem).padStart(2,'0');$('songfill').style.width=Math.min(100,t/dur*100)+'%';
  const live=n&&!n.done&&n.at-t<=290, label=live&&info[n.type];$('lane').classList.toggle('on',!!live);
  if(live){
   let a=label[1],b=label[2];if(n.type==='mash')a='連按 '+n.taps+'／4';if(n.held!==null)a='長按 '+Math.floor(Math.min(1,(t-n.held)/holdMs())*100)+'%';
   if(n.type==='long'&&mic?.cue===n&&!mic.waiting)a='長聲 '+Math.floor(Math.min(1,(now-mic.onset)/voiceMs())*100)+'%';
   say(a,b);
  }else if(now<flash)say(judged,chain?'再中一拍，同一條會再長。':'睇住截低嗰條彈上評分台。');
  else say(t<beat*3.5?'預備！':'等下一拍…',voice?'♪ 短聲、━ 長聲。唔好一路嗌，等符號入黃圈。':'符號入黃圈嗰刻，跟住做。');
  if(now>stunt&&$('cartoon').childNodes.length)$('cartoon').replaceChildren();actor(now,t,n);
  if(t>=dur){stopTrack();cut(now);parts.push(stageBest);mode='between';cab.dataset.mode=mode;pause=now;$('lane').classList.remove('on');say('第 '+(i+1)+' 關完成！',i===5||practice>=0?'結算緊…':'下一關會自己開始。');}
 }else if(mode==='between'&&now-pause>=1520){if(i===5||practice>=0)finish();else{i++;stage(now);}}
 requestAnimationFrame(loop);
}
function tap(){
 if(voice)return;
 if(mode==='pause'){t0+=performance.now()-pause;mode='play';cab.dataset.mode=mode;return}
 if(mode!=='play')return;
 const now=performance.now(),t=now-t0,n=chart.find(x=>!x.done&&t>=x.at-leadW()&&t<=x.at+(x.type==='hold'?655:timeout(x)));
 if(!n)return;
 if(n.type==='rest')miss(n,now,true);
 else if(n.type==='hold')n.held=t;
 else if(n.type==='tap'||++n.taps>=4)judge(n,now);
}
function release(){chart.forEach(n=>{if(n.type==='hold')n.held=null;});}
function suspend(){if(mode==='play'||mode==='between'){if(voice){micLost();return}if(mode==='play'){stopTrack();mode='pause';cab.dataset.mode=mode;pause=performance.now();pointer=null;release();say('暫停咗','輕觸畫面繼續。')}}else if(mode==='home'&&mic){stopMic();$('micstatus').textContent=tr(privacy);}}
cab.onpointerdown=e=>{if(voice||e.target.closest('button,a')||pointer!==null||e.button!==0||!['play','pause'].includes(mode))return;e.preventDefault();pointer=e.pointerId;try{cab.setPointerCapture(pointer)}catch{}tap()};
cab.onpointerup=cab.onpointercancel=e=>{if(pointer===e.pointerId){pointer=null;release()}};
document.addEventListener('keydown',e=>{if(voice||e.target.closest('button,a')||!['Space','Enter'].includes(e.code)||!['play','pause'].includes(mode))return;e.preventDefault();if(!e.repeat&&pointer===null){pointer='key';tap()}});
document.addEventListener('keyup',e=>{if(pointer==='key'&&['Space','Enter'].includes(e.code)){pointer=null;release()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});window.addEventListener('pagehide',()=>{stopTrack();stopMic()});document.addEventListener('contextmenu',e=>e.preventDefault());
$('enter').onclick=()=>showPanel('guide',true);$('backCover').onclick=()=>showPanel('title',true);document.addEventListener('keydown',e=>{if(e.code==='Escape'&&mode==='home'&&$('cover').dataset.screen==='guide')showPanel('title',true)});$('start').onclick=start;$('again').onclick=()=>voice?showHome():start();$('home').onclick=$('quit').onclick=showHome;$('mic').onclick=openMic;
function sound(){$('sound').textContent=mute?'♪̸':'♫';$('sound').setAttribute('aria-label',tr(mute?'開聲效':'關聲效'))}
$('sound').onclick=()=>{audio();mute=!mute;if(mute&&mix.bus){mix.bus.gain.cancelScheduledValues(ac.currentTime);mix.bus.gain.value=0;mix.bus.gain.setValueAtTime(0,ac.currentTime);mix.silent=true;mix.target=0}try{localStorage.setItem('wc-club-v1-muted',mute?'1':'0')}catch{}sound()};
$('language').onclick=()=>{en=!en;try{localStorage.setItem('laise-lang',en?'en':'zh')}catch{}lang()};lang();coverMotion();requestAnimationFrame(loop);
