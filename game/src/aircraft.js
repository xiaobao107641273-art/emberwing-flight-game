// Procedural orange-white propeller aircraft with lit navigation lights.
let aircraft = null, propeller = null, navLights = [], trailPoints = null;
function buildAircraft(scene) {
  aircraft = new THREE.Group();
  const orange = new THREE.MeshLambertMaterial({ color: 0xff7a2e });
  const white = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const dark = new THREE.MeshLambertMaterial({ color: 0x22304a });
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 2.4, 34, 14), white);
  fuselage.rotation.x = Math.PI / 2; aircraft.add(fuselage);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(4.4, 9, 14), orange);
  nose.rotation.x = -Math.PI / 2; nose.position.z = -21; aircraft.add(nose);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(4.75, 3.4, 12, 14), orange);
  stripe.rotation.x = Math.PI / 2; stripe.position.z = 4; aircraft.add(stripe);
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(4.1, 14, 10),
    new THREE.MeshLambertMaterial({ color: 0x1d3a5f, transparent: true, opacity: 0.92 }));
  canopy.scale.set(0.85, 0.72, 1.7); canopy.position.set(0, 3.6, -4); aircraft.add(canopy);
  [-1, 1].forEach(s => { // tapered swept wings read as a real aircraft, not a plank
    const wing = new THREE.Mesh(new THREE.BoxGeometry(30, 1.1, 10), orange);
    wing.position.set(s * 16, 0.6, -2); wing.rotation.y = s * 0.16; wing.scale.z = 1;
    aircraft.add(wing);
  });
  [-29, 29].forEach(x => {
    const tip = new THREE.Mesh(new THREE.BoxGeometry(5, 2.4, 9), white);
    tip.position.set(x, 1.4, -3); aircraft.add(tip);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 10),
      new THREE.MeshBasicMaterial({ color: x < 0 ? 0xff3344 : 0x33ff77 }));
    lamp.position.set(x, 2.4, -3); aircraft.add(lamp); navLights.push(lamp);
  });
  const tailWing = new THREE.Mesh(new THREE.BoxGeometry(20, 0.9, 6), orange);
  tailWing.position.set(0, 2.2, 16); aircraft.add(tailWing);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.9, 11, 7), orange);
  fin.position.set(0, 6, 16); aircraft.add(fin);
  propeller = new THREE.Group();
  const bladeGeo = new THREE.BoxGeometry(1.3, 22, 0.5);
  const blade1 = new THREE.Mesh(bladeGeo, dark);
  const blade2 = new THREE.Mesh(bladeGeo, dark); blade2.rotation.z = Math.PI / 2;
  const disc = new THREE.Mesh(new THREE.CircleGeometry(13, 28),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.13, side: THREE.DoubleSide }));
  propeller.add(blade1, blade2, disc);
  propeller.position.z = -26; aircraft.add(propeller);
  const gear = new THREE.Mesh(new THREE.BoxGeometry(12, 1, 3), dark);
  gear.position.set(0, -5.4, -2); aircraft.add(gear);
  scene.add(aircraft);
  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(90 * 3), 3));
  trailPoints = new THREE.Points(trailGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 3.2, transparent: true, opacity: 0.75 }));
  scene.add(trailPoints);
  return aircraft;
}
function updateAircraftVisual(dt, time) {
  aircraft.position.copy(Flight.pos);
  aircraft.rotation.order = 'YXZ';
  aircraft.rotation.y = -Flight.heading;
  aircraft.rotation.x = -Flight.pitch;
  aircraft.rotation.z = Flight.roll;
  propeller.rotation.z += dt * (18 + Flight.throttle * 46);
  const blink = Math.sin(time * 0.008) > 0.35;
  navLights.forEach(l => l.visible = blink);
  const arr = trailPoints.geometry.attributes.position.array;
  for (let i = arr.length - 3; i >= 3; i -= 3) { arr[i] = arr[i - 3]; arr[i + 1] = arr[i - 2]; arr[i + 2] = arr[i - 1]; }
  arr[0] = Flight.pos.x; arr[1] = Flight.pos.y - 1; arr[2] = Flight.pos.z + 18;
  trailPoints.geometry.attributes.position.needsUpdate = true;
}
