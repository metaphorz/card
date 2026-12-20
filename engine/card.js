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
  el('b', { textContent: `${card.headline || 'Merry Christmas'}${card.to ? ', ' + card.to : ''}!` }),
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
  let muted = false;
  mute.onclick = () => { muted = !muted; music.setMuted(muted); mute.textContent = muted ? '♪ off' : '♪ on'; };
  const tuck = () => note.classList.toggle('tucked');
  note.onclick = tuck; note.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tuck(); } };
  openBtn.textContent = 'Open'; openBtn.disabled = false; openBtn.focus();
  openBtn.onclick = () => {
    openBtn.disabled = true;
    dispatchEvent(new KeyboardEvent('keydown', { code: 'F13' }));   // inside the gesture: the harness unlocks its paper sounds
    try { music.unlock(); music.start(); } catch (e) { console.warn(e); }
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
