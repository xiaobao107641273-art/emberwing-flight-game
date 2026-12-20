// Keyboard and mouse: throttle, roll, pitch, look, cockpit toggle.
const Keys = {};
let chaseDist = 86, chaseHeight = 30, chaseSide = 0, lookAhead = 190;
let cockpitView = false, mouseLook = { x: 0, y: 0 }, dragging = false;
function bindKeyboardAndMouseLook() {
  const map = { KeyW: 'w', KeyS: 's', KeyA: 'a', KeyD: 'd', ArrowUp: 'up', ArrowDown: 'down', ShiftLeft: 'shift', ShiftRight: 'shift' };
  addEventListener('keydown', e => {
    if (map[e.code]) Keys[map[e.code]] = true;
    if (e.code === 'Space') { e.preventDefault(); dropCargoWithWindDrift(); }
    if (e.code === 'KeyF') { Flight.flaps = !Flight.flaps; showWarning(Flight.flaps ? 'FLAPS DOWN' : 'FLAPS UP'); }
    if (e.code === 'KeyC') cockpitView = !cockpitView;
    if (e.code === 'KeyP') Flight.paused = !Flight.paused;
    if (e.code === 'KeyM') toggleMute();
    if (e.code === 'KeyR' && Flight.over) resetFlight();
    if (e.code === 'Digit1') setMission('ring');
    if (e.code === 'Digit2') setMission('cargo');
    if (e.code === 'Digit3') setMission('storm');
  });
  addEventListener('keyup', e => { if (map[e.code]) Keys[map[e.code]] = false; });
  addEventListener('mousedown', () => dragging = true);
  addEventListener('mouseup', () => dragging = false);
  addEventListener('mousemove', e => {
    if (!dragging) return;
    mouseLook.x = Math.max(-1.1, Math.min(1.1, mouseLook.x + e.movementX * 0.004));
    mouseLook.y = Math.max(-0.55, Math.min(0.55, mouseLook.y + e.movementY * 0.003));
  });
}
function setMission(mode) {
  Flight.mode = mode;
  const name = document.getElementById('missionName');
  const text = document.getElementById('missionText');
  if (mode === 'cargo') { name.textContent = 'CARGO DROP'; text.textContent = 'Press Space to drop the light-core. Mind the east wind drift.'; }
  else if (mode === 'storm') { name.textContent = 'STORM RESCUE'; text.textContent = 'Wind shear ahead — keep speed up and wings level to reach the beacon.'; }
  else { name.textContent = 'RING RUN'; text.textContent = 'Fly through the golden ring to light the isle below.'; }
}
function updateChaseAndCockpitCamera(camera) {
  const back = new THREE.Vector3(Math.sin(Flight.heading), 0, -Math.cos(Flight.heading));
  if (cockpitView) {
    camera.position.copy(Flight.pos).add(new THREE.Vector3(0, 5, 0));
    const look = Flight.pos.clone().add(back.multiplyScalar(240));
    look.y += Flight.pitch * 160;
    camera.lookAt(look);
    aircraft.visible = false;
  } else {
    aircraft.visible = true;
    const offset = back.clone().multiplyScalar(-chaseDist);
    offset.y = chaseHeight + mouseLook.y * 46;
    offset.add(new THREE.Vector3(Math.cos(Flight.heading), 0, Math.sin(Flight.heading)).multiplyScalar(chaseSide));
    const side = new THREE.Vector3(Math.cos(Flight.heading), 0, Math.sin(Flight.heading)).multiplyScalar(mouseLook.x * 52);
    camera.position.copy(Flight.pos).add(offset).add(side);
    const look = Flight.pos.clone().add(back.multiplyScalar(lookAhead));
    look.y += 8;
    camera.lookAt(look);
  }
}
