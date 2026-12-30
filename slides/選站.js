// 選站地圖：做好的站填檔名，還沒做好的留空（會變灰、不能點）
const STOP=['1_伯利恆.html','2_曠野.html','3_加利利海.html','4_低加坡里.html','5_耶路撒冷.html'],END='6_結尾.html';
const PICK=n=>{const u=n==6?END:n?STOP[n-1]:'0_開頭.html';u?leave(u):sfx('pop')};
window.PICK=PICK;
// 只有這一頁要放地名，耶路撒冷往上移一點，才不會壓到伯利恆的貼紙
const HP=PIN.map((p,i)=>i==4?[p[0]+15,p[1]-75]:p);
SCENES.push({name:'選站地圖',camH:1280,cam:[[960,640,1]],html:()=>`<div class="cam"><div class="map"><img src="圖/地圖.jpg" width="1920" height="1280" alt=""><svg width="1920" height="1280" style="position:absolute;left:0;top:0">${roadSVG}</svg>${HP.map((p,i)=>{const d=DONE.get().includes(i+1);return `<button class="pinb ${STOP[i]?(d?'ok':'todo'):'soon'}" onclick="PICK(${i+1})" style="left:${p[0]}px;top:${p[1]}px"><img src="素材/徽章${i+1}.svg" alt=""><span>${z(PZ[i])}</span></button>`}).join('')}</div></div><img class="homelogo" src="素材/1_完整標題_白色紙底.svg" alt="來跟從我"><button class="openb" style="right:auto;left:50px" onclick="PICK(0)">${z('第一天：開頭')}</button><button class="openb" onclick="PICK(6)">${z('第三天：結尾')}</button>`});
