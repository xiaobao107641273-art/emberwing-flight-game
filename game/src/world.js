// Dusk archipelago: sea, islands, mountains, lit towns, lighthouse, runway.
let townLightMeshes = [];
function seededRandom(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function buildDuskArchipelago(scene) {
  const rnd = seededRandom(7);
  scene.fog = new THREE.Fog(0x7a4a72, 1100, 4600);
  // Gradient dusk dome: indigo zenith -> magenta -> ember horizon (v2 contrast, richer depth).
  const skyGeo = new THREE.SphereGeometry(4200, 32, 20);
  const skyPos = skyGeo.attributes.position, skyCols = [];
  const zen = new THREE.Color(0x2a2a6e), mid = new THREE.Color(0x9a4a8c), hor = new THREE.Color(0xff9a4e);
  for (let v = 0; v < skyPos.count; v++) {
    const t = Math.max(0, Math.min(1, skyPos.getY(v) / 4200));
    const c = t < 0.16 ? hor.clone().lerp(mid, t / 0.16) : mid.clone().lerp(zen, Math.min(1,(t - 0.16) / 0.42));
    skyCols.push(c.r, c.g, c.b);
  }
  skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(skyCols, 3));
  scene.add(new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })));
  const starGeo = new THREE.BufferGeometry(), starPts = [];
  for (let s = 0; s < 420; s++) { const a = rnd() * 6.283, e = 0.35 + rnd() * 1.1;
    starPts.push(Math.cos(a) * Math.cos(e) * 4000, Math.sin(e) * 4000, Math.sin(a) * Math.cos(e) * 4000); }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPts, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 7, transparent: true, opacity: 0.85, fog: false })));
  const sun = new THREE.Mesh(new THREE.CircleGeometry(230, 40), new THREE.MeshBasicMaterial({ color: 0xffe09a }));
  sun.position.set(330, 300, -2800); scene.add(sun); // sunset sits in the vanishing point, behind the ring
  const halo = new THREE.Mesh(new THREE.CircleGeometry(430, 40),
    new THREE.MeshBasicMaterial({ color: 0xffb37a, transparent: true, opacity: 0.35 }));
  halo.position.set(330, 300, -2850); scene.add(halo);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(7000, 7000),
    new THREE.MeshLambertMaterial({ color: 0x1d5f8a, emissive: 0x0a2a44 }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -2; scene.add(sea);
  const glitter = new THREE.Mesh(new THREE.PlaneGeometry(300, 3200),
    new THREE.MeshBasicMaterial({ color: 0xffb36e, transparent: true, opacity: 0.34 }));
  glitter.rotation.x = -Math.PI / 2; glitter.position.set(330, 0.5, -1700); scene.add(glitter);
  scene.add(new THREE.AmbientLight(0xffd9b3, 1.45));
  const dusk = new THREE.DirectionalLight(0xffb36e, 2.4);
  dusk.position.set(700, 900, -900); scene.add(dusk);
  for (let i = 0; i < 12; i++) buildIsland(scene, rnd, i);
  buildRunway(scene);
  buildMountainChain(scene, rnd);
  buildClouds(scene, rnd);
}
function buildIsland(scene, rnd, i) {
  const p = RING_ROUTE[i];
  let cx = p.x + (rnd() - 0.5) * 160; const cz = p.z - 90 - rnd() * 120;
  if (i === 7) cx += 300;
  // Clear approach corridor: no island cone may block the ring-to-runway sightline.
  if (Math.abs(cx - 330) < 360 && cz < 140 && cz > -900) cx += cx < 330 ? -420 : 420;
  const island = new THREE.Mesh(new THREE.ConeGeometry(190 + rnd() * 130, 95 + rnd() * 90, 9),
    new THREE.MeshLambertMaterial({ color: i % 2 ? 0x4f8a5f : 0x6a7a8c, flatShading: true }));
  island.position.set(cx, 28, cz); scene.add(island);
  const shore = new THREE.Mesh(new THREE.CylinderGeometry(230 + rnd() * 120, 260 + rnd() * 120, 14, 18),
    new THREE.MeshLambertMaterial({ color: 0xc9a86a }));
  shore.position.set(cx, 2, cz); scene.add(shore);
  const foam = new THREE.Mesh(new THREE.TorusGeometry(255 + rnd() * 110, 5, 6, 40),
    new THREE.MeshBasicMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.65 }));
  foam.rotation.x = Math.PI / 2; foam.position.set(cx, 3, cz); foam.scale.y = 1; scene.add(foam);
  for (let t = 0; t < 30; t++) { // pine trees make the terrain read as land, not blobs
    const tree = new THREE.Mesh(new THREE.ConeGeometry(7, 26, 7),
      new THREE.MeshLambertMaterial({ color: 0x2e6b3e, flatShading: true }));
    const a = rnd() * Math.PI * 2, r = 60 + rnd() * 130;
    tree.position.set(cx + Math.cos(a) * r, 34 + rnd() * 26, cz + Math.sin(a) * r); scene.add(tree);
  }
  const town = new THREE.Group();
  for (let b = 0; b < 40; b++) {
    const lit = i < 7;
    const house = new THREE.Mesh(new THREE.BoxGeometry(13, 12 + rnd() * 26, 13),
      new THREE.MeshLambertMaterial({ color: lit ? 0xffd9a0 : 0x4a4a66, emissive: lit ? 0xcc7722 : 0x000000 }));
    const a = rnd() * Math.PI * 2, r = 45 + rnd() * 120;
    house.position.set(cx + Math.cos(a) * r, 18 + rnd() * 22, cz + Math.sin(a) * r);
    town.add(house);
  }
  scene.add(town); townLightMeshes.push(town);
  if (i % 3 === 0) {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(9, 13, 78, 10),
      new THREE.MeshLambertMaterial({ color: 0xf2f2f2 }));
    tower.position.set(cx + 120, 48, cz + 60); scene.add(tower);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(10, 12, 10),
      new THREE.MeshBasicMaterial({ color: i < 7 ? 0xffe27a : 0x666688 }));
    lamp.position.set(cx + 120, 92, cz + 60); scene.add(lamp);
  }
}
function lightIslandSettlement(i) {
  const town = townLightMeshes[i];
  if (!town) return;
  town.children.forEach(h => { h.material.color.set(0xffd9a0); h.material.emissive.set(0xcc7722); });
}
function buildRunway(scene) {
  const strip = new THREE.Mesh(new THREE.BoxGeometry(92, 3, 560),
    new THREE.MeshLambertMaterial({ color: 0x2b2b38 }));
  strip.position.set(330, 4, -500); scene.add(strip);
  for (let i = 0; i < 14; i++) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(5, 1, 24), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    dash.position.set(330, 7, -250 - i * 38); scene.add(dash);
    [-48, 48].forEach(off => {
      const edge = new THREE.Mesh(new THREE.SphereGeometry(3.4, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe27a }));
      edge.position.set(330 + off, 9, -250 - i * 38); scene.add(edge);
    });
  }
  for (let i = 0; i < 8; i++) { // threshold piano keys, readable through the gold ring
    const key = new THREE.Mesh(new THREE.BoxGeometry(6, 1, 34), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    key.position.set(330 - 35 + i * 10, 7, -248); scene.add(key);
  }
  for (let i = 0; i < 6; i++) { // approach light line leads the eye to the threshold
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(3.2, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xfff2b0 }));
    lamp.position.set(330, 10 + i * 2, -205 + i * 34); scene.add(lamp);
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.6, 10 + i * 2, 1.6),
      new THREE.MeshLambertMaterial({ color: 0x888899 }));
    pylon.position.set(330, (10 + i * 2) / 2, -205 + i * 34); scene.add(pylon);
  }
  const isle = new THREE.Mesh(new THREE.CylinderGeometry(300, 340, 16, 20),
    new THREE.MeshLambertMaterial({ color: 0x4a6b52 }));
  isle.position.set(330, -4, -500); scene.add(isle);
}
function buildClouds(scene, rnd) {
  // Warm dusk cumulus clusters, kept off the vanishing point.
  const mat = new THREE.MeshLambertMaterial({ color: 0xe8a8c8, emissive: 0x66334d, transparent: true, opacity: 0.92 });
  for (let i = 0; i < 24; i++) {
    const cloud = new THREE.Group();
    const puffs = 4 + Math.floor(rnd() * 3);
    for (let p = 0; p < puffs; p++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(30 + rnd() * 42, 12, 10), mat);
      puff.position.set((p - puffs / 2) * 42 + (rnd() - 0.5) * 22, (rnd() - 0.5) * 20, (rnd() - 0.5) * 36);
      puff.scale.y = 0.6; cloud.add(puff);
    }
    let cx = (rnd() - 0.5) * 3800;
    if (Math.abs(cx - 330) < 520) cx += cx < 330 ? -680 : 680;
    cloud.position.set(cx, 500 + rnd() * 280, -rnd() * 3600 + 500);
    scene.add(cloud);
  }
}

function buildMountainChain(scene, rnd) {
  // Snow-capped ridges flank the runway axis so depth and terrain read at thumbnail size.
  [-1, 1].forEach(side => {
    for (let i = 0; i < 7; i++) {
      const h = 200 + rnd() * 210;
      const peak = new THREE.Mesh(new THREE.ConeGeometry(260 + rnd() * 180, h, 7),
        new THREE.MeshLambertMaterial({ color: 0x7488ad, flatShading: true }));
      peak.position.set(330 + side * (720 + i * 140 + rnd() * 160), h / 2 - 10, -500 - i * 260 - rnd() * 160);
      scene.add(peak);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(95, h * 0.34, 7),
        new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }));
      cap.position.set(peak.position.x, h - h * 0.17 - 10, peak.position.z); scene.add(cap);
    }
  });
}
