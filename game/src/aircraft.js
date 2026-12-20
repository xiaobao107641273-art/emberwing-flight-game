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
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(4.3, 16, 12),
    new THREE.MeshLambertMaterial({ color: 0x18324e, emissive: 0x2a5a8a }));
  canopy.scale.set(0.88, 0.78, 1.85); canopy.position.set(0, 3.8, -4); aircraft.add(canopy);
  // White tapered wing with orange cheatline: reads as a built aircraft, not a slab.
  const wingShape = new THREE.Shape();
  wingShape.moveTo(-30, 2.2); wingShape.lineTo(-30, -2.6); wingShape.lineTo(0, -5.2);
  wingShape.lineTo(30, -2.6); wingShape.lineTo(30, 2.2); wingShape.lineTo(0, 4.6); wingShape.closePath();
  const wing = new THREE.Mesh(new THREE.ExtrudeGeometry(wingShape, { depth: 1.1, bevelEnabled: false }), white);
  wing.rotation.x = Math.PI / 2; wing.position.set(0, 1.2, -3); aircraft.add(wing);
  const cheatline = new THREE.Mesh(new THREE.BoxGeometry(56, 0.5, 1.6), orange);
  cheatline.position.set(0, 1.45, -6.4); aircraft.add(cheatline);
  [-29, 29].forEach(x => {
    const tip = new THREE.Mesh(new THREE.BoxGeometry(5, 2.6, 5.4), orange);
    tip.position.set(x, 1.4, -3); aircraft.add(tip);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(1.7, 10, 10),
      new THREE.MeshBasicMaterial({ color: x < 0 ? 0xff3344 : 0x33ff77 }));
    lamp.position.set(x, 2.4, -3); aircraft.add(lamp); navLights.push(lamp);
  });
  const tailWing = new THREE.Mesh(new THREE.BoxGeometry(20, 0.9, 6), white);
  tailWing.position.set(0, 2.2, 16); aircraft.add(tailWing);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.9, 11, 7), white);
  fin.position.set(0, 6, 16); aircraft.add(fin);
  const finTip = new THREE.Mesh(new THREE.BoxGeometry(1.1, 4, 7.2), orange);
  finTip.position.set(0, 10.4, 16); aircraft.add(finTip);
  propeller = new THREE.Group();
  const bladeGeo = new THREE.BoxGeometry(1.6, 25, 0.5);
  const blade1 = new THREE.Mesh(bladeGeo, dark);
  const blade2 = new THREE.Mesh(bladeGeo, dark); blade2.rotation.z = Math.PI / 2;
  const disc = new THREE.Mesh(new THREE.CircleGeometry(13, 28),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, side: THREE.DoubleSide }));
  propeller.add(blade1, blade2, disc);
  propeller.position.z = -26; aircraft.add(propeller);
  [-5.5, 5.5].forEach(x => { // fixed gear legs and wheels
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 6, 8), dark);
    leg.position.set(x, -6, -2); aircraft.add(leg);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 1.4, 14), dark);
    wheel.rotation.z = Math.PI / 2; wheel.position.set(x, -9.2, -2); aircraft.add(wheel);
    const spat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.4, 7), orange);
    spat.position.set(x, -8.2, -2); aircraft.add(spat);
  });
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
