// Dusk archipelago: sea, islands, mountains, lit towns, lighthouse, runway.
let townLightMeshes = [];
function seededRandom(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function buildDuskArchipelago(scene) {
  const rnd = seededRandom(7);
  scene.fog = new THREE.Fog(0x5a3566, 700, 3400);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(4200, 24, 16),
    new THREE.MeshBasicMaterial({ color: 0x7a4a8c, side: THREE.BackSide }));
  scene.add(sky);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(190, 40), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
  sun.position.set(900, 330, -2600); scene.add(sun);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(7000, 7000),
    new THREE.MeshLambertMaterial({ color: 0x1d4e79 }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -2; scene.add(sea);
  scene.add(new THREE.AmbientLight(0xffc9a3, 0.95));
  const dusk = new THREE.DirectionalLight(0xffa95e, 1.7);
  dusk.position.set(700, 900, -900); scene.add(dusk);
  for (let i = 0; i < 12; i++) buildIsland(scene, rnd, i);
  buildRunway(scene);
  buildClouds(scene, rnd);
}
function buildIsland(scene, rnd, i) {
  const p = RING_ROUTE[i];
  const cx = p.x + (rnd() - 0.5) * 160, cz = p.z - 90 - rnd() * 120;
  const island = new THREE.Mesh(new THREE.ConeGeometry(190 + rnd() * 130, 95 + rnd() * 90, 9),
    new THREE.MeshLambertMaterial({ color: i % 2 ? 0x3f6b4f : 0x5a5a72, flatShading: true }));
  island.position.set(cx, 28, cz); scene.add(island);
  const shore = new THREE.Mesh(new THREE.CylinderGeometry(230 + rnd() * 120, 260 + rnd() * 120, 14, 18),
    new THREE.MeshLambertMaterial({ color: 0xc9a86a }));
  shore.position.set(cx, 2, cz); scene.add(shore);
  const town = new THREE.Group();
  for (let b = 0; b < 26; b++) {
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
  const strip = new THREE.Mesh(new THREE.BoxGeometry(74, 3, 560),
    new THREE.MeshLambertMaterial({ color: 0x2b2b38 }));
  strip.position.set(330, 4, -500); scene.add(strip);
  for (let i = 0; i < 14; i++) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(5, 1, 24), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    dash.position.set(330, 7, -250 - i * 38); scene.add(dash);
    [-40, 40].forEach(off => {
      const edge = new THREE.Mesh(new THREE.SphereGeometry(3.4, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe27a }));
      edge.position.set(330 + off, 9, -250 - i * 38); scene.add(edge);
    });
  }
  const isle = new THREE.Mesh(new THREE.CylinderGeometry(300, 340, 16, 20),
    new THREE.MeshLambertMaterial({ color: 0x4a6b52 }));
  isle.position.set(330, -4, -500); scene.add(isle);
}
function buildClouds(scene, rnd) {
  for (let i = 0; i < 42; i++) {
    const cloud = new THREE.Mesh(new THREE.SphereGeometry(46 + rnd() * 70, 10, 8),
      new THREE.MeshLambertMaterial({ color: 0xffc9d9, transparent: true, opacity: 0.82 }));
    cloud.scale.y = 0.32;
    cloud.position.set((rnd() - 0.5) * 3600, 330 + rnd() * 220, -rnd() * 3600 + 500);
    scene.add(cloud);
  }
}
