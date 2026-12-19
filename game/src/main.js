// EMBERWING main loop and deterministic screenshot staging.
const params = new URLSearchParams(location.search);
const shot = params.get('shot') || '';
Flight.pos = new THREE.Vector3(0, 155, 260);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.setSize(innerWidth, innerHeight);
document.getElementById('game').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(64, innerWidth / innerHeight, 0.5, 9000);
buildDuskArchipelago(scene);
buildMissions(scene);
buildAircraft(scene);
bindKeyboardAndMouseLook();
function stageShot(name) {
  if (trailPoints) trailPoints.visible = false; // contrail points balloon near the staged camera
  if (name === 'cover') {
    // Rear three-quarter chase: big banked plane lower-left, gold ring and runway on one vanishing point.
    Flight.pos.set(282, 158, 28); Flight.heading = 0.255; Flight.roll = -0.22; Flight.pitch = 0.02;
    chaseDist = 60; chaseHeight = 17; chaseSide = 20; lookAhead = 125;
    ringMeshes.forEach((r, i) => { if (i < 7) r.visible = false; }); // completed rings behind us
    Flight.speed = 148; Flight.fuel = 38; Flight.hull = 82; Flight.ringsLit = 7; Flight.score = 7420; Flight.darkIn = 222;
  } else if (name === 'cockpit') {
    cockpitView = true;
    Flight.pos.set(330, 88, -60); Flight.heading = 0; Flight.roll = 0.05; Flight.pitch = -0.08;
    Flight.speed = 96; Flight.fuel = 64; Flight.hull = 91; Flight.ringsLit = 8; Flight.darkIn = 180;
    setMission('ring');
    document.getElementById('missionText').textContent = 'Runway ahead — flaps down, watch the edge lights.';
  } else if (name === 'mission') {
    Flight.pos.set(-120, 132, -420); Flight.heading = 0.85; Flight.roll = 0.3;
    Flight.speed = 112; Flight.fuel = 57; Flight.hull = 76; Flight.ringsLit = 9; Flight.darkIn = 150;
    setMission('cargo'); dropCargoWithWindDrift();
    cargoMesh.position.set(Flight.pos.x + 42, Flight.pos.y - 52, Flight.pos.z - 95);
  } else if (name === 'landing') {
    Flight.pos.set(330, 26, -380); Flight.heading = 0; Flight.roll = 0.01; Flight.pitch = -0.02;
    Flight.speed = 62; Flight.fuel = 44; Flight.hull = 88; Flight.ringsLit = 12; Flight.score = 12840; Flight.darkIn = 64;
    for (let i = 0; i < 9; i++) { // touchdown tyre smoke
      const puff = new THREE.Mesh(new THREE.SphereGeometry(4 + i * 1.1, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 - i * 0.04 }));
      puff.position.set(330 + (i % 2 ? 7 : -7), 10 + i * 0.7, -366 + i * 9); puff.scale.y = 0.55; scene.add(puff);
    }
    endMission(true, 'MISSION COMPLETE');
    const msg = document.getElementById('msg'); msg.style.top = '33%'; msg.style.fontSize = '44px';
  }
}
if (shot) stageShot(shot);
let last = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  let stalled = false;
  if (!Flight.paused && !Flight.over && !shot) {
    stalled = updateThrottleTurnAndStall(dt, Keys);
    scoreRingPassAndLightIsle();
    updateCargo(dt);
    landOnRunwayToRefuel();
    if (Flight.mode === 'storm') Flight.roll += Math.sin(now * 0.004) * dt * 0.55;
  }
  ringMeshes.forEach((r, i) => { r.rotation.z += dt * (i === nextRing ? 0.7 : 0.18); const s = i === nextRing ? 1 + Math.sin(now * 0.005) * 0.05 : 1; r.scale.set(s, s, s); });
  updateAircraftVisual(shot ? 0.016 : dt, now);
  updateChaseAndCockpitCamera(camera);
  renderLitFlightInstruments(stalled);
  updateEngineSound();
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
