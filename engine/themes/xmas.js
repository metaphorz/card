// card / themes / xmas.js: a snowy clearing at blue hour. A great decorated tree, a small steam train circling it on
// a printed track, presents at its foot, two cottages with lit windows, and a banner with the recipient's name.
//
// PAPER SPEC
// BRIEF    a Christmas card for one named person: snow, evening, warm windows, a toy steam engine going round the tree
// SUBJECT  the tree and the train ring; the reader looks at the train first, then the name on the banner
// STOCK    cool cardstock (#eef1f6), quiet fibre
// PALETTE  snow #dfe6f0 / wash #c2cee2 / deep #a9b8d4, spruce #2f6a55 + #3f8468, red #c23b34, gold #e8b84a,
//          cream #f6ecd6, timber #8a4b3a, trunk #5b3b2c, navy ink #232a48, window #ffc45a
// LIGHT    low warm key from the left (blue hour), cool periwinkle fill, shadows navy-blue, lamps and lit panes
// LENS     26 deg, pitch 46, sharp band across the ring and the banner
// FORMAT   a live page: phones in portrait first, desktop 16:9 second
// GROUND   snow with blue washes, a printed circular track (ballast, sleepers, two rails), footprints, a frozen pond
// LAYOUT   tree at the ring's centre, banner in front of the ring, cottages left and right behind, pines all round
// MOTION   everything rises from flat when the card is opened; then the train runs (rotation about the ring only)
// LIFE     snowfall, chimney smoke, the engine's steam trail, a little low mist
// TYPES    crosses (tree, pines, train cars), box folds (cottages), prisms (presents), stacks (drifts), cards
// SOUND    paper flaps + a slow felt piano
// BANNED   gloss, grey shadows, saturated green, a sky or horizon, stamped clones
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { prismFold, boxFold, makeCard, paperMaterial } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from '../harness.js';

const C = {
  ground: '#dfe6f0', wash: '#c2cee2', washB: '#d3dcec', deep: '#a9b8d4', snow: '#f4f6fa', snowB: '#dbe3f0',
  pine: '#2f6a55', pineB: '#3f8468', pineC: '#275a4c', red: '#c23b34', redD: '#8f2a2a', gold: '#e8b84a', cream: '#f6ecd6',
  timber: '#8a4b3a', timberB: '#a2604a', trunk: '#5b3b2c', ink: '#232a48', window: '#ffc45a', slate: '#5a6a8c',
  iron: '#2e3550', ice: '#b7cde0', iceDeep: '#93b0cc',
};
const D = P2.draw2;
const TREE = [0, -6], RING = 6;                       // the tree, and the radius of the track round it

export const SCORE = {   // a slow original piece in G: one broken chord a bar, a few melody notes
  bpm: 64, gain: 0.5, wet: 0.36, reverbDuration: 3, seed: 12,
  bars: [
    { beats: 4, chord: [43, 50, 55, 59], melody: [[0, 62], [2, 67], [3, 66]] },
    { beats: 4, chord: [40, 47, 55, 59], melody: [[0, 64], [2.5, 62]] },
    { beats: 4, chord: [36, 48, 52, 55], melody: [[0, 60], [2, 64], [3, 67]] },
    { beats: 4, chord: [38, 45, 54, 57], melody: [[0, 66], [2.5, 62]] },
    { beats: 4, chord: [35, 47, 50, 55], melody: [[0, 62], [1.5, 67], [3, 71]] },
    { beats: 4, chord: [36, 48, 52, 57], melody: [[0, 69], [2, 67], [3, 64]] },
    { beats: 4, chord: [33, 45, 48, 52], melody: [[0, 64], [2, 60]] },
    { beats: 4, chord: [38, 45, 50, 54], melody: [[0, 62], [2.5, 57]] },
  ],
};

export function build(card) {
  const phone = Math.min(innerWidth, innerHeight) < 600;
  const H = createHarness({
    ground: C.ground, stock: '#eef1f6', autoOpen: false, subject: [0, -2], focus: [0, 1.5, -0.8],
    view: { pitch: 46, dist: 46, target: [0, 2.6, -3.4] }, bounds: { x0: -60, x1: 60, z0: -60, z1: 36 },
    lens: { focusBand: 0.38, aoTint: '#243a7a', greenDesat: 0.1, edgeLineColor: '#8f9cc4', ...(phone ? { taps: 24 } : {}) },
    moods: { ...MOODS, eve: { key: '#ffcfa4', ki: 2.7, dir: [-0.82, 0.62, 0.5], fill: '#8795d6', fi: 1.25, sky: '#aab6ee', skyG: '#5c6496', si: 0.95,
      leak: '#3f4f9a', glow: 1.1, lamp: 3.0,
      post: { exposure: 0.93, tint: [1.0, 0.985, 1.03], saturation: 1.02, haze: '#8390c6', hazeStart: 26, hazeEnd: 84, hazeAmount: 0.42,
        vignette: 0.14, vignetteColor: '#10143a', shadowTint: '#18245a', shadowLift: 0.035 } } },
    mood: 'eve', light: { distance: 120 },
  });
  const { flags } = H;
  let rnd = P2.rng(77);
  const between = (a, b) => a + rnd() * (b - a);
  // every piece joins the stage that is current when it is made; open() raises the stages one after another
  const STAGES = { ground: [], woods: [], homes: [], props: [], gifts: [], tree: [], train: [], banner: [] };
  let STAGE = 'props';
  const popup = (pts, paint, o = {}) => { const h = H.popup(pts, paint, o); STAGES[STAGE].push(h); return h; };
  const stack = (x, z, layers, o) => { const hs = H.stack(x, z, layers, o); STAGES[STAGE].push(...hs); return hs; };
  const label = (g, s, x, y, size, color, { weight = 700, style = '', font = 'Georgia, "Times New Roman", serif' } = {}) => {
    g.save(); g.translate(x, y); g.scale(size / 100, -size / 100); g.font = `${style} ${weight} 100px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = color; g.fillText(s, 0, 0); g.restore();
  };
  const textWidth = (s, style, weight) => { const g = document.createElement('canvas').getContext('2d'); g.font = `${style} ${weight} 100px Georgia, "Times New Roman", serif`; return g.measureText(s).width / 100; };

  // ---- the printed ground: snow, the track ring, footprints, a frozen pond ----------------------------------------
  const POND = { x: -17, z: 4.5, rx: 5, rz: 2.8 };
  const pondPts = (k = 1) => Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 6.283, w = 1 + 0.08 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5); return [POND.x + Math.cos(a) * POND.rx * k * w, POND.z + Math.sin(a) * POND.rz * k * w]; });
  const pathX = (z) => 1.5 + Math.sin(z * 0.22 + 0.6) * 2.2 + Math.sin(z * 0.41) * 0.9;   // footprints coming up from the bottom edge
  H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, drifts, water }) => {
    washes([C.wash, C.wash, C.washB, C.deep, '#eef2f8']);
    water(pondPts(), { colors: [C.ice, C.iceDeep], rim: '#f6f8fc', marks: 'cracks', markColor: 'rgba(245,250,255,0.85)' });
    // the track: a torn ballast ring, sleepers across it, two rails
    const ring = (rad, n = 90) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283; return [TREE[0] + Math.cos(a) * rad, TREE[1] + Math.sin(a) * rad]; });
    torn(ring(RING + 1.0), '#c9d2e2', 'rgba(250,252,255,0.8)');
    torn(ring(RING - 1.0), C.ground, 'rgba(250,252,255,0.8)');
    for (let i = 0; i < 44; i++) {
      const a = i / 44 * 6.283 + (r() - 0.5) * 0.02;
      g.save(); g.translate(X(TREE[0] + Math.cos(a) * RING), Z(TREE[1] + Math.sin(a) * RING)); g.rotate(a);
      g.fillStyle = P2.rgba('#33211a', 0.25); g.fillRect(-0.74 * ppu, -0.1 * ppu, 1.5 * ppu, 0.3 * ppu);
      g.fillStyle = i % 3 ? '#7a513a' : '#8a5e44'; g.fillRect(-0.72 * ppu, -0.14 * ppu, 1.44 * ppu, 0.28 * ppu); g.restore();
    }
    for (const dr of [-0.46, 0.46]) {
      g.strokeStyle = P2.rgba('#1c2238', 0.35); g.lineWidth = 0.2 * ppu; g.beginPath(); g.arc(X(TREE[0]) + 0.05 * ppu, Z(TREE[1]) + 0.06 * ppu, (RING + dr) * ppu, 0, 6.3); g.stroke();
      g.strokeStyle = '#5d6684'; g.lineWidth = 0.14 * ppu; g.beginPath(); g.arc(X(TREE[0]), Z(TREE[1]), (RING + dr) * ppu, 0, 6.3); g.stroke();
      g.strokeStyle = 'rgba(236,242,252,0.75)'; g.lineWidth = 0.04 * ppu; g.beginPath(); g.arc(X(TREE[0]) - 0.03 * ppu, Z(TREE[1]) - 0.03 * ppu, (RING + dr) * ppu, 0, 6.3); g.stroke();
    }
    // footprints: pairs of small blue dents along a wandering line from the bottom edge to the banner
    for (let z = 7.5, k = 0; z < 34; z += 0.62, k++) {
      const x = pathX(z) + (k % 2 ? 0.22 : -0.22), a = Math.atan2(pathX(z + 0.3) - pathX(z - 0.3), 0.6);
      g.save(); g.translate(X(x), Z(z)); g.rotate(-a); g.fillStyle = P2.rgba('#8fa2c8', 0.7); g.beginPath(); g.ellipse(0, 0, 0.13 * ppu, 0.22 * ppu, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(250,252,255,0.8)'; g.beginPath(); g.ellipse(0.04 * ppu, 0.05 * ppu, 0.1 * ppu, 0.17 * ppu, 0, 0, 7); g.fill(); g.restore();
    }
    drifts((x, y) => {                                                   // sparkle ticks and wind dashes gathered in drifts
      if (r() < 0.6) { g.strokeStyle = P2.rgba('#9fb0d2', 0.6); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y - 2, x + 12 + r() * 8, y); g.stroke(); }
      else { g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(x, y, 1.3 + r() * 1.2, 0, 7); g.fill(); }
    });
  });

  // ---- the pieces --------------------------------------------------------------------------------------------------
  // one tier of a conifer: an apex over a scalloped lower edge; its snow cap: the top of the same tier with drips
  const tier = (g, yb, w, h, lobes = 5) => {
    g.beginPath(); g.moveTo(0, yb + h); g.lineTo(w / 2, yb + 0.12);
    for (let i = 0; i < lobes; i++) { const x0 = w / 2 - (i / lobes) * w, x1 = w / 2 - ((i + 1) / lobes) * w; g.quadraticCurveTo((x0 + x1) / 2, yb - 0.3 - (i % 2) * 0.12, x1, yb + 0.12); }
    g.closePath(); g.fill();
  };
  const cap = (g, yb, w, h, k = 0.5, lean = 0) => {
    const y0 = yb + h * (1 - k), hw = (w / 2) * k * 0.98;
    g.beginPath(); g.moveTo(0, yb + h); g.lineTo(hw, y0 + 0.1);
    for (let i = 0; i < 4; i++) { const x0 = hw - (i / 4) * 2 * hw, x1 = hw - ((i + 1) / 4) * 2 * hw; g.quadraticCurveTo((x0 + x1) / 2 + lean, y0 - 0.22 - ((i + 1) % 2) * 0.16, x1, y0 + 0.1); }
    g.closePath(); g.fill();
  };
  const star5 = (g, x, y, R) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * 0.46 : R; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); };

  const conifer = ({ w, h, tiers, seed, snow = 0.5, tones = [C.pine, C.pineB] }) => P2.drawnPiece((g, ink) => {
    const r = P2.rng(seed), trunkH = h * 0.14;
    g.fillStyle = ink(C.trunk); D.rect(g, -w * 0.055, 0, w * 0.11, trunkH + 0.5, 0.05);
    for (let i = 0; i < tiers; i++) {
      const t = i / tiers, yb = trunkH + t * (h - trunkH) * 0.92, tw = w * (1 - t * 0.72) * (0.94 + r() * 0.1), th = (h - trunkH) / tiers * 1.75 * (1 - t * 0.15);
      g.fillStyle = ink(tones[i % 2]); tier(g, yb, tw, Math.min(th, h - yb));
      g.fillStyle = ink(P2.shade(tones[i % 2], -0.28), 'print');
      for (let q = 0; q < 6; q++) { const x = (r() - 0.5) * tw * 0.6, y = yb + 0.25 + r() * th * 0.3; D.rect(g, x, y, 0.07, 0.34); }
      g.fillStyle = ink(i % 2 ? C.snow : '#e9eef6'); cap(g, yb, tw, Math.min(th, h - yb), snow + r() * 0.12, (r() - 0.5) * 0.2);
    }
  }, { w: w + 0.6, h: h + 0.3, name: 'conifer' });

  // the great tree: seven tiers, garlands, baubles, lights that glow, a gold star
  const TH = 11, TW = 7.2;
  const baubles = []; { const r = P2.rng(9); for (let i = 0; i < 26; i++) { const t = 0.05 + r() * 0.8, y = 1.6 + t * (TH - 2.6), half = TW / 2 * (1 - t * 0.74) * 0.8; baubles.push([(r() * 2 - 1) * half, y, i % 3, 0.17 + r() * 0.07]); } }
  const [treePts, treeBase] = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.trunk); D.rect(g, -0.42, 0, 0.84, 2.0, 0.08);
    g.fillStyle = ink(C.red); D.poly(g, [[-0.95, 0], [0.95, 0], [0.75, 0.75], [-0.75, 0.75]]);        // a red tub
    g.fillStyle = ink(C.gold, 'print'); D.rect(g, -0.84, 0.3, 1.68, 0.1);
    const n = 7;
    for (let i = 0; i < n; i++) {
      const t = i / n, yb = 1.3 + t * (TH - 2.0) * 0.93, tw = TW * (1 - t * 0.74), th = 2.6 - t * 0.7;
      g.fillStyle = ink(i % 2 ? C.pineB : C.pine); tier(g, yb, tw, th, 6);
      g.fillStyle = ink(P2.shade(C.pineC, -0.2), 'print'); for (let q = 0; q < 9; q++) D.rect(g, (q / 8 - 0.5) * tw * 0.7, yb + 0.3 + (q % 3) * 0.22, 0.08, 0.36);
      g.fillStyle = ink(C.snow); cap(g, yb, tw, th, 0.34, i % 2 ? 0.12 : -0.12);
      g.fillStyle = ink(C.gold, 'print');                                                             // a garland: a sagging row of beads
      for (let q = 0; q <= 12; q++) { const u = q / 12 - 0.5; D.ell(g, u * tw * 0.78, yb + 0.72 - Math.cos(u * Math.PI) * 0.34, 0.075, 0.075); }
    }
    for (const [x, y, k, rr] of baubles) { g.fillStyle = ink([C.red, C.gold, C.cream][k]); D.ell(g, x, y, rr, rr); }
    g.fillStyle = ink(C.gold); star5(g, 0, TH - 0.15, 0.78);
    g.fillStyle = ink('#fff3c4', 'print'); star5(g, 0, TH - 0.15, 0.36);
  }, { w: TW + 0.8, h: TH + 0.9, name: 'great tree' });
  const treePaint = (P) => { treeBase(P); P.glow((g) => { star5(g, 0, TH - 0.15, 0.7); for (const [x, y, k, rr] of baubles) if (k === 1) D.ell(g, x, y, rr * 0.8, rr * 0.8); }); };

  // the train: every car a slotted cross (a side view along the track + a front view across it), drawn facing +x
  // two(draw, opts) -> [outline, print, the same print mirrored for the card's back]: both faces of a car are printed
  const two = (draw, o) => { const [pts, paint] = P2.drawnPiece(draw, o); return [pts, paint, P2.drawnPiece((g, ink) => { g.save(); g.scale(-1, 1); draw(g, ink); g.restore(); }, o)[1]]; };
  const wheel = (g, ink, x, rr, hub = C.red) => { g.fillStyle = ink(C.iron); D.ell(g, x, rr, rr, rr); g.fillStyle = ink(hub, 'print'); D.ell(g, x, rr, rr * 0.62, rr * 0.62); g.fillStyle = ink(C.gold, 'print'); D.ell(g, x, rr, rr * 0.2, rr * 0.2); };
  const engineSide = two((g, ink) => {
    g.fillStyle = ink(C.iron); D.poly(g, [[1.3, 0.62], [1.92, 0.04], [1.3, 0.04]]);                    // the cowcatcher
    g.fillStyle = ink(C.redD); D.rect(g, -1.5, 0.36, 2.9, 0.3, 0.05);                                 // the frame
    g.fillStyle = ink(C.iron); D.rect(g, -0.35, 0.62, 1.7, 0.86, 0.3);                                // the boiler
    g.fillStyle = ink(C.gold, 'print'); for (const x of [0.02, 0.5, 0.98]) D.rect(g, x, 0.62, 0.07, 0.86);
    g.fillStyle = ink(C.iron); D.rect(g, 0.84, 1.4, 0.28, 0.62); D.poly(g, [[0.72, 2.0], [1.24, 2.0], [1.14, 1.8], [0.82, 1.8]]);   // the funnel
    g.fillStyle = ink(C.gold); D.ell(g, 0.34, 1.5, 0.2, 0.2);                                         // the dome
    g.fillStyle = ink(C.red); D.rect(g, -1.45, 0.62, 1.15, 1.42, 0.06);                               // the cab
    g.fillStyle = ink(C.pine); D.rect(g, -1.62, 2.0, 1.5, 0.2, 0.06);                                 // its roof
    g.fillStyle = ink(C.snow); D.rect(g, -1.58, 2.14, 1.42, 0.14, 0.07);
    g.fillStyle = ink(C.window, 'print'); D.rect(g, -1.2, 1.25, 0.62, 0.52, 0.06);
    g.fillStyle = ink(C.gold, 'print'); D.rect(g, -1.45, 0.98, 1.15, 0.07); D.ell(g, 1.26, 1.3, 0.11, 0.11);
    wheel(g, ink, -0.95, 0.46); wheel(g, ink, 0.02, 0.46); wheel(g, ink, 0.98, 0.3);
    g.fillStyle = ink(C.gold, 'print'); D.rect(g, -0.95, 0.4, 0.98, 0.09);                            // the coupling rod
  }, { w: 4.2, h: 2.5, name: 'engine' });
  const engineSidePaint = (P) => { engineSide[1](P); P.glow((g) => { D.rect(g, -1.2, 1.25, 0.62, 0.52, 0.06); D.ell(g, 1.26, 1.3, 0.1, 0.1); }); };
  const engineFront = two((g, ink) => {
    g.fillStyle = ink(C.iron); D.rect(g, -0.66, 0, 0.22, 0.7); D.rect(g, 0.44, 0, 0.22, 0.7);
    g.fillStyle = ink(C.red); D.rect(g, -0.7, 0.62, 1.4, 1.42, 0.06);
    g.fillStyle = ink(C.pine); D.rect(g, -0.82, 2.0, 1.64, 0.2, 0.06);
    g.fillStyle = ink(C.snow); D.rect(g, -0.78, 2.14, 1.56, 0.14, 0.07);
    g.fillStyle = ink(C.redD); D.rect(g, -0.74, 0.3, 1.48, 0.34, 0.05);
    g.fillStyle = ink(C.iron); D.ell(g, 0, 1.06, 0.5, 0.5);
    g.fillStyle = ink(C.gold); D.ell(g, 0, 1.06, 0.2, 0.2);
    g.fillStyle = ink('#fff3c4', 'print'); D.ell(g, 0, 1.06, 0.12, 0.12);
    g.fillStyle = ink(C.gold, 'print'); D.ell(g, -0.5, 0.47, 0.09, 0.09); D.ell(g, 0.5, 0.47, 0.09, 0.09);
    g.fillStyle = ink(C.window, 'print'); D.rect(g, -0.56, 1.6, 0.32, 0.3, 0.04); D.rect(g, 0.24, 1.6, 0.32, 0.3, 0.04);
  }, { w: 2.0, h: 2.5, name: 'engine front' });
  const engineFrontPaint = (P) => { engineFront[1](P); P.glow((g) => { D.ell(g, 0, 1.06, 0.16, 0.16); D.rect(g, -0.56, 1.6, 0.32, 0.3); D.rect(g, 0.24, 1.6, 0.32, 0.3); }); };
  const wagonSide = (body, load) => two((g, ink) => {
    g.fillStyle = ink(C.iron); D.rect(g, -1.22, 0.4, 2.44, 0.14, 0.04);                               // couplings
    load(g, ink);
    g.fillStyle = ink(body); D.rect(g, -0.98, 0.34, 1.96, 0.9, 0.07);
    g.fillStyle = ink(C.gold, 'print'); D.rect(g, -0.98, 1.02, 1.96, 0.07); D.rect(g, -0.98, 0.5, 1.96, 0.05);
    wheel(g, ink, -0.56, 0.3, C.cream); wheel(g, ink, 0.56, 0.3, C.cream);
  }, { w: 2.8, h: 2.4, name: 'wagon' });
  const wagonFront = (body, top) => two((g, ink) => {
    g.fillStyle = ink(C.iron); D.rect(g, -0.62, 0, 0.2, 0.6); D.rect(g, 0.42, 0, 0.2, 0.6);
    if (top) top(g, ink);
    g.fillStyle = ink(body); D.rect(g, -0.66, 0.34, 1.32, 0.9, 0.07);
    g.fillStyle = ink(C.gold, 'print'); D.rect(g, -0.66, 1.02, 1.32, 0.07); D.ell(g, -0.42, 0.56, 0.08, 0.08); D.ell(g, 0.42, 0.56, 0.08, 0.08);
  }, { w: 1.8, h: 2.4, name: 'wagon front' });
  const gift = (g, ink, x, y, w, h, c, rib) => { g.fillStyle = ink(c); D.rect(g, x - w / 2, y, w, h, 0.04); g.fillStyle = ink(rib, 'print'); D.rect(g, x - w * 0.09, y, w * 0.18, h); D.rect(g, x - w / 2, y + h * 0.42, w, h * 0.16); g.fillStyle = ink(rib); D.ell(g, x - w * 0.14, y + h + 0.05, w * 0.16, 0.09); D.ell(g, x + w * 0.14, y + h + 0.05, w * 0.16, 0.09); };
  const CARS = [   // [side, front, length along the track]
    [[engineSide[0], engineSidePaint, engineSide[2]], [engineFront[0], engineFrontPaint, engineFront[2]], 3.5],
    [wagonSide(C.pine, (g, ink) => { g.fillStyle = ink('#2a2c3a'); D.ell(g, -0.4, 1.25, 0.5, 0.3); D.ell(g, 0.3, 1.28, 0.56, 0.34); g.fillStyle = ink('#4a4d62', 'print'); for (const [x, y] of [[-0.5, 1.34], [-0.1, 1.4], [0.3, 1.42], [0.62, 1.34]]) D.ell(g, x, y, 0.09, 0.07); }),
      wagonFront(C.pine, (g, ink) => { g.fillStyle = ink('#2a2c3a'); D.ell(g, 0, 1.26, 0.52, 0.32); }), 2.5],
    [wagonSide(C.timberB, (g, ink) => { gift(g, ink, -0.5, 1.2, 0.62, 0.6, C.red, C.cream); gift(g, ink, 0.42, 1.2, 0.76, 0.46, C.gold, C.red); gift(g, ink, 0.02, 1.2, 0.5, 0.9, '#3f6fa0', C.gold); }),
      wagonFront(C.timberB, (g, ink) => { gift(g, ink, 0, 1.2, 0.7, 0.8, '#3f6fa0', C.gold); }), 2.5],
    [two((g, ink) => {                                                                       // the caboose
      g.fillStyle = ink(C.iron); D.rect(g, -1.22, 0.4, 2.44, 0.14, 0.04);
      g.fillStyle = ink(C.red); D.rect(g, -1.0, 0.34, 2.0, 1.36, 0.07); D.rect(g, -0.42, 1.6, 0.84, 0.52, 0.05);
      g.fillStyle = ink(C.pine); D.rect(g, -1.12, 1.66, 2.24, 0.16, 0.05); D.rect(g, -0.54, 2.08, 1.08, 0.14, 0.05);
      g.fillStyle = ink(C.snow); D.rect(g, -0.5, 2.18, 1.0, 0.12, 0.06);
      g.fillStyle = ink(C.window, 'print'); D.rect(g, -0.7, 0.95, 0.42, 0.44, 0.05); D.rect(g, 0.28, 0.95, 0.42, 0.44, 0.05); D.rect(g, -0.2, 1.84, 0.4, 0.2, 0.03);
      g.fillStyle = ink(C.gold, 'print'); D.rect(g, -1.0, 0.62, 2.0, 0.07);
      wheel(g, ink, -0.56, 0.3, C.cream); wheel(g, ink, 0.56, 0.3, C.cream);
    }, { w: 2.8, h: 2.6, name: 'caboose' }),
      wagonFront(C.red, (g, ink) => { g.fillStyle = ink(C.red); D.rect(g, -0.6, 1.1, 1.2, 0.62, 0.05); D.rect(g, -0.3, 1.6, 0.6, 0.52, 0.05); g.fillStyle = ink(C.pine); D.rect(g, -0.74, 1.66, 1.48, 0.16, 0.05); g.fillStyle = ink(C.snow); D.rect(g, -0.36, 2.12, 0.72, 0.14, 0.06); g.fillStyle = ink(C.window, 'print'); D.rect(g, -0.2, 1.26, 0.4, 0.34, 0.04); }), 2.5],
  ];
  { const cab = CARS[3][0], base = cab[1]; cab[1] = (P) => { base(P); P.glow((g) => { D.rect(g, -0.7, 0.95, 0.42, 0.44); D.rect(g, 0.28, 0.95, 0.42, 0.44); D.rect(g, -0.2, 1.84, 0.4, 0.2); }); }; }

  // a wrapped present: a square prism with a flat lid, ribbon both ways
  const wrap = (c, rib, dots) => (P) => {
    const { box } = P; P.gradient(P2.shade(c, 0.1), P2.shade(c, -0.12), 0.5);
    if (dots) P.marks('dot', { color: P2.shade(c, 0.4), alpha: 0.7, size: 0.07, density: 0.5 }); else P.marks('stripe', { color: P2.shade(c, -0.25), alpha: 0.5, size: 0.1 });
    P.layer((g) => { g.fillRect(box.x0 + box.w * 0.4, box.y0 - 1, box.w * 0.2, box.h + 2); }, rib, { lip: 0.7 });
  };
  const lid = (c, rib) => (P) => { const { box } = P; P.fill(P2.shade(c, 0.12)); P.layer((g) => { g.fillRect(box.x0 + box.w * 0.4, box.y0 - 1, box.w * 0.2, box.h + 2); g.fillRect(box.x0 - 1, box.y0 + box.h * 0.4, box.w + 2, box.h * 0.2); }, rib, { lip: 0.7 }); P.layer((g) => { D.ell(g, box.x0 + box.w * 0.36, box.y0 + box.h * 0.5, box.w * 0.16, box.h * 0.1); D.ell(g, box.x0 + box.w * 0.64, box.y0 + box.h * 0.5, box.w * 0.16, box.h * 0.1); }, P2.shade(rib, -0.12), { lip: 0.7 }); };
  const present = (x, z, s, h, c, rib, yaw, dots = false, seed = 1) => popup(null, null, { node: prismFold([[-s, -s], [s, -s], [s, s], [-s, s]], { h, roof: 'flat', center: true, paper: H.paper, seed,
    paints: { wall: wrap(c, rib, dots), roof: lid(c, rib) }, print: H.cardOpts(x, z) }), height: h, x, z, yaw });

  // the banner: a cream board with a red frame on two striped posts; the headline small, the name large
  const banner = () => {
    const name = String(card.to || 'You').slice(0, 28), head = String(card.headline || 'Merry Christmas').slice(0, 34);
    const nameSize0 = 1.12, headSize0 = 0.5;
    const tw = Math.max(textWidth(name, 'italic', 700) * nameSize0, textWidth(head, '', 700) * headSize0), PAD = 2.7;   // room for the frame and the holly
    const bw = Math.max(6.4, Math.min(11, tw + PAD)), k = Math.min(1, (bw - PAD) / tw);
    const nameSize = nameSize0 * k, headSize = headSize0 * k;
    return P2.drawnPiece((g, ink) => {
      for (const sx of [-1, 1]) { const x = sx * (bw / 2 - 0.5);
        g.fillStyle = ink(C.cream); D.rect(g, x - 0.17, 0, 0.34, 3.5, 0.08);
        g.fillStyle = ink(C.red, 'print'); for (let y = 0.1; y < 3.3; y += 0.5) D.poly(g, [[x - 0.17, y], [x + 0.17, y + 0.2], [x + 0.17, y + 0.42], [x - 0.17, y + 0.22]]);
        g.fillStyle = ink(C.gold); D.ell(g, x, 3.56, 0.24, 0.24); }
      g.fillStyle = ink(C.red); D.rect(g, -bw / 2, 0.95, bw, 2.35, 0.2);
      g.fillStyle = ink(C.cream); D.rect(g, -bw / 2 + 0.2, 1.15, bw - 0.4, 1.95, 0.12);
      g.fillStyle = ink(C.snow); D.rect(g, -bw / 2 + 0.1, 3.22, bw - 0.2, 0.2, 0.1); D.ell(g, -bw * 0.22, 3.3, 0.7, 0.2); D.ell(g, bw * 0.2, 3.32, 0.9, 0.22);
      label(g, head, 0, 2.62, headSize, ink('#2f6a55', 'print'), { weight: 700 });
      label(g, name, 0, 1.78, nameSize, ink('#a02a28', 'print'), { weight: 700, style: 'italic' });
      for (const sx of [-1, 1]) { const x = sx * (bw / 2 - 0.55), y = 1.42;                              // holly at the lower corners
        g.fillStyle = ink(C.pine); P2.fillLeaf(g, x - 0.05, y, 0.42, sx > 0 ? 2.4 : 0.7); P2.fillLeaf(g, x + 0.05, y, 0.42, sx > 0 ? 1.2 : 1.9);
        g.fillStyle = ink(C.red); D.ell(g, x, y, 0.09, 0.09); D.ell(g, x + sx * 0.13, y + 0.1, 0.08, 0.08); }
    }, { w: bw + 0.6, h: 4.0, res: 96, name: 'banner' });
  };

  // a cottage: a timber box fold with snow on the roof, lit windows, a wreath on the door, a chimney on the ridge
  const pane = (P, x, y, w, h) => {
    P.layer((g) => { g.fillRect(x - w / 2 - 0.12, y - 0.12, w + 0.24, h + 0.24); g.fillRect(x - w / 2 - 0.22, y - 0.24, w + 0.44, 0.14); }, C.cream, { lip: 0.7 });
    P.draw((g) => { const gr = g.createRadialGradient(x, y + h / 2, 0.05, x, y + h / 2, w * 0.8); gr.addColorStop(0, '#fff0b8'); gr.addColorStop(1, C.window); g.fillStyle = gr; g.fillRect(x - w / 2, y, w, h);
      g.fillStyle = C.timber; g.fillRect(x - 0.035, y, 0.07, h); g.fillRect(x - w / 2, y + h / 2 - 0.035, w, 0.07);
      g.fillStyle = C.snow; g.fillRect(x - w / 2 - 0.2, y - 0.14, w + 0.4, 0.09); });
    P.glow((g) => { g.fillRect(x - w / 2, y, w / 2 - 0.035, h / 2 - 0.035); g.fillRect(x + 0.035, y, w / 2 - 0.035, h / 2 - 0.035); g.fillRect(x - w / 2, y + h / 2 + 0.035, w / 2 - 0.035, h / 2 - 0.035); g.fillRect(x + 0.035, y + h / 2 + 0.035, w / 2 - 0.035, h / 2 - 0.035); });
  };
  const planks = (P, wall) => { const { box } = P; P.gradient(P2.shade(wall, 0.1), P2.shade(wall, -0.14), 0.5); P.felt(0.5);
    P.draw((g) => { g.fillStyle = P2.rgba(P2.shade(wall, -0.45), 0.5); for (let y = box.y0 + 0.5; y < box.y1; y += 0.52) g.fillRect(box.x0 - 1, y, box.w + 2, 0.06); }); };
  const snowFoot = (P) => { const { box } = P; P.layer((g) => { g.beginPath(); g.moveTo(box.x0 - 1, box.y0 - 1); g.lineTo(box.x0 - 1, box.y0 + 0.3); for (let x = box.x0; x <= box.x1 + 0.6; x += 0.6) g.quadraticCurveTo(x - 0.3, box.y0 + 0.5, x, box.y0 + 0.28); g.lineTo(box.x1 + 1, box.y0 - 1); g.closePath(); g.fill(); }, C.snow, { lip: 0.6 }); };
  const cottage = (x, z, { w = 5.2, d = 4, wallH = 3.3, roofH = 2.6, wall = C.timber, door = C.pine, yaw = 0, seed = 1 } = {}) => {
    const front = (P) => { const { box } = P; planks(P, wall);
      pane(P, box.x0 + box.w * 0.22, wallH * 0.42, 0.9, 1.0); pane(P, box.x0 + box.w * 0.78, wallH * 0.42, 0.9, 1.0);
      P.layer((g) => { g.beginPath(); g.moveTo(-0.55, -1); g.lineTo(-0.55, 1.5); g.arc(0, 1.5, 0.55, Math.PI, 0, true); g.lineTo(0.55, -1); g.closePath(); g.fill(); }, door, { lip: 0.7, rim: 0.8 });
      P.layer((g) => { g.beginPath(); g.arc(0, 1.42, 0.34, 0, 7); g.arc(0, 1.42, 0.17, 0, 7, true); g.fill('evenodd'); }, C.pineB, { lip: 0.7 });   // the wreath
      P.layer((g) => { D.ell(g, -0.09, 1.1, 0.1, 0.07); D.ell(g, 0.09, 1.1, 0.1, 0.07); }, C.red, { lip: 0.6 });
      snowFoot(P); P.innerShade(P2.shade(wall, -0.6), { alpha: 0.3, blurPx: 10 }); };
    const gable = (P) => { const { box } = P; planks(P, P2.shade(wall, -0.05)); pane(P, box.x0 + box.w / 2, wallH * 0.45, 0.8, 0.95);
      P.layer((g) => { const cx = box.x0 + box.w / 2; g.beginPath(); g.arc(cx, wallH + roofH * 0.42, 0.3, 0, 7); g.fill(); }, C.cream, { lip: 0.7 }); snowFoot(P); };
    const roof = (P) => { const { box } = P; P.gradient('#fbfcfe', C.snowB, 0.5); P.felt(0.4);
      P.layer((g) => { for (let k = 0; k < 5; k++) { const rx = box.x0 + box.w * (0.12 + 0.19 * k + (P.r() - 0.5) * 0.06), ry = box.y0 + box.h * (0.2 + P.r() * 0.5); g.beginPath(); g.ellipse(rx, ry, 0.42, 0.14, 0, 0, 7); g.fill(); } }, C.slate, { lip: 0.5, shadow: 0.4 });
      P.marks('scallop', { color: '#a9b8d4', alpha: 0.5, size: 0.09 }); };
    const node = boxFold({ w, d, wallH, roofH, overhang: 0.28, paper: H.paper, seed, paints: { front, gable, roof }, print: H.cardOpts(x, z) });
    const chH = roofH * 0.7, ch = makeCard(P2.shape.rect(0.7, chH), { paper: H.paper, seed: seed + 11, pxPerUnit: 48, paint: (P) => { P.gradient('#a85a44', '#84412f', 0.5); P.marks('brick', { color: '#4a2214', alpha: 0.5, size: 0.12 });
      P.layer((g) => { g.fillRect(P.box.x0 - 1, P.box.y1 - 0.22, P.box.w + 2, 1); }, C.snow, { lip: 0.6 }); } });
    ch.position.set(-w * 0.24, -roofH * 0.2, 0); node.userData.ridge.add(ch);
    const h = popup(null, null, { node, height: wallH + roofH, x, z, yaw });
    H.glowing(h.group); lamp(x + Math.sin(yaw) * 2.6, 2.0, z + Math.cos(yaw) * 2.6, 1, 11);
    return { object: ch, offset: [0, chH * 1.03, 0] };
  };

  // small things
  const snowman = () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.trunk); D.poly(g, [[-0.5, 1.35], [-1.25, 1.85], [-1.2, 1.95], [-0.45, 1.5]]); D.poly(g, [[0.5, 1.35], [1.2, 1.7], [1.25, 1.6], [0.55, 1.22]]);
    g.fillStyle = ink('#eef1f7'); D.ell(g, 0, 0.72, 0.82, 0.74);
    g.fillStyle = ink(C.snow); D.ell(g, 0, 1.55, 0.6, 0.55);
    g.fillStyle = ink('#fbfcfe'); D.ell(g, 0, 2.22, 0.44, 0.42);
    g.fillStyle = ink(C.red); D.rect(g, -0.46, 1.9, 0.92, 0.17, 0.07); D.rect(g, 0.16, 1.5, 0.2, 0.5, 0.05);
    g.fillStyle = ink(C.ink); D.rect(g, -0.5, 2.5, 1.0, 0.1, 0.04); D.rect(g, -0.32, 2.52, 0.64, 0.5, 0.05);
    g.fillStyle = ink(C.red, 'print'); D.rect(g, -0.32, 2.6, 0.64, 0.1);
    g.fillStyle = ink(C.ink, 'print'); D.ell(g, -0.15, 2.3, 0.05, 0.06); D.ell(g, 0.15, 2.3, 0.05, 0.06); for (const y of [1.3, 1.55, 0.9]) D.ell(g, 0, y, 0.06, 0.06);
    g.fillStyle = ink('#e8842c', 'print'); D.poly(g, [[0, 2.22], [0.34, 2.14], [0, 2.1]]);
  }, { w: 2.8, h: 3.2, name: 'snowman' });
  const deer = (red) => P2.drawnPiece((g, ink) => {
    const fur = '#a8704a', dark = '#7c4e34';
    g.fillStyle = ink(dark); D.rect(g, -0.78, 0, 0.17, 1.2, 0.05); D.rect(g, 0.38, 0, 0.17, 1.2, 0.05);
    g.fillStyle = ink(fur); D.ell(g, -0.1, 1.42, 0.95, 0.5); D.rect(g, -0.55, 0, 0.18, 1.25, 0.05); D.rect(g, 0.6, 0, 0.18, 1.25, 0.05);
    g.fillStyle = ink(C.cream); D.ell(g, -1.02, 1.62, 0.16, 0.2);
    g.fillStyle = ink(fur); D.poly(g, [[0.45, 1.5], [0.95, 2.45], [1.3, 2.3], [0.85, 1.25]]); D.ell(g, 1.22, 2.42, 0.36, 0.26, -0.25);
    g.fillStyle = ink(dark); D.poly(g, [[0.98, 2.6], [0.82, 3.25], [0.93, 3.28], [1.1, 2.64]]); D.poly(g, [[1.12, 2.6], [1.3, 3.2], [1.4, 3.16], [1.24, 2.6]]); D.poly(g, [[0.86, 2.98], [0.6, 3.14], [0.64, 3.24], [0.9, 3.08]]); D.poly(g, [[1.26, 2.94], [1.52, 3.06], [1.5, 3.16], [1.24, 3.04]]);
    g.fillStyle = ink(C.red); D.rect(g, 0.62, 1.86, 0.44, 0.13, 0.05);
    g.fillStyle = ink(C.gold, 'print'); D.ell(g, 0.8, 1.8, 0.07, 0.07);
    g.fillStyle = ink(red ? C.red : C.ink, 'print'); D.ell(g, 1.55, 2.36, 0.08, 0.08);
    g.fillStyle = ink(C.ink, 'print'); D.ell(g, 1.26, 2.5, 0.045, 0.05);
    g.fillStyle = ink(C.cream, 'print'); for (const [x, y] of [[-0.5, 1.6], [-0.2, 1.7], [0.1, 1.58]]) D.ell(g, x, y, 0.06, 0.05);
  }, { w: 3.4, h: 3.5, name: 'deer' });
  const sleigh = () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.gold); D.rect(g, -1.5, 0, 3.0, 0.13, 0.06); D.rect(g, -0.9, 0.1, 0.13, 0.5); D.rect(g, 0.7, 0.1, 0.13, 0.5); D.poly(g, [[1.4, 0], [1.95, 0.6], [1.82, 0.68], [1.3, 0.12]]);
    g.fillStyle = ink('#9a6a3c'); D.ell(g, -0.35, 1.55, 0.72, 0.62);
    g.fillStyle = ink('#3f6fa0'); D.rect(g, 0.2, 1.25, 0.6, 0.62, 0.04);
    g.fillStyle = ink(C.red); D.poly(g, [[-1.5, 0.5], [1.5, 0.5], [1.75, 1.5], [1.1, 1.5], [0.9, 1.05], [-1.2, 1.05], [-1.45, 2.0], [-1.75, 1.95]]);
    g.fillStyle = ink(C.gold, 'print'); D.rect(g, -1.4, 0.62, 2.9, 0.08); D.rect(g, 0.42, 1.25, 0.14, 0.62);
    g.fillStyle = ink(C.snow); D.ell(g, -0.35, 2.12, 0.5, 0.14);
  }, { w: 4.2, h: 2.6, name: 'sleigh' });
  const lampPost = () => { const [pts, base] = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.iron); D.rect(g, -0.1, 0, 0.2, 3.0); D.rect(g, -0.3, 0, 0.6, 0.2, 0.05); D.rect(g, -0.36, 2.85, 0.72, 0.14, 0.04);
    g.fillStyle = ink('#a9662a'); D.rect(g, -0.28, 2.95, 0.56, 0.7, 0.06);   // dark amber glass: the flame's glow does the lighting
    g.fillStyle = ink(C.iron); D.poly(g, [[-0.42, 3.62], [0.42, 3.62], [0, 4.0]]);
    g.fillStyle = ink(C.snow); D.ell(g, 0, 3.86, 0.3, 0.14);
    g.fillStyle = ink(C.red); D.rect(g, -0.22, 2.3, 0.44, 0.16, 0.06);
  }, { w: 1.2, h: 4.2, name: 'lamp' }); return [pts, (P) => { base(P); P.glow((g) => D.rect(g, -0.26, 2.97, 0.52, 0.66, 0.05)); }]; };
  const drift = (w, h, k, seed) => { const r = P2.rng(seed), tone = P2.mix(C.deep, C.snow, 0.5 + k * 0.22);
    return [P2.shape.hill(r, { w, h, bumps: 2 + (seed % 2) }), (P) => { const { box } = P; P.gradient(P2.shade(tone, 0.1), P2.mix(tone, C.deep, 0.75), 0.5); P.felt(0.5);
      P.layer((g) => { g.beginPath(); g.moveTo(box.x0 - 1, box.y1 + 1); g.lineTo(box.x1 + 1, box.y1 + 1); g.lineTo(box.x1 + 1, box.y0 + box.h * 0.62); g.quadraticCurveTo(box.x0 + box.w * 0.5, box.y0 + box.h * 0.38, box.x0 - 1, box.y0 + box.h * 0.66); g.closePath(); g.fill(); }, P2.shade(tone, 0.14), { lip: 0.5, shadow: 0.5 });
      P.marks('tick', { color: '#8fa2c8', alpha: 0.4, size: 0.05, density: 0.3, angle: 0.2 }); }]; };
  const rock = () => { const w = between(2.6, 3.8), pts = P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.55, lobes: 4, depth: 0.1 }), rnd);
    return [pts, (P) => { const { box } = P; P.gradient('#8792ad', '#606b8c', 0.5); P.felt(0.5); P.marks('tick', { color: '#434d6e', alpha: 0.5, size: 0.06, angle: 0.9 });
      P.layer((g) => { g.beginPath(); g.moveTo(box.x0 - 1, box.y1 + 1); g.lineTo(box.x1 + 1, box.y1 + 1); g.lineTo(box.x1 + 1, box.y0 + box.h * 0.6); for (let i = 0; i <= 5; i++) g.quadraticCurveTo(box.x1 - box.w * (i + 0.5) / 6, box.y0 + box.h * (0.36 + (i % 2) * 0.16), box.x1 - box.w * (i + 1) / 6, box.y0 + box.h * 0.6); g.lineTo(box.x0 - 1, box.y0 + box.h * 0.6); g.closePath(); g.fill(); }, C.snow, { lip: 0.7 }); }]; };
  const bush = () => { const w = between(2.6, 3.6), pts = P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.6, lobes: 6, depth: 0.16 }), rnd), berries = rnd() < 0.6, s1 = Math.floor(rnd() * 1e4);
    return [pts, (P) => { const { box } = P, r = P2.rng(s1); P.gradient(P2.shade(C.pineC, 0.08), P2.shade(C.pineC, -0.12), 0.5); P.felt(0.5);
      P.layer((g) => { for (let i = 0; i < 9; i++) { g.fillStyle = C.pineB; P2.fillLeaf(g, box.x0 + box.w * (0.15 + r() * 0.7), box.y0 + box.h * (0.1 + r() * 0.4), w * 0.2, r() * 3.1); } }, C.pineB, { lip: 0.6 });
      if (berries) P.layer((g) => { for (let i = 0; i < 7; i++) D.ell(g, box.x0 + box.w * (0.2 + r() * 0.6), box.y0 + box.h * (0.12 + r() * 0.4), 0.09, 0.09); }, C.red, { lip: 0.6 });
      P.layer((g) => { g.beginPath(); g.moveTo(box.x0 - 1, box.y1 + 1); g.lineTo(box.x1 + 1, box.y1 + 1); g.lineTo(box.x1 + 1, box.y0 + box.h * 0.66); for (let i = 0; i <= 4; i++) g.quadraticCurveTo(box.x1 - box.w * (i + 0.5) / 5, box.y0 + box.h * (0.42 + (i % 2) * 0.14), box.x1 - box.w * (i + 1) / 5, box.y0 + box.h * 0.66); g.lineTo(box.x0 - 1, box.y0 + box.h * 0.66); g.closePath(); g.fill(); }, C.snow, { lip: 0.7 }); }]; };
  const fence = () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#7a513a'); D.rect(g, -2.3, 0.55, 4.6, 0.2); D.rect(g, -2.3, 1.1, 4.6, 0.2);
    g.fillStyle = ink('#8a5e44'); for (const x of [-2.1, -0.7, 0.7, 2.1]) D.rect(g, x - 0.14, 0, 0.28, 1.6, 0.05);
    g.fillStyle = ink(C.snow); for (const x of [-2.1, -0.7, 0.7, 2.1]) D.ell(g, x, 1.62, 0.22, 0.12); D.rect(g, -1.9, 1.28, 1.0, 0.1, 0.05); D.rect(g, 0.9, 1.28, 1.0, 0.1, 0.05);
  }, { w: 5, h: 1.9, name: 'fence' });
  const logs = () => P2.drawnPiece((g, ink) => {
    const at = [[-0.7, 0.36], [0, 0.36], [0.7, 0.36], [-0.35, 0.95], [0.35, 0.95], [0, 1.52]];
    for (const [x, y] of at) { g.fillStyle = ink('#7a513a'); D.ell(g, x, y, 0.38, 0.36); g.fillStyle = ink('#d9b98a', 'print'); D.ell(g, x, y, 0.26, 0.24); g.fillStyle = ink('#a8794e', 'print'); D.ell(g, x, y, 0.1, 0.09); }
    g.fillStyle = ink(C.snow); D.ell(g, 0, 1.86, 0.44, 0.16); D.ell(g, -0.62, 1.24, 0.3, 0.12); D.ell(g, 0.64, 1.24, 0.3, 0.12);
  }, { w: 2.4, h: 2.2, name: 'logs' });
  const sapling = (seed) => conifer({ w: between(1.9, 2.5), h: between(2.6, 3.6), tiers: 3, seed, snow: 0.45, tones: [C.pineB, C.pine] });

  // ---- ?test: the material on a few cards -----------------------------------------------------------------------------
  const chimneys = [], train = [], gas = []; let nLamps = 0;
  const lamp = (...a) => { nLamps++; return H.lamp(...a); };
  // the unfolding, in seconds after open(): [stage, start, gap between pieces or the span the stage is spread over]
  const PLAN = [['ground', 0.2, -2.4], ['woods', 1.8, -3.2], ['homes', 5.2, 0.9], ['props', 7.6, 0.3], ['gifts', 10.8, 0.4], ['tree', 13.2, 0], ['train', 15.6, 0.6], ['banner', 18.2, 0]];
  const SLOW = 3;   // every piece rises, overshoots and settles this many times slower than the kit's flap
  const open = () => { for (const [name, t0, gap] of PLAN) { const hs = STAGES[name], n = hs.length;
    // within a stage the nearest card rises first (it lies on top of the flat stack); the train and the gifts in the order they were made
    const order = gap < 0 ? hs.slice().sort((a, b) => b.z - a.z) : hs;
    order.forEach((h, i) => H.fold(h, true, t0 + (gap < 0 ? (-gap * i) / Math.max(1, n - 1) : gap * i))); } };
  const world = { H, open, score: SCORE, openSeconds: 21.5 };
  if (flags.TEST) {
    popup(...conifer({ w: 4.6, h: 8, tiers: 5, seed: 3 }), { x: -2, z: -9, cross: true });
    
    popup(...snowman(), { x: 7, z: -4 }); present(0, -3, 0.8, 1.3, C.red, C.cream, 0.4);
    H.cue(0.2, () => H.setOpen(true)); H.start(); return world;
  }

  // ---- the world ---------------------------------------------------------------------------------------------------
  const keepOut = [], mark = (x, z, r) => keepOut.push([x, z, r]);
  const free = (x, z, m = 0) => keepOut.every(([hx, hz, r]) => Math.hypot(x - hx, z - hz) > r + m);
  mark(TREE[0], TREE[1], RING + 1.9); mark(POND.x, POND.z, 5.6);

  STAGE = 'tree';
  H.glowing(popup(treePts, treePaint, { x: TREE[0], z: TREE[1], cross: true, sway: 0.25, yaw: 0.42 }).group);
  lamp(TREE[0], 5, TREE[1] + 2.4, 1.3, 15);
  // presents at the tree's foot, inside the ring
  STAGE = 'gifts';
  present(-2.1, -4.3, 0.75, 1.2, C.red, C.cream, 0.35, true, 31); present(-0.6, -3.6, 0.55, 0.8, C.gold, C.red, -0.3, false, 32);
  present(1.2, -3.9, 0.9, 1.0, '#3f6fa0', C.gold, 0.2, true, 33); present(2.5, -4.9, 0.6, 1.5, C.pineB, C.cream, -0.45, false, 34);
  present(-3.2, -5.6, 0.6, 0.7, C.cream, C.red, 0.6, false, 35); present(0.4, -2.6, 0.42, 0.5, C.red, C.gold, 0.5, false, 36);

  // the train on its ring: each car on its own hinge, moved round the ring every step
  const TS = 1.25;
  const carNode = (side, front, x, z) => {   // a side view along the track and a front view slotted across it, flat together when folded
    const g = new H.THREE.Group(), o = H.cardOpts(x, z, TS, null, 1.2);
    const a = makeCard(side[0], { ...o, paint: side[1], back: side[2], backRes: 1 }), b = makeCard(front[0], { ...o, seed: o.seed + 1, paint: front[1], back: front[2], backRes: 1 });
    g.add(a, b);
    g.userData.follow = (p) => { const k = Math.min(1, Math.max(0, (p - 0.12) / 0.7)), e = k * k * (3 - 2 * k); b.rotation.y = Math.PI / 2 * e; b.position.z = 0.1 * (1 - e); };
    g.userData.follow(1); return g;
  };
  STAGE = 'train';
  for (const [side, front, len] of CARS) train.push({ len: len * TS, h: popup(null, null, { node: carNode(side, front, TREE[0], TREE[1] + RING), height: 2.5, x: TREE[0], z: TREE[1] + RING, yaw: 0, scale: TS, order: 3 + train.length * 0.6 }) });
  for (const c of train) H.glowing(c.h.group);
  let trainA = Math.PI * 0.5 - 0.1, trainV = 0;                    // the engine's angle on the ring; its speed in units a second
  const placeTrain = () => { let a = trainA;
    train.forEach((c, i) => { if (i) a += (train[i - 1].len / 2 + c.len / 2) / RING;
      c.h.group.position.x = TREE[0] + Math.cos(a) * RING; c.h.group.position.z = TREE[1] + Math.sin(a) * RING; c.h.group.rotation.y = Math.atan2(Math.cos(a), Math.sin(a)); }); };
  placeTrain();

  // the banner in front of the ring, facing the camera
  STAGE = 'banner';
  const BAN = [0, 3.7]; { const [pts, paint] = banner(); popup(pts, paint, { x: BAN[0], z: BAN[1], yaw: 0, order: 5.5 }); mark(BAN[0], BAN[1], 5.6); }
  lamp(BAN[0], 3.2, BAN[1] + 2.5, 0.9, 12);

  STAGE = 'homes';
  chimneys.push(cottage(-14.5, -10, { yaw: 0.32, seed: 71 }));
  chimneys.push(cottage(13.5, -14, { w: 4.6, d: 3.6, wallH: 3.0, roofH: 2.4, wall: C.timberB, door: C.red, yaw: -0.3, seed: 73 }));
  chimneys.push(cottage(-6.8, -19.5, { w: 4.4, d: 3.4, wallH: 2.9, roofH: 2.3, wall: '#7d5a78', door: C.gold, yaw: 0.15, seed: 75 }));
  mark(-14.5, -10, 5); mark(13.5, -14, 4.6); mark(-6.8, -19.5, 4.4);
  STAGE = 'props';
  popup(...snowman(), { x: 5.0, z: 6.6, yaw: -0.15 }); mark(5.0, 6.6, 1.8);
  popup(...sleigh(), { x: -4.9, z: 7.2, yaw: 0.2 }); mark(-4.9, 7.2, 2.6);
  popup(...deer(true), { x: 10.6, z: -3.4, yaw: -0.2 }); popup(...deer(false), { x: 12.6, z: -1.6, yaw: 0.25, scale: 0.9 }); mark(11.6, -2.6, 2.8);
  for (const [x, z] of [[-8.2, -1.2], [8.0, -9.6], [-10.6, -6.4]]) { const h = popup(...lampPost(), { x, z }); gas.push({ card: h.pivot.children[0], light: nLamps, ph: gas.length * 2.3 + 0.7 }); lamp(x, 3.4, z + 0.3, 0.75, 10); mark(x, z, 1.1); }
  popup(...fence(), { x: -12.2, z: -4.6, yaw: 0.3 }); popup(...fence(), { x: 14.6, z: -8.6, yaw: -0.35 }); mark(-12.2, -4.6, 2.6); mark(14.6, -8.6, 2.6);
  popup(...logs(), { x: -18.2, z: -7.2, yaw: 0.2 }); mark(-18.2, -7.2, 1.6);
  STAGE = 'ground';
  for (const [x, z, w, s] of [[-0.4, 11.4, 5, 5], [8.6, 9.6, 4.4, 8], [-10.5, 1.5, 4.6, 9], [16, 3.6, 5.4, 11], [-11.5, 9.5, 5, 14], [-21, -1, 5, 21], [20, -5, 5, 23]]) {
    stack(x, z, [0, 1, 2].map((k) => { const [pts, paint] = drift(w * (1 - k * 0.14), 1.9 - k * 0.5, k, s + k); return { pts, paint, d: k * 0.55, dx: (k - 1) * 0.5 }; }));
    mark(x, z, w * 0.5);
  }

  // the woods: five conifer prints stamped many times, turned and scaled; low dressing between them
  const PINES = [0, 1, 2, 3, 4].map((i) => { const [pts, paint] = conifer({ w: 4.2 + (i % 3) * 0.5, h: 7.4 + i * 0.5, tiers: 4 + (i % 2), seed: 40 + i, snow: 0.42 + (i % 3) * 0.06, tones: i % 2 ? [C.pineC, C.pine] : [C.pine, C.pineB] }); return { pts, m: H.printed(pts, paint, { cross: true }) }; });
  const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  const front = (x, z) => z > -1 && Math.abs(x) < 10.5 + (z + 1) * 0.3;          // tall pieces here would hide the ring and the banner
  const trees = [];
  for (let gz = -46; gz <= 20; gz += 3.3) for (let gx = -48; gx <= 48; gx += 3.3) {
    rnd = P2.rng(cellSeed(gx, gz, 19));
    const x = gx + (rnd() - 0.5) * 2.4, z = gz + (rnd() - 0.5) * 2.4;
    if (!H.inFrame(x, z, 0.14, 4)) continue;
    const woods = 0.5 + 0.3 * Math.sin(x * 0.13 + 1.3) * Math.sin(z * 0.15 + 0.4) + 0.2 * Math.sin(x * 0.07 - z * 0.22 + 2);
    if (woods > 0.3 && free(x, z, 1.8) && !front(x, z) && trees.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > 3.7)) {
      STAGE = 'woods'; trees.push([x, z]); const p = PINES[Math.floor(rnd() * PINES.length)];
      popup(p.pts, null, { materials: p.m, x, z, cross: true, scale: between(0.85, 1.2), sway: 0.3 });
    } else if (free(x, z, 0.9) && rnd() < 0.62) {
      STAGE = 'ground';
      const k = rnd();
      if (k < 0.3) popup(...bush(), { x, z });
      else if (k < 0.52) popup(...rock(), { x, z });
      else if (k < 0.8 && !front(x, z)) popup(...sapling(Math.floor(rnd() * 1e4)), { x, z, cross: true, sway: 0.3 });
      else { const s = Math.floor(rnd() * 1e4), w = between(3.4, 4.6); stack(x, z, [0, 1].map((q) => { const [pts, paint] = drift(w * (1 - q * 0.18), 1.4 - q * 0.45, q + 1, s + q); return { pts, paint, d: q * 0.5 }; })); }
    }
  }
  // big blurred pines across the bottom edge of this frame
  rnd = P2.rng(303); STAGE = 'woods';
  for (const [sx, dz, s] of [[-1.02, 5.5, 1.9], [-0.42, 8, 1.5], [0.95, 6.4, 2.0], [0.36, 9, 1.4]]) {
    const p = H.groundAt(sx, -1); if (!p) continue; const q = PINES[Math.floor(rnd() * 5)];
    popup(q.pts, null, { materials: q.m, x: p.x, z: p.z + dz * (H.frame.aspect < 1 ? 0.6 : 1), cross: true, scale: s, sway: 0.3 });
  }

  // ---- life: snowfall, chimney smoke, a little mist, and the engine's steam ---------------------------------------
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 41, wind: [0.9, 0.42] });
  life.fallers({ count: phone ? 170 : 300, cut: 'flake', colors: ['#ffffff', '#f2f6fc'], size: [0.08, 0.13], fall: [0.7, 1.2], sway: 0.27, land: 2.6 });
  life.puffs({ at: chimneys, perEmitter: 3, life: 4.5, rise: 0.45, size: [0.2, 0.45], colors: ['#f1f3f8', '#dfe5f0'], night: 1 });
  life.mist({ count: 4, alpha: 0.06, color: '#dfe6f4' });
  life.reset(H.target);

  // the engine's smoke: small paper clouds (a lobed cut-out with a paler, smaller one glued on its front) that leave
  // the funnel one after another, billow as they climb and hang where they were let go
  const T3 = H.THREE, STEAM = 30, steam = [];
  const lump = (seed, k, dx, dy) => { const r = P2.rng(seed), n = 5; return new T3.ShapeGeometry(Array.from({ length: n }, (_, i) => { const sh = new T3.Shape(), a = i / n * 6.283 + r();
    sh.absarc((Math.cos(a) * 0.36 + dx) * k, (Math.sin(a) * 0.2 + (i % 2) * 0.12 + dy) * k, (0.3 + r() * 0.14) * k, 0, 6.283); return sh; }), 14); };
  for (let i = 0; i < STEAM; i++) { const m = new T3.Mesh(lump(60 + i % 4, 1, 0, 0), paperMaterial({ color: i % 2 ? '#a9b3cf' : '#9ea9c8', side: T3.DoubleSide }));
    const top = new T3.Mesh(lump(60 + i % 4, 0.8, -0.07, 0.09), paperMaterial({ color: '#d6dcea', side: T3.DoubleSide })); top.position.z = 0.03; m.add(top);
    m.castShadow = top.castShadow = false; m.visible = false; H.scene.add(m); steam.push({ m, age: 99, x: 0, y: 0, z: 0, s: 1, spin: 0 }); }
  let steamT = 0, steamI = 0; const funnel = new T3.Vector3();
  const stepTrain = (dt) => {
    const up = train.every((c) => c.h.p > 0.97);
    trainV += ((up ? 2.7 : 0) - trainV) * Math.min(1, dt * 0.7);
    trainA -= trainV * dt / RING; placeTrain();
    for (const c of train) { const rock = Math.sin(trainA * RING * 2.2 + c.len) * 0.012 * (trainV / 2.7); c.h.sway = rock; }
    if (trainV > 0.3 && (steamT += dt) > 0.3) {                     // a puff leaves the funnel and stays where it was let go
      steamT = 0; const card = train[0].h.pivot.children[0].children[0]; card.updateWorldMatrix(true, false); funnel.set(0.98, 2.12, 0).applyMatrix4(card.matrixWorld);
      const s = steam[steamI++ % STEAM]; Object.assign(s, { age: 0, x: funnel.x, y: funnel.y, z: funnel.z, s: 0.62 + (steamI % 4) * 0.1, spin: ((steamI * 7) % 5 - 2) * 0.09 });
    }
    for (const s of steam) {
      s.age += dt; const u = s.age / 4.4; if (u >= 1) { s.m.visible = false; continue; }
      const k = Math.min(1, u / 0.1) * (1 - Math.max(0, (u - 0.62) / 0.38) ** 2) * s.s * (0.3 + 0.95 * Math.sqrt(u));   // out of the funnel small, billowing as it climbs
      s.m.visible = true; s.m.position.set(s.x + s.age * 0.22 + Math.sin(s.age * 1.3 + s.s * 9) * 0.12, s.y + 0.15 + 1.5 * (1 - Math.exp(-s.age * 0.55)) + s.age * 0.18, s.z + s.age * 0.1);
      s.m.scale.setScalar(Math.max(0.001, k)); s.m.quaternion.copy(H.camera.quaternion); s.m.rotateZ(s.spin * s.age);
    }
  };
  // gas light: a steady flame with a fast shimmer, a slower breathing and now and then a brief gutter; each post on
  // its own phase, the pane and its pool of light on the snow together
  const flame = (t, ph) => { const gut = Math.max(0, Math.sin(t * 0.83 + ph * 1.9)) ** 24 * (0.5 + 0.5 * Math.sin(t * 37 + ph));
    return 0.86 + 0.09 * Math.sin(t * 11.3 + ph) + 0.06 * Math.sin(t * 27.1 + ph * 2.1) + 0.07 * Math.sin(t * 2.2 + ph * 0.7) - 0.5 * gut; };
  const stepGas = (t) => { for (const q of gas) { const f = flame(t, q.ph), L = H.lampLights?.[q.light];
    q.card.userData.setGlow?.(0.05 + 0.95 * f ** 4); if (L) { q.base ??= L.intensity; L.intensity = q.base * (0.15 + 1.05 * f * f); } } };
  H.onStep((t, dt) => { life.update(dt, H.target); stepTrain(dt); stepGas(t); });
  H.onRestart(() => { life.reset(H.target); trainA = Math.PI * 0.5 - 0.1; trainV = 0; steamT = 0; for (const s of steam) { s.age = 99; s.m.visible = false; } placeTrain(); });

  for (const h of H.hinges) { const step = h.spring.step.bind(h.spring); h.spring.step = (dt) => step(dt / SLOW); }
  if (card.auto) H.cue(0.3, open);
  H.start();
  return world;
}
