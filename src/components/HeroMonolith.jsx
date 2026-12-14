import { useEffect, useRef } from 'react';

export default function HeroMonolith() {
  const host = useRef(null);

  useEffect(() => {
    const node = host.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduce.matches) return;
    let disposed = false, active = false, loading = false, frame = 0, renderer, geometry, edges, material, lineMaterial;
    let pointerX = 0, pointerY = 0;
    let observer, resizeObserver;
    const onMove = (event) => {
      const rect = node.getBoundingClientRect();
      pointerX = (event.clientX - rect.left) / rect.width - .5;
      pointerY = (event.clientY - rect.top) / rect.height - .5;
    };
    const onVisibility = () => { active = !document.hidden && observerVisible; if (active) start(); else { cancelAnimationFrame(frame); frame = 0; } };
    let observerVisible = false;

    async function setup() {
      loading = true;
      const THREE = await import('three');
      if (disposed) return;
      try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' }); }
      catch { return; }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setClearColor(0x000000, 0);
      node.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, 1, .1, 100);
      camera.position.set(0, 0, 7.5);
      // Original asymmetric, angular monolith. No game geometry or assets.
      const vertices = new Float32Array([
        0,2.25,0, -1.0,.55,.65, .75,.85,.7,
        0,2.25,0, .75,.85,.7, .95,.6,-.8,
        0,2.25,0, .95,.6,-.8, -1.0,.55,.65,
        -1.0,.55,.65, -.8,-1.65,.45, .7,-1.5,.7,
        -1.0,.55,.65, .7,-1.5,.7, .75,.85,.7,
        .75,.85,.7, .7,-1.5,.7, .9,-1.7,-.7,
        .75,.85,.7, .9,-1.7,-.7, .95,.6,-.8,
        .95,.6,-.8, .9,-1.7,-.7, -.7,-1.75,-.65,
        .95,.6,-.8, -.7,-1.75,-.65, -1.0,.55,.65,
        -1.0,.55,.65, -.7,-1.75,-.65, -.8,-1.65,.45,
        -.8,-1.65,.45, -.7,-1.75,-.65, .9,-1.7,-.7,
        -.8,-1.65,.45, .9,-1.7,-.7, .7,-1.5,.7,
      ]);
      geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
      geometry.computeVertexNormals();
      material = new THREE.MeshBasicMaterial({ color: 0x1b1113, side: THREE.DoubleSide });
      lineMaterial = new THREE.LineBasicMaterial({ color: 0xff4655, transparent: true, opacity: .82 });
      const group = new THREE.Group();
      group.add(new THREE.Mesh(geometry, material));
      edges = new THREE.EdgesGeometry(geometry, 1);
      group.add(new THREE.LineSegments(edges, lineMaterial));
      scene.add(group);
      const size = () => { const w = node.clientWidth, h = node.clientHeight; if (w && h) { renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); renderer.render(scene,camera); } };
      resizeObserver = new ResizeObserver(size); resizeObserver.observe(node); size();
      let last = 0;
      const tick = (now) => {
        if (!active || disposed) return;
        const dt = Math.min(now - last, 50); last = now;
        group.rotation.y += dt * .00018;
        group.rotation.x += (pointerY * .12 - group.rotation.x) * .025;
        group.rotation.z += (pointerX * .08 - group.rotation.z) * .025;
        renderer.render(scene, camera);
        frame = requestAnimationFrame(tick);
      };
      start = () => { if (!active || frame) return; frame = requestAnimationFrame(function loop(now) { frame = 0; tick(now); }); };
      if (active) start();
    }
    let start = () => {};
    observer = new IntersectionObserver(([entry]) => { observerVisible = entry.isIntersecting; onVisibility(); if (observerVisible && !renderer && !loading) setup(); }, { threshold: .01 });
    observer.observe(node);
    document.addEventListener('visibilitychange', onVisibility);
    node.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      disposed = true; active = false; cancelAnimationFrame(frame);
      observer.disconnect(); resizeObserver?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      node.removeEventListener('pointermove', onMove);
      geometry?.dispose(); edges?.dispose(); material?.dispose(); lineMaterial?.dispose(); renderer?.dispose();
      renderer?.domElement.remove();
    };
  }, []);

  return <div ref={host} className="monolith" role="img" aria-label="Original angular red wireframe monolith"><div className="monolith-fallback" aria-hidden="true" /></div>;
}

