// Missions: golden rings light isles, cargo drops, runway refuel.
let ringMeshes = [], isleLights = [], cargoMesh = null, cargoVel = null, nextRing = 7;
const RING_ROUTE = [];
for (let i = 0; i < 12; i++) {
  const a = i * 0.72;
  RING_ROUTE.push({ x: Math.sin(a) * (260 + i * 55), y: 120 + (i % 4) * 42, z: -i * 330 + 120 });
}
// Ring 8 sits on the runway axis: plane, gold ring and runway threshold share one vanishing point.
RING_ROUTE[7] = { x: 330, y: 168, z: -170 };
function buildMissions(scene) {
  ringMeshes = []; isleLights = [];
  RING_ROUTE.forEach((p, i) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(i === 7 ? 56 : 46, i === 7 ? 4.2 : 3.2, 12, 72),
      new THREE.MeshBasicMaterial({ color: i < 7 ? 0x37e08b : i === 7 ? 0xffc93c : 0xff8c5a })
    );
    ring.position.set(p.x, p.y, p.z);
    ring.rotation.y = i === 7 ? 0 : i * 0.72;
    scene.add(ring); ringMeshes.push(ring);
    const haloRing = new THREE.Mesh(new THREE.TorusGeometry(i === 7 ? 63 : 52, 2.2, 8, 72),
      new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: i === 7 ? 0.38 : 0.0 }));
    haloRing.position.copy(ring.position); haloRing.rotation.y = ring.rotation.y; scene.add(haloRing);
    if (i === 7) for (let b = 0; b < 8; b++) {
      const a = b * Math.PI / 4;
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(3.6, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xfff2b0 }));
      beacon.position.set(p.x + Math.cos(a) * 56, p.y + Math.sin(a) * 56, p.z);
      scene.add(beacon);
    }
    const glow = new THREE.PointLight(i < 7 ? 0xffb347 : 0x334466, i < 7 ? 2.2 : 0.25, 340);
    glow.position.set(p.x, 28, p.z - 60);
    scene.add(glow); isleLights.push(glow);
  });
  cargoMesh = new THREE.Group();
  const crate = new THREE.Mesh(new THREE.BoxGeometry(7, 7, 7), new THREE.MeshLambertMaterial({ color: 0xffb347 }));
  const chute = new THREE.Mesh(new THREE.ConeGeometry(11, 6, 12), new THREE.MeshLambertMaterial({ color: 0xffffff }));
  chute.position.y = 9; cargoMesh.add(crate, chute); cargoMesh.visible = false;
  scene.add(cargoMesh);
}
function scoreRingPassAndLightIsle() {
  if (nextRing >= 12) return;
  const p = RING_ROUTE[nextRing];
  const d = Flight.pos.distanceTo(new THREE.Vector3(p.x, p.y, p.z));
  if (d < 44) {
    ringMeshes[nextRing].material.color.set(0x37e08b);
    isleLights[nextRing].color.set(0xffb347); isleLights[nextRing].intensity = 2.4;
    lightIslandSettlement(nextRing);
    Flight.ringsLit++; Flight.score += 1000 + Math.round(Flight.fuel * 4);
    Flight.fuel = Math.min(100, Flight.fuel + 4);
    nextRing++;
    playChime();
    showWarning('ISLE ' + Flight.ringsLit + '/12 LIT — +' + (1000) + ' PTS');
    if (Flight.ringsLit >= 12) endMission(true, 'MISSION COMPLETE');
  }
}
function dropCargoWithWindDrift() {
  if (!Flight.cargoReady || cargoMesh.visible) return;
  Flight.cargoReady = false;
  cargoMesh.visible = true;
  cargoMesh.position.copy(Flight.pos); cargoMesh.position.y -= 8;
  cargoVel = new THREE.Vector3(Math.sin(Flight.heading) * 38 + 9, -4, -Math.cos(Flight.heading) * 38);
  document.getElementById('missionName').textContent = 'CARGO DROP';
  document.getElementById('missionText').textContent = 'Light-core away — wind is drifting it east toward the target circle.';
  playDrop();
}
function updateCargo(dt) {
  if (!cargoMesh.visible) return;
  cargoVel.y = Math.max(-22, cargoVel.y - dt * 18);
  cargoMesh.position.addScaledVector(cargoVel, dt);
  cargoMesh.rotation.z = Math.sin(performance.now() * 0.002) * 0.22;
  if (cargoMesh.position.y < 12) {
    cargoMesh.visible = false; Flight.cargoReady = true; Flight.score += 650;
    showWarning('CARGO DELIVERED — +650 PTS'); playChime();
  }
}
function landOnRunwayToRefuel() {
  const onRunway = Math.abs(Flight.pos.x - 330) < 42 && Flight.pos.z < -240 && Flight.pos.z > -760 && Flight.pos.y < 22;
  if (onRunway && Flight.speed < 92) {
    if (!Flight.landed) { Flight.landed = true; showWarning('TOUCHDOWN — REFUELLING'); playTouchdown(); }
    Flight.fuel = Math.min(100, Flight.fuel + 1.4);
    Flight.hull = Math.min(100, Flight.hull + 0.25);
    if (Flight.fuel > 96) showWarning('TANK FULL — THROTTLE UP AND CLIMB');
  } else Flight.landed = false;
}
function resetMissions() {
  nextRing = 0;
  ringMeshes.forEach((r, i) => r.material.color.set(i === 0 ? 0xffc93c : 0xff8c5a));
  isleLights.forEach(l => { l.color.set(0x334466); l.intensity = 0.25; });
  if (cargoMesh) cargoMesh.visible = false;
  Flight.cargoReady = true;
}
