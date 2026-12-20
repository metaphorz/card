// card / engine / card.js: the page round a card. Reads the card's JSON (to, from, headline, message, theme), shows a
// paper cover while the world prints, and on "Open" folds the cover away, raises the pop-up world, starts the music and
// slides the message in. ?capture skips the cover and opens by itself (review frames).
const card = JSON.parse(document.getElementById('card').textContent);
const Q = new URLSearchParams(location.search), capture = Q.has('capture');
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
if (capture) { document.body.classList.add('capture'); card.auto = true; }

const COVER_ART = `<svg viewBox="0 0 120 130" aria-hidden="true"><g fill="#2f6a55"><path d="M60 14 84 50H36z"/><path d="M60 36 92 80H28z"/><path d="M60 62 100 112H20z"/></g>
<g fill="#f4f6fa"><path d="M60 14 70 29q-5 4-10 0-5 4-10 0z"/><path d="M60 36 74 55q-7 5-14 0-7 5-14 0z"/><path d="M60 62 78 85q-9 6-18 0-9 6-18 0z"/></g>
<rect x="54" y="112" width="12" height="14" fill="#5b3b2c"/><path fill="#e0ad3e" d="m60 2 3.2 7.4 8 .7-6 5.3 1.8 7.8-7-4.1-7 4.1 1.8-7.800-6-5.300 8-.7z"/>
<g fill="#b8332f"><circle cx="50" cy="70" r="4"/><circle cx="72" cy="94" r="4"/><circle cx="62" cy="46" r="3.5"/></g><g fill="#e0ad3e"><circle cx="70" cy="70" r="3.5"/><circle cx="44" cy="98" r="4"/></g></svg>`;

const openBtn = el('button', { id: 'open', disabled: true, textContent: 'Unfolding…' });
const front = el('div', { id: 'front' }, el('small', { textContent: card.coverLine || 'A pop-up card for' }), el('h1', { textContent: card.to || 'You' }));
front.insertAdjacentHTML('beforeend', COVER_ART); front.append(openBtn);
const cover = el('div', { id: 'cover' }, front);
const note = el('div', { id: 'note', role: 'button', tabIndex: 0, title: 'Tap to tuck the note away' },
  el('b', {}, `${card.headline || 'Merry Christmas'}${card.to ? ', ' : '!'}`, ...(card.to ? [el('span', { className: 'names', textContent: `${card.to}!` })] : [])),   // the names never break across lines
  ...(card.message ? [el('p', { textContent: card.message })] : []), ...(card.from ? [el('i', { textContent: card.from })] : []));
const mute = el('button', { className: 'tab', textContent: '♪ on', title: 'Music on / off' });
document.body.append(cover, note, mute);
// the name stays on one line: shrink it until it fits the cover's width (again if the window changes shape)
const nameEl = front.querySelector('h1');
const fitName = () => { nameEl.style.fontSize = ''; let px = parseFloat(getComputedStyle(nameEl).fontSize); while (nameEl.scrollWidth > nameEl.clientWidth + 1 && px > 12) nameEl.style.fontSize = `${px -= 1}px`; };
fitName(); addEventListener('resize', fitName); document.fonts?.ready.then(fitName);

const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
try {
  await frame();                                           // the cover paints before the world prints (a few seconds)
  const theme = await import(`./themes/${/^[a-z0-9-]+$/.test(card.theme || '') ? card.theme : 'xmas'}.js`);
  const world = theme.build(card);
  const { FeltPianoPlayer } = await import('papercraft/lib/paper-music.js');
  const music = new FeltPianoPlayer(world.score);
  // ---- sound on phones ----------------------------------------------------------------------------------------------
  // iPhones and iPads (Safari and Chrome alike) mute Web Audio while the ring / silent switch is on silent unless the
  // page says it plays media: audioSession where the browser has it, otherwise a silent looping <audio> element that is
  // started inside the tap. The music's AudioContext is made here, before the tap, at the device's own sample rate, and
  // its notes are synthesised while the cover is up, so the first bar plays as soon as the card is opened.
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* not supported */ }
  const iOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let keepAwake = null;
  if (iOS && !navigator.audioSession) {
    const n = 4000, wav = new Uint8Array(44 + n), v = new DataView(wav.buffer);                      // half a second of silence, 8 kHz mono
    [[0, 0x52494646], [8, 0x57415645], [12, 0x666d7420], [36, 0x64617461]].forEach(([o, x]) => v.setUint32(o, x));
    v.setUint32(4, 36 + n, true); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true);
    v.setUint16(32, 1, true); v.setUint16(34, 8, true); v.setUint32(40, n, true); wav.fill(128, 44);
    keepAwake = Object.assign(new Audio(URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }))), { loop: true }); keepAwake.setAttribute('playsinline', '');
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null; try { ctx = new AC(); music.unlock(ctx); } catch (e) { console.warn('no audio', e); }
  // wake(): inside any tap, and whenever the page comes back to the front (iOS suspends audio when it leaves)
  const wake = () => {
    dispatchEvent(new KeyboardEvent('keydown', { code: 'F13' }));   // the harness unlocks / resumes its paper sounds on a key event
    if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
    if (keepAwake && keepAwake.paused) keepAwake.play().catch(() => {});
  };
  let opened = false;
  addEventListener('pointerdown', () => { if (opened) wake(); }, true);
  document.addEventListener('visibilitychange', () => { if (opened && !document.hidden) wake(); });
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });   // back from the page cache: start again at the cover, where a tap can start the sound
  (async () => {                                                    // the notes, one per task, while the cover is up
    const { feltBuffer } = await import('papercraft/lib/paper-music.js'), sc = music.score, pitches = new Set();
    for (const bar of sc.bars) { for (const m of bar.chord || []) pitches.add(m); for (const [, m] of bar.bass || []) pitches.add(m); for (const [, m] of bar.melody || []) pitches.add(m); }
    for (const m of pitches) { if (!ctx || music.running) break; feltBuffer(ctx, music.cache, m, { seed: sc.seed }); await new Promise((r) => setTimeout(r, 0)); }
  })();
  let muted = false;
  mute.onclick = () => { muted = !muted; music.setMuted(muted); mute.textContent = muted ? '♪ off' : '♪ on'; };
  const tuck = () => note.classList.toggle('tucked');
  note.onclick = tuck; note.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tuck(); } };
  openBtn.textContent = 'Open'; openBtn.disabled = false; openBtn.focus();
  openBtn.onclick = () => {
    openBtn.disabled = true;
    opened = true; wake();                                         // inside the gesture: audio may start now
    try { music.start(); } catch (e) { console.warn(e); }
    cover.classList.add('gone');
    setTimeout(() => world.open(), 450);
    setTimeout(() => mute.classList.add('on'), 2500);
    setTimeout(() => note.classList.add('up'), 450 + ((world.openSeconds ?? 5) + 1.4) * 1000);
    setTimeout(() => cover.remove(), 2400);
  };
} catch (e) {
  console.error(e);
  cover.remove(); document.body.append(el('p', { id: 'oops', textContent: 'This card needs a browser with WebGL to unfold. Try another browser or device.' }));
}
