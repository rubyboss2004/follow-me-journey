// 投影引擎：一按出現一個環節。內容放在 內容_*.js 的 SCENES
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
// 注音：字後面加 ^1、^2 選別的讀音（例：為^1 = ㄨㄟˋ），^0 不注音
// 不用隱藏的異體字記號（Safari 會讓整個字不見），改成字照寫、用字型的樣式切換讀音
const z=t=>t.replace(/([\u4e00-\u9fff])\^(\d)/g,'<zy class="z$2">$1</zy>').replace(/\^\d/g,'');
const SCENES=[];let si=0,st=0,busy=0;
/* 聲音：全部即時合成，不用檔案 */
let AC,sfxOn=1;
const ac=()=>{if(!AC){AC=new (window.AudioContext||webkitAudioContext)()}if(AC.state=='suspended')AC.resume();return AC};
const note=(f,t,d,v,out,type='sine')=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.05)};
const noise=(d,f0,f1,v,dl=0)=>{const n=AC.sampleRate*d|0,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime+dl;s.buffer=b;f.type='bandpass';f.Q.value=.8;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.4);g.gain.linearRampToValueAtTime(0,t+d);s.connect(f).connect(g).connect(SO);s.start(t)};
let SO,SB; // SO＝這次音效的輸出，SB＝音效總音量（跟配樂用同一個音量鍵）
const SFX={
 page:()=>noise(.7,500,2400,.16),
 pop:()=>{const t=AC.currentTime;note(660,t,.25,.09,SO);note(990,t+.06,.3,.06,SO)},
 ding:(dl=0)=>{const t=AC.currentTime+dl;[784,988,1175,1568].forEach((f,i)=>note(f,t+i*.09,1.1,.11,SO))},
 win:()=>{const t=AC.currentTime+1.1;[523,659,784,1047,1319].forEach((f,i)=>note(f,t+i*.12,1.5,.13,SO,'triangle'))},
 stamp:()=>{noise(.18,300,90,.7,.85);SFX.ding(.85)},
 bell:()=>{const t=AC.currentTime;for(let i=0;i<4;i++){note(880,t+i*.5,.9,.2,SO,'triangle');note(1320,t+i*.5,.7,.1,SO)}}};
// 每個音效的音量倍數（用量測值調過，故事配樂約 -31 dB；翻頁 -39、點擊 -36、叮咚 -32（常出現，壓在配樂下面）、過關 -26、時間到 -20（偶爾出現））；DUCK＝響的時候配樂小聲幾秒 [延遲,長度]
const LV={page:.5,pop:.55,ding:.32,win:.6,stamp:.6,bell:1.3},DUCK={win:[1,1.6],stamp:[.7,1.4],bell:[0,2.4]};
const sfx=n=>{if(!sfxOn||!SFX[n])return;ac();if(!SB){SB=AC.createGain();SB.gain.value=musVol*2;SB.connect(AC.destination)}
 SO=AC.createGain();SO.gain.value=LV[n];SO.connect(SB);SFX[n]();const d=DUCK[n];if(d&&musDuck){const g=musDuck.gain,t=AC.currentTime+d[0];g.setTargetAtTime(.4,t,.08);g.setTargetAtTime(1,t+d[1],.5)}};
/* 希伯來語發音：每節設 say:{步驟:'檔名'}，到那一步自動念一次；按 H 或畫面上的喇叭再念 */
let sayA=null,sayT=0;const sayName=()=>{const m=SCENES[si].say;if(!m)return null;let n=null;for(const k in m)if(st>=+k)n=m[k];return n};
const hush=()=>{clearTimeout(sayT);if(sayA){sayA.pause();sayA=null;if(musDuck)musDuck.gain.setTargetAtTime(1,AC.currentTime,.3)}};
const speak=(n=sayName(),wait=0)=>{hush();if(!n)return;sayT=setTimeout(()=>{ac();const a=sayA=new Audio('聲音/'+n+'.mp3');a.volume=Math.min(1,musVol*2);if(musDuck)musDuck.gain.setTargetAtTime(.25,AC.currentTime,.05);a.onended=()=>{if(sayA==a)hush()};a.play().catch(()=>{if(sayA==a)hush()})},wait)};
const spk=()=>'<button class="spk" onclick="speak()" aria-label="再聽一次"><svg viewBox="0 0 100 100"><path d="M14 37H32L56 17V83L32 63H14Z" fill="#fff"/><path d="M68 34Q80 50 68 66M78 22Q99 50 78 78" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/></svg></button>';
/* 畫面 */
const total=s=>s.n||1;
function apply(){const s=SCENES[si],e=$('#sc');$$('[data-in]',e).forEach(x=>{const a=+x.dataset.in,b=x.dataset.out?+x.dataset.out:99;x.classList.toggle('on',st>=a&&st<b)});
 const c=$('.cam',e);if(c&&s.cam){const [x,y,k]=s.cam[Math.min(st,s.cam.length-1)];c.style.transform=`translate(${Math.min(0,Math.max(1920-1920*k,960-x*k))}px,${Math.min(0,Math.max((s.camH||1080)*-k+1080,540-y*k))}px) scale(${k})`}
 s.go&&s.go(e,st);history.replaceState(0,'','#'+si+'.'+st)}
// 字幕盡量放一行：太長先縮小一點，還是放不下才平均分兩行
function fitCap(e){$$('.cap',e).forEach(c=>{if($('small',c))return;const g=document.createRange();g.selectNodeContents(c);c.style.whiteSpace='nowrap';const w=g.getBoundingClientRect().width/$('#stage').getBoundingClientRect().width*1920;c.style.whiteSpace='';const k=1660/w;if(k<1&&k>.76)c.style.fontSize=Math.floor(84*k)+'px'})}
// 左上角的環節標題：每節設 tag，連續同名算同一個環節；點點是整站的進度
const TAGC={出發:'#B05E24',聽聖經:'#1D4A86',聽規則:'#A8452F',玩遊戲:'#A8452F',真實事件:'#6B4A2F',今日希伯來語:'#2F6668',行動:'#5F6E2A',過關:'#B05E24'};let tagNow=-1;
function drawTag(){const e=$('#tag'),t=SCENES[si].tag;e.style.display=t?'':'none';if(!t)return;const R=[];let cur=0;SCENES.forEach((s,i)=>{if(s.tag&&(!i||s.tag!=SCENES[i-1].tag))R.push(s.tag);if(i==si)cur=R.length-1});
 e.style.background=TAGC[t]||'#1D4A86';e.innerHTML='<span>'+z(t)+'</span><i>'+R.map((_,i)=>`<b class="${i<cur?'ok':i==cur?'on':''}"></b>`).join('')+'</i>';if(cur!=tagNow){tagNow=cur;e.classList.remove('new');e.offsetWidth;e.classList.add('new')}}
function render(){drawTag();mood(SCENES[si].mus||'story');const s=SCENES[si],e=$('#sc');e.className='sc '+(s.cls||'');e.innerHTML=typeof s.html=='function'?s.html():s.html;const c=$('.cam',e);if(c)c.style.transition='none';s.init&&s.init(e);fitCap(e);const k=st;st=-1;apply2(k);function apply2(k){st=k;apply();if(c){c.offsetWidth;c.style.transition=''}}}
function show(i,k,back){if(busy||i<0||i>=SCENES.length)return;hush();if(i==si){st=k;apply();if(!back&&SCENES[i].say&&SCENES[i].say[k])speak(SCENES[i].say[k],1100);const f=SCENES[i].snd&&SCENES[i].snd[k];sfx(back?'':f||'pop');return}
 busy=1;const w=$('#wipe');sfx('page');w.className='';w.offsetWidth;w.className=back?'back':'go';setTimeout(()=>{si=i;st=k;render();const f=SCENES[i].snd&&SCENES[i].snd[k];if(!back&&f)setTimeout(()=>sfx(f),500);if(!back&&SCENES[i].say&&SCENES[i].say[k])speak(SCENES[i].say[k],1700)},540);setTimeout(()=>{busy=0;w.className=''},1120)}
// 走到最後一步再按一下，就回到選站的地圖
const next=()=>st+1<total(SCENES[si])?show(si,st+1):si+1<SCENES.length?show(si+1,0):window.HOME&&!busy&&leave(HOME),prev=()=>st>0?show(si,st-1,1):si>0&&show(si-1,total(SCENES[si-1])-1,1);
const leave=u=>{busy=1;stopMood();sfx('page');$('#wipe').className='cover';setTimeout(()=>location.href=u,620)};
// 記住哪幾站過關了（存在這台電腦的瀏覽器）
const DONE={get(){try{return JSON.parse(localStorage.lwm_done||'[]')}catch(e){return[]}},add(n){try{localStorage.lwm_done=JSON.stringify([...new Set([...DONE.get(),n])])}catch(e){}},clear(){try{localStorage.removeItem('lwm_done')}catch(e){}}};
const menu=v=>{const m=$('#menu');m.classList.toggle('on',v);if(m.classList.contains('on')){m.innerHTML=SCENES.map((s,i)=>`<button class="${i==si?'now':''}" data-i="${i}">${i+1}. ${s.name}</button>`).join('')+'<p>→／空白鍵：下一步　←：上一步　M：目錄　S：配樂開關　＋ －：配樂音量　E：音效開關　H：再念一次希伯來語　F：全螢幕　B：黑畫面</p>'}};
const fs=()=>{const d=document,r=d.documentElement;try{const p=d.fullscreenElement||d.webkitFullscreenElement?(d.exitFullscreen||d.webkitExitFullscreen).call(d):(r.requestFullscreen||r.webkitRequestFullscreen).call(r);p&&p.catch&&p.catch(()=>{})}catch(e){hint('這台不能全螢幕')}};
// 平板／手機：下面留一條按鈕列（上一步、下一步…），畫面縮到按鈕列上方，不會蓋到內容
let TOUCH=matchMedia('(hover:none) and (pointer:coarse)').matches;
const touchOn=()=>{TOUCH=true;document.body.classList.add('touch');fit()};
const nav=d=>{if($('#menu').classList.contains('on')||$('#black').classList.contains('on')){menu(false);$('#black').classList.remove('on');return}d>0?next():prev()};
const fit=()=>{const h=innerHeight-(TOUCH?64:0),k=Math.min(innerWidth/1920,h/1080);$('#stage').style.top=h/2+'px';$('#stage').style.transform=`scale(${k}) translate(-50%,-50%)`};
addEventListener('resize',fit);
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key.toLowerCase();if($('#black').classList.contains('on')){$('#black').classList.remove('on');e.preventDefault();return}
 if(k=='escape')return menu(false);if(k=='m')return menu();if(k=='s')return musicToggle();if(k=='h')return speak();if(k=='+'||k=='=')return musicVol(.1);if(k=='-')return musicVol(-.1);if(k=='e'){sfxOn^=1;hint(sfxOn?'音效：開':'音效：關');return}if(window.PICK&&/^[0-6]$/.test(k))return PICK(+k);if(k=='f')return fs();if(k=='b'||k=='.')return $('#black').classList.add('on');
 if($('#menu').classList.contains('on'))return;
 if(['arrowright','arrowdown','pagedown',' ','enter'].includes(k)){e.preventDefault();if(!e.repeat)next()}else if(['arrowleft','arrowup','pageup','backspace'].includes(k)){e.preventDefault();if(!e.repeat)prev()}});
// 瀏覽器規定要先按一下才能出聲，所以第一次按鍵或點擊時開始配樂
for(const ev of ['keydown','pointerdown'])addEventListener(ev,()=>{ac();mood(musWant)},{capture:true});
let mt;addEventListener('mousemove',()=>{if(TOUCH)return;document.body.classList.add('mv');clearTimeout(mt);mt=setTimeout(()=>document.body.classList.remove('mv'),2500)});
addEventListener('click',e=>{const b=e.target.closest('button');if(b){b.blur();const i=b.dataset.i;if(i!=null){menu(false);const n=+i;if(n!=si)show(n,0);else{st=0;render()}}return}if($('#menu').classList.contains('on')||$('#black').classList.contains('on')){menu(false);$('#black').classList.remove('on');return}next()});
// 用手指左右滑也可以換頁
let tx=null,ty=0;addEventListener('touchstart',e=>{if(!TOUCH)touchOn();tx=e.touches.length==1?e.touches[0].clientX:null;ty=e.touches[0].clientY},{passive:true});
addEventListener('touchend',e=>{if(tx==null)return;const t=e.changedTouches[0],dx=t.clientX-tx,dy=t.clientY-ty;tx=null;if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy)&&!$('#menu').classList.contains('on'))nav(-dx)},{passive:true});
async function start(){document.body.insertAdjacentHTML('beforeend','<div id="stage"><div id="sc" class="sc"></div><div id="tag"></div><div id="wipe"><img src="素材/1_完整標題_白色紙底.svg" alt=""></div><div id="hint"></div><div id="bar">'+(window.HOME?'<button onclick="leave(HOME)">選站</button><button onclick="menu()">目錄</button>':'<button onclick="DONE.clear();render()">重新開始</button>')+'<button onclick="musicToggle()">配樂</button><button onclick="musicVol(-.1)">－</button><button onclick="musicVol(.1)">＋</button><button onclick="fs()">全螢幕</button></div><div id="menu"></div><div id="black"></div></div><div id="tbar">'+(window.HOME?'<button class="go" onclick="nav(-1)">‹ 上一步</button><button onclick="leave(HOME)">選站</button><button onclick="menu()">目錄</button>':'<button onclick="DONE.clear();render()">重新開始</button>')+'<button onclick="musicToggle()">配樂</button><button onclick="fs()">全螢幕</button>'+(window.HOME?'<button class="go" onclick="nav(1)">下一步 ›</button>':'')+'</div>');
 // iPad 的 Safari 只有「掛了點擊的元素」才會送出點擊，所以畫面本身要掛一個空的，點畫面才會換頁
 $('#stage').addEventListener('click',()=>{});if(TOUCH)touchOn();fit();await document.fonts.load('700 84px Zhu','恆').catch(()=>{});const h=location.hash.slice(1).split('.').map(Number);if(SCENES[h[0]]){si=h[0];st=Math.min(h[1]||0,total(SCENES[si])-1)}render()}
