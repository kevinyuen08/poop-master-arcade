'use strict';
const $=id=>document.getElementById(id), cab=$('cab');
const info={tap:['●','點一下！','符號入黃圈就點。'],mash:['»','連按！','喺呢拍連點四下。'],hold:['━','撳住！','撳住填滿氣槽。'],short:['♪','短聲！','「嗯」一聲，跟住收聲。'],long:['━','長聲！','「嗯——」到氣槽填滿。']};
const songs=[
 ['旋風開場','coil',92,36,[[4,'tap'],[6,'tap'],[8,'tap'],[10,'hold'],[14,'tap'],[16,'tap'],[18,'mash'],[22,'tap'],[24,'hold'],[28,'tap'],[30,'tap'],[33,'mash']]],
 ['便便堡加料','burger',104,44,[[4,'tap'],[5,'tap'],[7,'mash'],[11,'tap'],[13,'hold'],[17,'tap'],[18,'tap'],[20,'tap'],[23,'mash'],[27,'hold'],[31,'tap'],[32,'tap'],[34,'mash'],[38,'tap'],[41,'tap']]],
 ['歪塔大合奏','tower',116,52,[[4,'tap'],[5,'tap'],[6,'tap'],[8,'mash'],[12,'hold'],[16,'tap'],[19,'tap'],[20,'tap'],[22,'mash'],[26,'hold'],[30,'tap'],[31,'tap'],[32,'tap'],[34,'tap'],[37,'hold'],[41,'mash'],[45,'tap'],[46,'tap'],[48,'mash']]]
];
const low=matchMedia('(prefers-reduced-motion: reduce)').matches, gd='height', svg='http://www.w3.org/2000/svg';
let mode='home',voice=false,i=0,t0=0,beat=0,dur=0,chart=[],next=0,pause=0,
  combo=0,topCombo=0,pile=0,parts=[],local=0,hits=0,notes=0,score=0,effects=[],pointer=null,
  ac=null,mute=false,mic=null,ticket=0,previous=0,judged='',flash=0,best=0,stunt=0,quietUntil=0;
const privacy='叫聲模式只用咪打拍子。只即時測音量，唔錄音、唔上傳。';
try{mute=localStorage.getItem('wc-club-v1-muted')==='1'}catch{}
function audio(){try{ac||=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume().catch(()=>{});}catch{}}
function tone(f,to,len,vol,w='sine'){
 if(mute||!ac||ac.state!=='running')return;
 let o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime;o.type=w;o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(to,s+len);g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(vol,s+.012);g.gain.exponentialRampToValueAtTime(.0001,s+len);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+len+.01);
}
function music(k){
 const pitches=[[261.6,329.6,392,523.3,440,392,329.6,293.7],[293.7,370,440,587.3,493.9,440,370,329.6],[349.2,440,523.3,698.5,587.3,523.3,440,392]][i];
 let f=pitches[(k+2*(k>>3))%8];tone(f,f,.2,.055,'triangle');if(k%2===0)tone(125,48,.115,.1);else tone(980,940,.08,.032);
}
function stopMic(){
 ticket++;if(mic){mic.source.disconnect();mic.filter.disconnect();mic.stream.getTracks().forEach(x=>x.stop());mic=null;}
 $('mic').disabled=false;$('start').disabled=false;$('mic').setAttribute('aria-pressed','false');$('mic').textContent='♪ 開啟純叫聲模式';$('start').textContent='開始節奏挑戰';
}
async function openMic(){
 if(mic){stopMic();$('micstatus').textContent=privacy;return}
 if(!navigator.mediaDevices?.getUserMedia){$('micstatus').textContent='呢個瀏覽器暫時開唔到咪。試吓用 Chrome 或 Safari 開連結。';return}
 audio();const id=++ticket;$('mic').disabled=true;$('start').disabled=true;$('micstatus').textContent='等緊咪高峰權限…';let stream;
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:false},video:false});
  if(id!==ticket||mode!=='home'){stream.getTracks().forEach(x=>x.stop());return}
  if(ac.state==='suspended')await ac.resume();
  if(id!==ticket||mode!=='home'){stream.getTracks().forEach(x=>x.stop());return}
  const source=ac.createMediaStreamSource(stream),filter=ac.createBiquadFilter(),an=ac.createAnalyser();filter.type='bandpass';filter.frequency.value=800;filter.Q.value=.48;an.fftSize=1024;source.connect(filter);filter.connect(an);
  mic={stream,source,filter,an,buf:new Float32Array(1024),cal:performance.now()+780,quiet:[],th:.034,onset:0,lowAt:0,waiting:false};
  stream.getAudioTracks().forEach(x=>x.addEventListener('ended',()=>{if(mic?.stream===stream)micLost();}));
  $('mic').setAttribute('aria-pressed','true');$('mic').textContent='♪ 關閉叫聲模式';$('micstatus').textContent='校準中，靜一靜先…';
 }catch{stream?.getTracks().forEach(x=>x.stop());if(id!==ticket)return;stopMic();$('micstatus').textContent='未開到咪。想玩叫聲版，請先允許咪高峰。';}
 finally{if(id===ticket)$('mic').disabled=false;}
}
function micLost(){showHome();$('micstatus').textContent='咪已關閉。想繼續叫聲挑戰，請重新開咪。';}
function sample(now){
 if(!mic)return;
 mic.an.getFloatTimeDomainData(mic.buf);const rms=Math.sqrt(mic.buf.reduce((a,x)=>a+x*x,0)/mic.buf.length);
 if(mic.cal){
  if(now<mic.cal){mic.quiet.push(rms);return}
  const q=mic.quiet.sort((a,b)=>a-b);
  mic.th=Math.max(.012,Math.min(.16,(q[Math.floor(q.length*.8)]||.002)*2.65+.007));mic.quiet=[];mic.cal=0;
  $('start').disabled=false;$('start').textContent='開始純叫聲挑戰';$('micstatus').textContent='咪已開：♪「嗯」一下，━「嗯——」一長聲。';return;
 }
 if(mode!=='play'||!voice)return;
 const t=now-t0;
 if(rms>=mic.th*(mic.onset?.65:1)){
  mic.lowAt=0;
  if(mic.waiting)return;
  if(!mic.onset){mic.onset=now;mic.cue=chart.filter(n=>!n.done&&t>=n.at-270&&t<=n.at+540).sort((a,b)=>Math.abs(t-a.at)-Math.abs(t-b.at))[0];}
  const n=mic.cue;
  if(n?.type==='long'&&!n.done&&now-mic.onset>=850){judge(n,now,'長聲中咗！');mic.waiting=true;}
 }else{
  if(!mic.lowAt)mic.lowAt=now;
  if(now-mic.lowAt<47)return;
  const n=mic.cue,len=mic.lowAt-mic.onset;
  if(!mic.waiting&&mic.onset&&n&&!n.done&&n.type==='short'&&len>=65&&len<=480)judge(n,now,'短聲中咗！');
  mic.onset=0;mic.waiting=false;mic.cue=null;
 }
}
function stats(){$('score').textContent=String(score).padStart(3,'0');$('combo').textContent='連中 '+combo;$('combo').classList.toggle('hot',combo>=4);$('pileCount').textContent=pile+' 粒';}
function updateBest(){try{best=+localStorage.getItem('wc-rhythm-best-'+(voice?'voice':'touch'))||0}catch{}$('coverbest').textContent='本機最高 '+best+' 分';}
function start(){
 voice=Boolean(mic&&!mic.cal);audio();i=0;score=combo=topCombo=pile=hits=notes=0;parts=[];updateBest();
 $('cover').classList.remove('show');$('end').classList.remove('show');
 document.querySelectorAll('.legend span').forEach(e=>e.hidden=voice?e.id!=='voiceLegend':e.id==='voiceLegend');
 $('legendstatus')?.remove();stage(performance.now());if(!document.fullscreenElement&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{});
}
function stage(now){
 const [name,,b,n,track]=songs[i];t0=now;beat=60000/b;dur=n*beat;next=0;pause=0;stunt=0;flash=0;local=0;pointer=null;effects=[];quietUntil=0;
 if(mic){mic.onset=0;mic.waiting=false;mic.cue=null;}
 $('heap').replaceChildren();$('flights').replaceChildren();$('notes').replaceChildren();$('cartoon').replaceChildren();
 $('roundno').textContent='第 '+(i+1)+'／3 關・'+b+' BPM';$('name').textContent=name;
 $('stamps').innerHTML=songs.map((_,j)=>'<i class="stamp '+(i===j?'on':i>j?'past':'')+'">'+(i>j?'✓':j+1)+'</i>').join('');
 $('ghost').style.visibility='hidden';$('piece').style.visibility='hidden';$('bubble').textContent='跟我個拍子！';
 $('arc').style.opacity=.28;
 chart=track.map(([at,k])=>{let type=voice?(k==='tap'?'short':'long'):k, node=document.createElement('i');node.className='note '+({short:'voice',long:'hold'}[type]||type);node.textContent=info[type][0];$('notes').append(node);return{at:at*beat,type,node,done:false,taps:0,held:null};});
 notes+=chart.length;mode='play';cab.dataset.mode=mode;stats();
}
function finish(){
 stopMic();pointer=null;mode='end';cab.dataset.mode=mode;best=Math.max(score,best);try{localStorage.setItem('wc-rhythm-best-'+(voice?'voice':'touch'),best)}catch{}
 $('sum').textContent=score+' 分';$('trophy').textContent=hits/notes>=.84?'便便節奏大師！':hits/notes>=.55?'疊到成座塔！':'再嚟多首歌？';
 $('album').innerHTML=songs.map((s,j)=>'<div><img alt="" src="'+s[1]+'.webp">第 '+(j+1)+' 關<br>'+parts[j]+' 粒</div>').join('');
 $('progress').textContent='共疊 '+pile+' 粒・命中 '+hits+'/'+notes+' 拍・最高 '+topCombo+' 連中';$('best').textContent='本機最高 '+best+' 分';$('again').textContent=voice?'返封面開咪再玩':'再玩一局';$('end').classList.add('show');
}
function showHome(){mode='home';cab.dataset.mode=mode;stopMic();pointer=null;voice=false;updateBest();$('micstatus').textContent=privacy;$('end').classList.remove('show');$('cover').classList.add('show');}
function pop(now,slot){
 const e=document.createElementNS(svg,'image');e.setAttribute('href',songs[i][1]+'.webp');e.setAttribute('width',78);e.setAttribute(gd,89);e.setAttribute('x',-39);e.setAttribute('y',-89);$('flights').append(e);effects.push({e,now,slot});
}
function frame(now){
 for(const a of effects){
  const v=(now-a.now)/645;if(v<0){a.e.setAttribute('visibility','hidden');continue}
  a.e.setAttribute('visibility','visible');const u=Math.min(1,v),band=Math.min(10,Math.floor(a.slot/3)),pos=a.slot%3-1,x=185*(1-u)**2+2*u*(1-u)*143+(87+13*pos)*u*u,y=239*(1-u)**2+2*u*(1-u)*(122-band*7)+(203-band*12)*u*u;
  a.e.setAttribute('transform','translate('+x+' '+y+') rotate('+(pos*13*u+(low?0:-27*Math.sin(u*Math.PI)))+') scale('+(.19+.34*u)+')');
  if(u===1){$('heap').append(a.e);while($('heap').childNodes.length>31)$('heap').firstChild.remove();a.done=true;}
 }
 effects=effects.filter(a=>!a.done);
}
function judge(n,now,custom){
 if(n.done)return;n.done=true;hits++;combo++;topCombo=Math.max(topCombo,combo);
 const exact=n.type==='tap'&&Math.abs(now-t0-n.at)<=130;
 let amount=n.type==='mash'?4:['hold','long'].includes(n.type)?3:exact||n.type==='short'?2:1;
 const special=combo%5===0;if(special){amount+=3;stunt=now+790;$('cartoon').innerHTML='<g stroke="#2b1c30" stroke-width="2"><path d="M165 214q-26-22-35 2m37 5q-24 2-27 14m-2-28q-12-4-12-13" stroke="#e9ff92" stroke-width="5" fill="none"/><use href="#star" x="155" y="180"/><use href="#star" x="125" y="220"/><use href="#star" x="174" y="204"/></g>';}
 for(let j=0;j<amount;j++){pop(now+j*55,local++);pile++}
 score+=amount*25+Math.min(combo*2,30);stats();judged=special?'噗噗連環炮！ ＋'+amount+' 粒':(custom||'中拍！')+' ＋'+amount+' 粒';flash=now+(special?800:505);
 $('bubble').textContent=special?'救命呀哈哈！':exact?'正中！':'噗，噗！';if(!voice)tone(special?216:420,special?65:770,special?.23:.13,.095,'triangle');
}
function miss(n,now){n.done=true;combo=0;stats();judged='走拍喇！';flash=now+455;$('bubble').textContent='唔好笑我！';}
function timeout(n){return n.type==='mash'?1110:n.type==='hold'?1730:n.type==='long'?1510:n.type==='short'?1070:275;}
function say(a,b){if($('hint').textContent!==a)$('hint').textContent=a;if($('sub').textContent!==b)$('sub').textContent=b}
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
  // Keep the speaker quiet before and during each listening window so it cannot play the game for you.
  const listening=voice&&chart.some(x=>!x.done&&t>=x.at-535&&t<=x.at+timeout(x));
  if(listening)quietUntil=now+165;
  while(next*beat<=t&&next*beat<dur){if(t-next*beat<120&&now>=quietUntil)music(next);next++;}
  for(const x of chart){
   if(!x.done&&x.type==='hold'&&x.held!==null&&t-x.held>=900)judge(x,now);
   const d=x.at-t, end=timeout(x);
   if(!x.done&&d<-end)miss(x,now);
   const show=!x.done&&d<=2150&&d>=-end;
   x.node.style.display=show?'grid':'none';
   if(show)x.node.style.left=Math.max(19,19+d/2150*79)+'%';
  }
  const rem=Math.ceil(Math.max(0,dur-t)/1000);
  $('time').textContent='00:'+String(rem).padStart(2,'0');$('songfill').style.width=Math.min(100,t/dur*100)+'%';
  const live=n&&!n.done&&n.at-t<=290, label=live&&info[n.type];$('lane').classList.toggle('on',!!live);
  if(live){
   let a=label[1],b=label[2];if(n.type==='mash')a='連按 '+n.taps+'／4';if(n.held!==null)a='長按 '+Math.floor(Math.min(1,(t-n.held)/900)*100)+'%';
   if(n.type==='long'&&mic?.cue===n&&!mic.waiting)a='長聲 '+Math.floor(Math.min(1,(now-mic.onset)/850)*100)+'%';
   say(a,b);
  }else if(now<flash)say(judged,'睇住新便便由右邊飛上評分台。');
  else say(t<beat*3.5?'預備！':'等下一拍…',voice?'♪ 短聲、━ 長聲。唔好一路嗌，等符號入黃圈。':'符號入黃圈嗰刻，跟住做。');
  if(now>stunt&&$('cartoon').childNodes.length)$('cartoon').replaceChildren();actor(now,t,n);
  if(t>=dur){parts.push(local);mode='between';cab.dataset.mode=mode;pause=now;$('lane').classList.remove('on');say('第 '+(i+1)+' 關完成！',i===2?'結算緊…':'下一關會自己開始。');}
 }else if(mode==='between'&&now-pause>=1520){if(i===2)finish();else{i++;stage(now);}}
 requestAnimationFrame(loop);
}
function tap(){
 if(voice)return;
 if(mode==='pause'){t0+=performance.now()-pause;mode='play';cab.dataset.mode=mode;return}
 if(mode!=='play')return;
 const now=performance.now(),t=now-t0,n=chart.find(x=>!x.done&&t>=x.at-245&&t<=x.at+(x.type==='hold'?655:timeout(x)));
 if(!n)return;
 if(n.type==='hold')n.held=t;
 else if(n.type==='tap'||++n.taps>=4)judge(n,now);
}
function release(){chart.forEach(n=>{if(n.type==='hold')n.held=null;});}
function suspend(){if(mode==='play'||mode==='between'){if(voice){micLost();return}if(mode==='play'){mode='pause';cab.dataset.mode=mode;pause=performance.now();pointer=null;release();say('暫停咗','輕觸畫面繼續。')}}else if(mode==='home'&&mic){stopMic();$('micstatus').textContent=privacy;}}
cab.onpointerdown=e=>{if(voice||e.target.closest('button,a')||pointer!==null||e.button!==0||!['play','pause'].includes(mode))return;e.preventDefault();pointer=e.pointerId;try{cab.setPointerCapture(pointer)}catch{}tap()};
cab.onpointerup=cab.onpointercancel=e=>{if(pointer===e.pointerId){pointer=null;release()}};
document.addEventListener('keydown',e=>{if(voice||e.target.closest('button,a')||!['Space','Enter'].includes(e.code)||!['play','pause'].includes(mode))return;e.preventDefault();if(!e.repeat&&pointer===null){pointer='key';tap()}});
document.addEventListener('keyup',e=>{if(pointer==='key'&&['Space','Enter'].includes(e.code)){pointer=null;release()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});window.addEventListener('pagehide',stopMic);document.addEventListener('contextmenu',e=>e.preventDefault());
$('start').onclick=start;$('again').onclick=()=>voice?showHome():start();$('home').onclick=$('quit').onclick=showHome;$('mic').onclick=openMic;
function sound(){$('sound').textContent=mute?'♪̸':'♫';$('sound').setAttribute('aria-label',mute?'開聲效':'關聲效')}
$('sound').onclick=()=>{audio();mute=!mute;try{localStorage.setItem('wc-club-v1-muted',mute?'1':'0')}catch{}sound()};
sound();updateBest();requestAnimationFrame(loop);
