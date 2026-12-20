import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const weak = matchMedia('(max-width:800px)').matches || (navigator.hardwareConcurrency || 4) < 4;
const dpr = () => Math.min(devicePixelRatio, weak ? 1 : 2);
function lights(s) { s.add(new THREE.AmbientLight(0xffffff, .8)); const d = new THREE.DirectionalLight(0xffffff, 2); d.position.set(3, 5, 4); s.add(d); }
function fruit(color, sx, sy, sz, x, y, z) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, weak ? 20 : 48, weak ? 20 : 48), new THREE.MeshPhysicalMaterial({ color, roughness: .35, clearcoat: .6 }));
  m.scale.set(sx, sy, sz); m.position.set(x, y, z); return m;
}
export function heroScene(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !weak }); r.setPixelRatio(dpr());
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, .1, 100); cam.position.z = 9; lights(s);
  const list = [fruit(0xff8c1a, 1, 1, 1, 3.2, 1.2, 0), fruit(0xffc23d, .8, 1.1, .8, 4.6, -1.4, -1), fruit(0xe0224a, .6, .75, .6, 2, -2, 1), fruit(0x2e8b57, 1.4, 1, 1, 5.8, 2.2, -2)];
  list.forEach((m, i) => { m.userData.p = i; s.add(m); });
  let mx = 0, my = 0; addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  const resize = () => { r.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); cam.position.x = innerWidth < 800 ? 0 : -1; };
  addEventListener('resize', resize); resize();
  const t0 = performance.now();
  (function loop() { const t = (performance.now() - t0) / 1000;
    list.forEach(m => { m.rotation.y += .01; m.position.y += Math.sin(t + m.userData.p) * .003; });
    s.rotation.y += (mx * .6 - s.rotation.y) * .05; s.rotation.x += (my * .4 - s.rotation.x) * .05;
    r.render(s, cam); requestAnimationFrame(loop); })();
}
export function productViewer(box, url) {
  const c = document.createElement('canvas'); box.innerHTML = ''; box.append(c);
  const r = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: !weak }); r.setPixelRatio(dpr());
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .01, 100); lights(s);
  const g = new THREE.Group(); s.add(g); let vis = false, ok = false;
  new GLTFLoader().load(url, gl => {
    const b = new THREE.Box3().setFromObject(gl.scene), sz = b.getSize(new THREE.Vector3()), ctr = b.getCenter(new THREE.Vector3());
    gl.scene.position.sub(ctr); const k = 2 / Math.max(sz.x, sz.y, sz.z); g.scale.setScalar(k); g.add(gl.scene); cam.position.z = 5; ok = true;
  }, undefined, () => { box.textContent = '🍉'; vis = false; });
  new IntersectionObserver(e => vis = e[0].isIntersecting).observe(box);
  box.onpointerenter = () => g.userData.fast = 3; box.onpointerleave = () => g.userData.fast = 1;
  (function loop() { if (vis && ok) { const w = box.clientWidth, h = box.clientHeight; if (c.width !== w * dpr()) { r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    g.rotation.y += .01 * (g.userData.fast || 1); r.render(s, cam); } requestAnimationFrame(loop); })();
}
