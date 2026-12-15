import { useEffect, useRef } from 'react';

export default function DeskScene({ compact = false }) {
  const canvas = useRef(null);
  useEffect(() => {
    const element = canvas.current, context = element.getContext('2d', { alpha: false });
    if (!context) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = 415, height = compact ? 68 : 104;
    element.width = width; element.height = height; context.imageSmoothingEnabled = false;
    let visible = false, timer, frame = 0;
    const box = (x, y, w, h, color) => { context.fillStyle = color; context.fillRect(x, y, w, h); };
    const draw = () => {
      const t = reduced ? 0 : frame;
      box(0, 0, width, height, '#10141a');
      // Sparse, hand-placed stars. A few dim in and out.
      for (const [x,y] of [[20,13],[58,22],[105,9],[155,18],[212,11],[261,26],[324,10],[389,18]]) {
        box(x,y,2,2,(t + x)%9 < 7 ? '#c7bba0' : '#4c5157');
      }
      const ground = compact ? 45 : 70;
      // Stepped terrain and a far ridge, all square-edged.
      for (const [x,y,w] of [[0,ground-13,46],[44,ground-20,43],[85,ground-14,44],[127,ground-24,58],[184,ground-16,55],[237,ground-27,54],[289,ground-16,54],[341,ground-21,74]]) box(x,y,w,height-y,'#242c2a');
      box(0,ground,415,height-ground,'#313a34');
      for (let x=0; x<415; x+=26) { box(x,ground+5,14,3,'#3b453b'); box(x+9,ground+17,7,3,'#28312d'); }
      // Tiny timber house with a staggered roof and warm window panes.
      const houseY = compact ? 18 : 37;
      box(146,houseY+12,103,ground-houseY-2,'#665344');
      box(139,houseY+9,117,6,'#353331'); box(149,houseY+3,96,6,'#45413b');
      box(163,houseY+20,20,22,'#b49762'); box(166,houseY+23,14,16,(t%12 < 10)?'#e1b87b':'#a8855f');
      box(204,houseY+20,20,22,'#b49762'); box(207,houseY+23,14,16,(t%15 < 13)?'#e1b87b':'#9e805b');
      box(187,houseY+24,13,ground-houseY-24,'#3d3631'); box(194,houseY+32,2,2,'#c7a778');
      box(148,houseY+14,8,ground-houseY-14,'#59483b'); box(238,houseY+14,8,ground-houseY-14,'#59483b');
      // Two blocky trees, layered canopies, with plain trunks.
      for (const [x,scale] of [[64,1],[316,1.15]]) {
        const y=ground-37*scale;
        box(x+16,y+21,8,ground-y,'#51473b');
        box(x+6,y+13,28,12,'#354b3e'); box(x,y+22,40,9,'#30473a');
        box(x+11,y+4,18,12,'#3d5544'); box(x+16,y,8,5,'#49604b');
      }
      // A small torch with a restrained warm halo, flickering in blocks.
      box(275,ground-12,3,12,'#80694f');
      box(273,ground-18,7,7,(t%3===0)?'#d7a46c':'#e7b77b');
      box(270,ground-21,13,3,'#765f48');
      box(0,ground+1,415,2,'#54604c');
      frame++;
    };
    const start = () => { if (!visible || document.hidden || reduced || timer) return; timer = setInterval(draw, 600); };
    const stop = () => { clearInterval(timer); timer = undefined; };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); else stop(); });
    const visibility = () => { if (document.hidden) stop(); else start(); };
    draw(); observer.observe(element); document.addEventListener('visibilitychange', visibility);
    return () => { stop(); observer.disconnect(); document.removeEventListener('visibilitychange', visibility); };
  }, [compact]);
  return <canvas ref={canvas} className="desk-canvas" role="img" aria-label={compact ? 'Original pixel-art terrain at night' : 'Original blocky night landscape with a small house, glowing windows, trees, stars and a torch'} />;
}
