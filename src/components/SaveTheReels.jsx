import { useEffect, useRef, useState } from 'react';

const W = 480, H = 300, LINE = 274, DURATION = 45;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
let audio;
function sound(kind) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const notes = kind === 'catch' ? [[660, 0, .08], [880, .07, .09]] : kind === 'lost' ? [[140, 0, .14]] : kind === 'over' ? [[440, 0, .1], [350, .12, .12], [260, .26, .2]] : [[520, 0, .07]];
    for (const [frequency, offset, duration] of notes) {
      const oscillator = audio.createOscillator(), gain = audio.createGain();
      oscillator.type = kind === 'lost' ? 'triangle' : 'square';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(.0001, audio.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(.018, audio.currentTime + offset + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + offset + duration);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(audio.currentTime + offset);
      oscillator.stop(audio.currentTime + offset + duration + .01);
    }
  } catch { /* Audio is optional. */ }
}

export default function SaveTheReels({ soundOn, autoStart = false }) {
  const canvas = useRef(null), game = useRef(null), soundRef = useRef(soundOn);
  const [status, setStatus] = useState('ready');
  const [hud, setHud] = useState({ score: 0, lost: 0, time: DURATION });
  const [best, setBest] = useState(() => { try { return Number(localStorage.getItem('reelkeep-best')) || 0; } catch { return 0; } });
  useEffect(() => { soundRef.current = soundOn; }, [soundOn]);

  useEffect(() => {
    const el = canvas.current, ctx = el.getContext('2d');
    if (!ctx) return;
    el.width = Math.round(W * Math.min(devicePixelRatio || 1, 1.5));
    el.height = Math.round(H * Math.min(devicePixelRatio || 1, 1.5));
    ctx.setTransform(el.width / W, 0, 0, el.height / H, 0, 0);
    ctx.imageSmoothingEnabled = false;
    let visible = true, raf = 0, last = 0;
    const keys = new Set();
    const box = (x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
    function draw(state) {
      box(0, 0, W, H, '#151a19');
      for (let x = 24; x < W; x += 48) for (let y = 20; y < LINE; y += 48) box(x, y, 2, 2, '#2b342e');
      box(0, LINE, W, 3, '#b57966'); box(0, LINE + 3, W, H - LINE, '#262620');
      ctx.fillStyle = '#d2a982'; ctx.font = '18px monospace'; ctx.fillText('DELETION', W - 114, H - 7);
      // One original ReelKeep bot: little monitor face and softly lit ears.
      const bx = Math.round(state.x);
      box(bx - 24, 246, 48, 27, '#4f5a4d'); box(bx - 20, 249, 40, 20, '#8e9a7b');
      box(bx - 16, 252, 32, 14, '#26372d'); box(bx - 9, 257, 5, 5, '#d6bc86'); box(bx + 4, 257, 5, 5, '#d6bc86');
      box(bx - 29, 251, 5, 13, '#687760'); box(bx + 24, 251, 5, 13, '#687760'); box(bx - 15, 273, 9, 3, '#3c463a'); box(bx + 6, 273, 9, 3, '#3c463a');
      for (const item of state.items) {
        const x = Math.round(item.x), y = Math.round(item.y);
        box(x - 14, y - 12, 28, 24, '#a28f73'); box(x - 11, y - 9, 22, 18, '#38483a');
        box(x - 9, y - 7, 7, 6, '#b9a379'); box(x + 2, y - 7, 7, 6, '#b9a379');
        box(x - 7, y + 3, 14, 3, '#d4b592'); box(x - 12, y - 14, 24, 3, '#6c6757');
      }
      for (const effect of state.effects) {
        ctx.globalAlpha = clamp(effect.life / .55, 0, 1);
        ctx.fillStyle = '#d6c8a4'; ctx.font = 'bold 18px monospace'; ctx.fillText('+1', effect.x, effect.y - (1 - effect.life / .55) * 20);
        ctx.globalAlpha = 1;
      }
      if (state.flash > 0) { ctx.globalAlpha = state.flash * .12; box(0, 0, W, LINE, '#d5bb91'); ctx.globalAlpha = 1; }
    }
    function end(state) {
      state.running = false;
      if (soundRef.current) sound('over');
      setStatus('over');
      if (state.score > best) { setBest(state.score); try { localStorage.setItem('reelkeep-best', String(state.score)); } catch { /* Storage may be disabled. */ } }
    }
    function tick(now) {
      raf = 0;
      const state = game.current;
      if (!state || !state.running || !visible || document.hidden) return;
      const dt = Math.min((now - (last || now)) / 1000, .05); last = now;
      state.elapsed += dt;
      if (keys.has('arrowleft') || keys.has('a')) state.x -= 270 * dt;
      if (keys.has('arrowright') || keys.has('d')) state.x += 270 * dt;
      state.x = clamp(state.x, 29, W - 29);
      state.spawn -= dt;
      if (state.spawn <= 0) {
        state.items.push({ x: 24 + Math.random() * (W - 48), y: -18 });
        state.spawn = Math.max(.52, 1.12 - state.elapsed * .011);
      }
      const speed = 75 + state.elapsed * 1.75;
      state.items = state.items.filter(item => {
        item.y += speed * dt;
        if (item.y >= 240 && item.y < LINE && Math.abs(item.x - state.x) < 31) {
          state.score++; state.effects.push({ x: item.x, y: 238, life: .55 }); state.flash = .8;
          if (soundRef.current) sound('catch');
          setHud({ score: state.score, lost: state.lost, time: Math.ceil(DURATION - state.elapsed) });
          return false;
        }
        if (item.y >= LINE) {
          state.lost++;
          if (soundRef.current) sound('lost');
          setHud({ score: state.score, lost: state.lost, time: Math.max(0, Math.ceil(DURATION - state.elapsed)) });
          return false;
        }
        return true;
      });
      state.effects = state.effects.filter(effect => (effect.life -= dt) > 0);
      state.flash = Math.max(0, state.flash - dt * 2.8);
      const remaining = Math.max(0, Math.ceil(DURATION - state.elapsed));
      if (remaining !== state.shownTime) { state.shownTime = remaining; setHud({ score: state.score, lost: state.lost, time: remaining }); }
      draw(state);
      if (state.lost >= 3 || state.elapsed >= DURATION) end(state);
      else raf = requestAnimationFrame(tick);
    }
    function keydown(event) {
      if (!game.current?.running) return;
      const key = event.key.toLowerCase();
      if (['arrowleft', 'arrowright', 'a', 'd'].includes(key)) { event.preventDefault(); keys.add(key); }
    }
    const keyup = event => keys.delete(event.key.toLowerCase());
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; last = 0; if (visible && game.current?.running && !raf) raf = requestAnimationFrame(tick); else if (!visible) { cancelAnimationFrame(raf); raf = 0; } });
    const visibility = () => { last = 0; if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (visible && game.current?.running && !raf) raf = requestAnimationFrame(tick); };
    observer.observe(el); document.addEventListener('visibilitychange', visibility);
    window.addEventListener('keydown', keydown); window.addEventListener('keyup', keyup);
    game.current = { x: W / 2, items: [], effects: [], flash: 0, running: false, score: 0, lost: 0, elapsed: 0, spawn: .7, shownTime: DURATION, begin() { this.running = true; last = 0; if (visible && !document.hidden) raf = requestAnimationFrame(tick); } };
    draw(game.current);
    return () => { cancelAnimationFrame(raf); observer.disconnect(); document.removeEventListener('visibilitychange', visibility); window.removeEventListener('keydown', keydown); window.removeEventListener('keyup', keyup); };
  }, [best]);

  function start() {
    const state = game.current;
    if (!state) return;
    Object.assign(state, { x: W / 2, items: [], effects: [], flash: 0, score: 0, lost: 0, elapsed: 0, spawn: .7, shownTime: DURATION });
    setHud({ score: 0, lost: 0, time: DURATION }); setStatus('playing');
    if (soundOn) sound('start');
    state.begin();
    canvas.current.focus();
  }
  function move(event) {
    if (!game.current?.running) return;
    const rect = canvas.current.getBoundingClientRect();
    game.current.x = clamp((event.clientX - rect.left) * W / rect.width, 29, W - 29);
  }
  useEffect(() => { if (autoStart) start(); }, []);
  return <div className="game-shell">
    <div className="game-hud"><span>SAVED <strong>{hud.score}</strong></span><span>BEST <strong>{best}</strong></span><span>LOST <strong>{hud.lost}/3</strong></span><span>TIME <strong>{hud.time}s</strong></span></div>
    <div className="game-stage">
      <canvas ref={canvas} tabIndex={0} onPointerDown={event => { canvas.current.setPointerCapture(event.pointerId); move(event); }} onPointerMove={event => { if (event.buttons || event.pointerType === 'touch') move(event); }} aria-label="Save the Reels game. Move with left and right arrows or A and D, or drag on touch." />
      {status !== 'playing' && <div className="game-overlay" onClick={status === 'ready' ? start : undefined}><h3>{status === 'over' ? (hud.lost >= 3 ? 'Archive lost.' : 'Time’s up.') : 'Save the Reels'}</h3><p>{status === 'over' ? `You saved ${hud.score} ${hud.score === 1 ? 'file' : 'files'}. In real life, ReelKeep does this automatically.` : 'Catch the falling files before they reach deletion.'}</p><button type="button" onClick={event => { event.stopPropagation(); start(); }}>{status === 'over' ? 'Play again' : 'Start saving'}</button>{status === 'over' && <a href="https://reelkeep-revoltz.pages.dev/" target="_blank" rel="noopener noreferrer">Meet ReelKeep ↗</a>}</div>}
    </div>
    <p className="game-controls">Move with ← → or A / D · Drag on touch · 3 lost files ends the run</p>
  </div>;
}
