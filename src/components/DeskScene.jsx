import { useEffect, useRef } from 'react';

export default function DeskScene({ compact = false }) {
  const canvas = useRef(null);
  useEffect(() => {
    const element = canvas.current;
    const context = element.getContext('2d', { alpha: false });
    if (!context) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = 415, height = compact ? 68 : 104;
    element.width = width; element.height = height;
    context.imageSmoothingEnabled = false;
    let visible = false, timer, frame = 0;
    const rect = (x, y, w, h, color) => { context.fillStyle = color; context.fillRect(x, y, w, h); };
    const scene = () => {
      const t = reduced ? 0 : frame;
      rect(0, 0, width, height, '#141820');
      // Quiet night sky and distant, uneven skyline.
      for (const [x,y] of [[25,14],[63,8],[97,24],[145,12],[198,19],[245,9],[296,20],[349,11],[390,25]]) rect(x,y,2,2,'#d7cba9');
      rect(0, height-52, width, 52, '#1d2025');
      for (const [x,w,h] of [[0,30,30],[26,36,42],[59,31,35],[87,45,48],[129,27,29],[153,41,39],[191,38,32],[225,44,46],[267,34,30],[298,41,44],[337,31,37],[364,51,49]]) rect(x,height-h-32,w,h,'#242b35');
      for (const [x,y] of [[36,36],[74,46],[108,29],[167,43],[209,37],[280,48],[317,30],[372,42]]) rect(x,y,3,4,(t%12<8 || x%2===0)?'#b5a071':'#323845');
      // Window frame, sill, and wall.
      rect(10,5,395,3,'#3b3c40'); rect(10,5,3,height-30,'#3b3c40'); rect(402,5,3,height-30,'#3b3c40');
      rect(10,height-29,395,4,'#4b4140'); rect(203,8,3,height-37,'#3b3c40');
      rect(0,height-25,width,25,'#302727'); rect(0,height-21,width,3,'#4c3932');
      // Desk surface and monitor with a hand-drawn interface.
      rect(0,height-18,width,18,'#43302c'); rect(0,height-18,width,3,'#765247');
      rect(117,height-82,137,58,'#10151b'); rect(120,height-79,131,52,'#d3a678');
      rect(123,height-76,125,46,'#172b30');
      rect(130,height-69,31,2,'#82bba6'); rect(130,height-62,70,2,'#546b67'); rect(130,height-55,88,2,'#546b67');
      rect(130,height-48,53,2,'#9c8b73'); rect(130,height-41,78,2,'#546b67');
      if (reduced || t%2===0) rect(210,height-42,3,5,'#b2d3b7');
      rect(178,height-24,16,8,'#5e5651'); rect(163,height-17,46,3,'#75665a');
      // Cup and steam.
      rect(285,height-34,24,16,'#b89370'); rect(289,height-30,16,8,'#5c3d31');
      rect(309,height-30,5,9,'#b89370'); rect(311,height-28,4,5,'#43302c');
      rect(289+(t%3),height-43,2,5,'#b8ada0'); rect(299-(t%3),height-48,2,6,'#8e8f8b');
      // Plant, pot and leaves in a small silhouette.
      rect(55,height-39,25,21,'#8e6250'); rect(59,height-42,17,4,'#ae8065');
      rect(66,height-62,3,21,'#66806a'); rect(58,height-60,12,5,'#547960');
      rect(69,height-67,13,6,'#6b8769'); rect(53,height-53,13,5,'#778b6c');
      rect(27,height-18,362,2,'#765247');
    };
    const draw = () => { scene(); frame++; };
    const start = () => { if (!visible || document.hidden || reduced || timer) return; timer = setInterval(draw, 480); };
    const stop = () => { clearInterval(timer); timer = undefined; };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); else stop(); });
    const visibility = () => { if (document.hidden) stop(); else start(); };
    draw(); observer.observe(element); document.addEventListener('visibilitychange', visibility);
    return () => { stop(); observer.disconnect(); document.removeEventListener('visibilitychange', visibility); };
  }, [compact]);
  return <canvas ref={canvas} className="desk-canvas" role="img" aria-label={compact ? 'Pixel art night skyline' : 'Original pixel art of a founder desk at night, with a monitor, city window, chai and plant'} />;
}
