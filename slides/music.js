// 配樂：全部由程式即時合成（原創旋律），不用音樂檔、沒有版權問題。
// 三種情境：story 故事（安靜）、game 遊戲（輕快）、happy 過關（開心）
const MOOD = {
  story: { bpm: 72, vol: .5,
    ch: [[50,57,62,65],[46,53,58,62],[53,57,60,65],[48,55,60,64],[43,50,58,62],[50,57,62,65],[45,52,57,61],[45,52,57,61]],
    me: ['74 0 77 0 76 0 74 0','74 0 0 0 70 0 72 0','69 0 72 0 77 0 76 0','76 0 0 0 72 0 0 0','74 0 0 70 0 0 74 0','77 0 76 0 74 0 69 0','73 0 76 0 73 0 69 0','69 0 0 0 0 0 0 0'] },
  game: { bpm: 122, vol: .75, beat: 1,
    ch: [[50,57,62,65],[50,57,62,65],[43,55,58,62],[50,57,62,65],[46,53,58,62],[48,55,60,64],[45,57,61,64],[50,57,62,65]],
    me: ['74 74 77 76 74 0 69 0','74 76 77 79 81 0 81 0','82 81 79 77 79 0 74 0','77 76 74 76 77 0 74 0','74 77 82 81 77 0 74 0','76 79 76 72 76 0 79 0','76 73 76 79 76 0 73 0','74 0 69 0 74 0 0 0'] },
  happy: { bpm: 104, vol: .8, beat: 1,
    ch: [[50,57,62,66],[45,57,61,64],[47,54,59,62],[43,55,59,62],[50,57,62,66],[43,55,59,62],[45,57,61,64],[50,57,62,66]],
    me: ['74 0 78 81 0 78 74 0','73 0 76 81 0 76 73 0','74 0 78 83 0 81 78 0','79 0 78 76 0 74 71 0','74 78 81 86 0 81 78 0','83 0 81 79 0 78 76 0','76 0 78 79 0 76 73 0','74 0 0 78 0 0 74 0'] },
};
const hz = n => 440 * 2 ** ((n - 69) / 12);
function tone(c, out, n, t, d, v, type, attack = .008) {
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = hz(n);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + attack);
  g.gain.exponentialRampToValueAtTime(.0005, t + d);
  o.connect(g).connect(out); o.start(t); o.stop(t + d + .05);
}
function shaker(c, out, t, v) {
  if (!c._nz) { const b = c._nz = c.createBuffer(1, c.sampleRate * .12, c.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length) ** 3; }
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = c._nz; f.type = 'highpass'; f.frequency.value = 5500; g.gain.value = v;
  s.connect(f).connect(g).connect(out); s.start(t);
}
function drum(c, out, t, v) {
  const o = c.createOscillator(), g = c.createGain();
  o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(52, t + .12);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + .28);
  o.connect(g).connect(out); o.start(t); o.stop(t + .3);
}
// 排一個小節（八個八分音符），回傳這小節多長
function playBar(c, out, name, k, t) {
  const m = MOOD[name], e = 30 / m.bpm, ch = m.ch[k % 8], me = m.me[k % 8].split(' ').map(Number), pass = (k >> 3) % 3;
  for (const n of ch.slice(1)) tone(c, out, n, t, e * 9, m.beat ? .022 : .04, 'sine', e * 1.5);
  if (m.beat) {
    for (const i of [0, 4]) { drum(c, out, t + i * e, .3); tone(c, out, ch[0] - (i && name == 'game' ? 5 : 0), t + i * e, e * 3, .16, 'triangle'); }
    for (const i of [2, 6]) { for (const n of ch.slice(1)) tone(c, out, n + 12, t + i * e, e * 1.4, .035, 'triangle'); shaker(c, out, t + i * e, .13); }
    for (const i of [1, 3, 5, 7]) shaker(c, out, t + i * e, .05);
  } else {
    tone(c, out, ch[0], t, e * 8, .13, 'triangle', .02);
    [0, 1, 2, 3, 2, 1, 2, 3].forEach((q, i) => tone(c, out, ch[q] + (q ? 12 : 0), t + i * e, e * 5, i ? .05 : .07, 'triangle'));
  }
  // 三輪裡有一輪旋律休息，聽久不膩
  if (pass != 2) me.forEach((n, i) => { if (n) { tone(c, out, n + (pass == 1 && m.beat ? 12 : 0), t + i * e, e * (m.beat ? 2.6 : 5), m.beat ? .1 : .085, 'triangle'); tone(c, out, n + 12, t + i * e, e * 1.6, .025, 'sine'); } });
  return e * 8;
}
// 一點點回音，聽起來不會那麼乾
function room(c, dest) {
  const n = c.sampleRate * 1.8 | 0, b = c.createBuffer(2, n, c.sampleRate);
  for (let j = 0; j < 2; j++) { const a = b.getChannelData(j); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
  const inp = c.createGain(), cv = c.createConvolver(), wet = c.createGain(), lp = c.createBiquadFilter();
  cv.buffer = b; wet.gain.value = .3; lp.type = 'lowpass'; lp.frequency.value = 3600;
  inp.connect(lp); lp.connect(dest); lp.connect(cv).connect(wet).connect(dest); return inp;
}
let musOn = true, musVol = .5, musNow = null, musWant = 'story', musMaster = null, musIn = null, musDuck = null;
function mood(name) {
  musWant = name;
  if (!AC || !musOn || (musNow && musNow.name == name)) return;
  if (!musMaster) { musMaster = AC.createGain(); musMaster.gain.value = musVol; musMaster.connect(AC.destination); musDuck = AC.createGain(); musDuck.connect(musMaster); musIn = room(AC, musDuck); }
  stopMood();
  const g = AC.createGain(), t = AC.currentTime, me = { name, g, k: 0, nx: t + .15 };
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(MOOD[name].vol, t + 1.5); g.connect(musIn);
  const tick = () => { if (me.nx < AC.currentTime) me.nx = AC.currentTime + .1; while (me.nx < AC.currentTime + 2) me.nx += playBar(AC, g, name, me.k++, me.nx); };
  tick(); me.id = setInterval(tick, 400); musNow = me;
}
function stopMood() {
  if (!musNow) return; const m = musNow, t = AC.currentTime; musNow = null; clearInterval(m.id);
  m.g.gain.cancelScheduledValues(t); m.g.gain.setValueAtTime(m.g.gain.value, t); m.g.gain.linearRampToValueAtTime(0, t + 1.2);
  setTimeout(() => m.g.disconnect(), 1500);
}
function musicToggle() { musOn = !musOn; ac(); musOn ? mood(musWant) : stopMood(); hint(musOn ? '配樂：開' : '配樂：關'); }
function musicVol(d) { musVol = Math.max(.1, Math.min(1, Math.round((musVol + d) * 10) / 10)); if (musMaster) musMaster.gain.setTargetAtTime(musVol, AC.currentTime, .1); if (SB) SB.gain.setTargetAtTime(musVol * 2, AC.currentTime, .1); hint('音量 ' + musVol * 10); }
function hint(t) { const h = $('#hint'); h.textContent = t; h.classList.add('on'); clearTimeout(hint.t); hint.t = setTimeout(() => h.classList.remove('on'), 1200); }
