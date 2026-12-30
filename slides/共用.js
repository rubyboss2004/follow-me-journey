// 每一站都會用到的零件：地圖、字幕、小人、紙花、計時器
let DIR='';
const PIN=[[517,860],[1020,935],[1233,325],[1590,400],[660,590]],PN=['伯利恆','曠野','加利利海','低加坡里','耶路撒冷'];
const ROAD='M517 860C680 990 860 1010 1020 935S1010 600 1100 480S1190 400 1233 325S1470 480 1590 400S1500 90 1240 110S780 330 660 590';
const pinHTML=(p,i,c='')=>`<div class="pin ${c}" style="left:${p[0]}px;top:${p[1]}px"><img class="g" src="素材/徽章${i+1}.svg" alt=""><img class="c" src="素材/徽章${i+1}.svg" alt=""></div>`;
// 旅程地圖：now＝現在這一站；done＝這一站已經點亮
const mapHTML=(now,done)=>`<div class="cam"><div class="map"><img src="圖/地圖.jpg" width="1920" height="1280" alt=""><svg width="1920" height="1280" style="position:absolute;left:0;top:0">${roadSVG}</svg>${PIN.map((p,i)=>pinHTML(p,i,i==now?(done?'lit':'now'):DONE.get().includes(i+1)?'':'off')).join('')}</div></div>`;
const roadSVG=`<path class="road" d="${ROAD}" stroke="#D9B27C" stroke-width="34"/><path class="road" d="${ROAD}" stroke="#FFF6E2" stroke-width="22"/><path class="road" d="${ROAD}" stroke="#C38D6A" stroke-width="7" stroke-dasharray="1 24"/>`;
const cap=(i,t,o,c='')=>`<div class="cap ${c}" data-in="${i}"${o?` data-out="${o}"`:''}>${z(t)}</div>`;
const bg=n=>`<div class="cam"><img class="bg" src="圖/${DIR}/${n}.jpg" alt=""><!--fx--></div>`;
const star=(x,y,s,d=0)=>`<div class="star" style="left:${x-s/2}px;top:${y-s/2}px;width:${s}px;height:${s}px;animation-delay:${d}s"></div>`;
const tw=n=>Array.from({length:n},(_,i)=>`<i style="left:${(i*397)%1900}px;top:${(i*211)%620}px;animation-delay:${(i%7)*.4}s"></i>`).join('');
// 小人：藍＝牧羊人（拿牧杖），黃＝博士（頭上有星星）
let STAFF=1; // 第 1 關的藍色小人拿牧杖，其他關不拿
const kid=(x,y,t,s=1,inner='')=>{const c=t?'#F0B23E':'#2F6A9F',d=t?'#C98718':'#1D4A86';return `<g transform="translate(${x} ${y}) scale(${s})">${inner}<path d="M-46 118V44Q-46 0 0 0T46 44V118Q0 134-46 118Z" fill="${c}"/><path d="M-46 118V84Q0 104 46 84V118Q0 134-46 118Z" fill="${d}"/><circle cy="-34" r="42" fill="#F3C8A0"/><path d="M-43-36A43 43 0 0 1 43-36Q20-56-8-50T-43-36Z" fill="#4A2E1C"/><circle cx="-13" cy="-28" r="5" fill="#3a2415"/><circle cx="15" cy="-28" r="5" fill="#3a2415"/><path d="M-9-13Q1-4 11-13" stroke="#A8382B" stroke-width="5" fill="none" stroke-linecap="round"/>${t||!STAFF?'':'<path d="M62 128V-20Q62-52 84-48T96-18" stroke="#8A5C3F" stroke-width="11" fill="none" stroke-linecap="round"/>'}</g>`};
const piece=(x,y,c,s=1)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M-50-50H-16Q-24-78 0-78T16-50H50V-16Q78-24 78 0T50 16V50H-50V16Q-24 24-24 0T-50-16Z" fill="${c}" stroke="#FFF8E7" stroke-width="7" stroke-linejoin="round"/>`;
const burst=Array.from({length:26},(_,i)=>{const a=i/26*6.283,r=420+(i%4)*110;return `<i style="--x:${Math.cos(a)*r|0}px;--y:${Math.sin(a)*r*.75|0}px;background:${['#E8A43C','#2F6A9F','#FFF8E7','#F3D476'][i%4]}"></i>`}).join('');
/* 計時器 */
let tLeft=600,tRun=0;const tShow=()=>{const b=$('#t');if(b){b.textContent=(tLeft/60|0)+':'+String(tLeft%60).padStart(2,'0');b.style.color=tLeft<=30?'#F3D476':'#fff'}};
setInterval(()=>{if(tRun&&tLeft>0){tLeft--;tShow();if(!tLeft){tRun=0;sfx('bell');const b=$('#t');b&&b.classList.add('shake')}}},1000);
const tGo=()=>{tRun^=1;sfx('pop');$('#tg').textContent=tRun?'暫停':'開始'},tAdd=n=>{tLeft=Math.max(60,tLeft+n*60);tShow()};

/* ===== 第 2–5 關共用的場景 ===== */
const an=(id,k,d=5)=>`<style>@keyframes ${id}{${k}}.${id}{animation:${id} ${d}s ease-in-out infinite;transform-box:view-box}</style>`;
const kidB=(x,y,t,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 118V44Q-46 0 0 0T46 44V118Q0 134-46 118Z" fill="${t?'#F0B23E':'#2F6A9F'}"/><path d="M-46 118V84Q0 104 46 84V118Q0 134-46 118Z" fill="${t?'#C98718':'#1D4A86'}"/><circle cy="-34" r="43" fill="#4A2E1C"/></g>`;
const im=(n,st,at='')=>`<img src="素材/${n}.svg" style="position:absolute;${st}" ${at} alt="">`;
const S_GO=(i,t,note)=>({name:'旅程地圖：出發',tag:'出發',n:2,cam:[[960,640,1],[PIN[i][0],PIN[i][1]-60,1.9]],camH:1280,snd:['','ding'],html:()=>mapHTML(i)+cap(1,t),note});
const S_PLACE=o=>({name:PN[o.i],tag:'出發',n:3,say:{1:o.say},snd:['','ding','pop'],html:`<div class="fill sky">${tw(40)}<img data-in="0" style="position:absolute;left:80px;top:150px;height:850px;--d:.3s" src="素材/${o.img}.svg" alt=""><div style="position:absolute;left:850px;right:40px;top:${o.fs<200?185:150}px;text-align:center;color:#fff"><div data-in="0" class="pop" style="--d:.6s;font-size:${o.fs}px;line-height:1.35;white-space:nowrap">${z(o.t)}</div><div data-in="0" style="--d:1s;font-size:${o.fs2||104}px;color:#F3D476;white-space:nowrap">${z(o.sub)}</div></div>
 <div class="card" data-in="1" style="left:920px;top:660px;width:900px;height:300px;padding:34px 150px 34px 40px;text-align:center;background:var(--c)"><img src="素材/${o.say}.svg" style="height:130px;max-width:700px" alt=""><div style="color:#fff;font-size:60px;margin-top:8px;white-space:nowrap">${o.rom}</div>${spk().replace('class="spk"','class="spk" style="top:auto;bottom:26px;right:28px;width:108px;height:108px;background:#192C50"')}</div>
 <div class="card" data-in="2" style="left:920px;top:660px;width:900px;height:300px"><img src="素材/${o.icon}.svg" style="position:absolute;left:30px;top:40px;height:220px;width:250px;object-fit:contain" alt=""><div style="position:absolute;left:290px;right:15px;top:${o.mt||34}px;font-size:${o.mfs||78}px;text-align:center;line-height:1.5">${z(o.mean)}</div></div></div>`,note:o.note});
const S_RULE=(L,note)=>({name:'遊戲規則',tag:'聽規則',mus:'game',n:L.length,cls:'pap',snd:L.map(()=>'pop'),html:()=>L.map(([t,d],i)=>`<div class="rule" data-in="${i}" data-out="${i+1}"><span class="n">${i+1}</span><p>${z(t)}</p></div><div class="demo" data-in="${i}" data-out="${i+1}">${d()}</div>`).join('')+`<div class="dots">${L.map(()=>'<b></b>').join('')}</div>`,go:(e,k)=>$$('.dots b',e).forEach((b,i)=>b.classList.toggle('on',i==k)),note});
// 今日希伯來語：L＝第二步以後的說明
const S_HEB=(o)=>({name:'今日希伯來語：'+o.name,tag:'今日希伯來語',n:o.L.length+1,say:{0:o.say},cls:'pap',snd:['','ding','pop','pop'],html:`<div class="card" style="left:130px;top:170px;width:1660px;height:850px;text-align:center"><img data-in="0" class="pop" src="素材/${o.say}.svg" style="height:230px;max-width:1300px;display:block;margin:70px auto 26px;--d:.4s" alt=""><div data-in="0" style="--d:.8s;font-size:130px;line-height:1.25">${o.rom}</div>${o.L.map((t,i)=>`<div data-in="${i+1}" ${i<o.L.length-1?`data-out="${i+2}"`:''} style="position:absolute;left:20px;right:20px;bottom:${o.b||70}px;font-size:${o.fs||100}px;line-height:1.5">${z(t)}</div>`).join('')}${spk()}</div>`,note:o.note});
const S_PASS=(i,note)=>({name:'過關！',tag:'過關',mus:'happy',n:2,cls:'sky',snd:['win','stamp'],html:()=>tw(40)+`<div class="burst on" style="top:460px">${burst}</div><div data-in="0" data-out="1" class="center pop" style="top:320px;font-size:260px;color:#F3D476;line-height:1.4">${z('過關了！')}</div><div data-in="1" class="fade" style="position:absolute;left:310px;top:140px;width:1300px"><img src="素材/名牌背面_藍.png" style="width:1300px;border-radius:18px;display:block" alt="">${[...Array(i).keys()].filter(j=>DONE.get().includes(j+1)).map(j=>stk(j,'')).join('')}</div><img data-in="1" class="stamp" src="素材/徽章${i+1}.svg" style="position:absolute;width:290px;left:${310+STK[i][0]*1.0833-145}px;top:${137+STK[i][1]*1.0833-145}px" alt=""><div class="cap" data-in="1" style="--d:1.1s">${z(`貼上${PZ[i]}的<span class="r">貼紙</span>！`)}</div>`,note});
const STK=[[183,366],[391,195],[600,366],[808,195],[1017,366]],PZ=['伯利恆','曠野','加利利海','低加坡里','耶路撒^1冷'];
const stk=(j)=>`<img src="素材/徽章${j+1}.svg" style="position:absolute;width:290px;left:${STK[j][0]*1.0833-145}px;top:${STK[j][1]*1.0833-148}px" alt="">`;
const S_LIT=(i,note,t='旅程繼續往前走！')=>({name:'地圖：點亮'+PN[i],tag:'過關',n:2,mus:'happy',cam:[[PIN[i][0],PIN[i][1]-60,1.7],[960,640,1]],camH:1280,snd:['win','pop'],html:()=>mapHTML(i,1)+cap(1,t),go:()=>DONE.add(i+1),note});
// 每個計時畫面有自己的時間：第一次進來時設好分鐘數
let tKey='';const tSet=(k,m)=>{if(tKey!=k){tKey=k;tLeft=m*60;tRun=0}};
const clock=(st='')=>`<div class="clock" style="${st}"><b id="t"></b><button id="tg" onclick="tGo()">${tRun?'暫停':'開始'}</button><button onclick="tAdd(1)">＋1 分</button><button onclick="tAdd(-1)">－1 分</button></div>`;
SFX.wind=()=>{noise(2.2,260,900,.3);noise(2.6,900,260,.3,1.5)};LV.wind=.5;
