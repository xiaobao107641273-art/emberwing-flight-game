// EMBERWING flight model: throttle, turn discipline, stall, fuel and damage.
const Flight = {
  pos: null, heading: 1.256, pitch: 0.02, roll: -0.28, speed: 148, throttle: 0.72,
  fuel: 38, hull: 82, score: 7420, ringsLit: 7, darkIn: 222, paused: false, over: false,
  flaps: false, boost: false, mode: 'ring', cargoReady: true, landed: false
};
function updateThrottleTurnAndStall(dt, keys) {
  if (keys.w) Flight.throttle = Math.min(1, Flight.throttle + dt * 0.55);
  if (keys.s) Flight.throttle = Math.max(0, Flight.throttle - dt * 0.55);
  Flight.boost = !!keys.shift && Flight.fuel > 0;
  const targetSpeed = 42 + Flight.throttle * 150 + (Flight.boost ? 55 : 0) - (Flight.flaps ? 24 : 0);
  Flight.speed += (targetSpeed - Flight.speed) * Math.min(1, dt * 0.7);
  const rollTarget = (keys.a ? -0.85 : 0) + (keys.d ? 0.85 : 0);
  Flight.roll += (rollTarget - Flight.roll) * Math.min(1, dt * 3.2);
  const pitchTarget = (keys.up ? 0.34 : 0) + (keys.down ? -0.34 : 0);
  Flight.pitch += (pitchTarget - Flight.pitch) * Math.min(1, dt * 2.6);
  const stallSpeed = Flight.flaps ? 52 : 68;
  const stalled = Flight.speed < stallSpeed;
  if (stalled) Flight.pitch -= dt * 0.55;
  const turnRate = Math.sin(Flight.roll) * 0.62 * Math.min(1.4, Flight.speed / 120);
  Flight.heading += turnRate * dt;
  const climb = Math.sin(Flight.pitch) * Flight.speed * 0.62 - Math.abs(Math.sin(Flight.roll)) * 9 - (stalled ? 26 : 0);
  const forward = Flight.speed * 0.72;
  Flight.pos.x += Math.sin(Flight.heading) * forward * dt;
  Flight.pos.z += -Math.cos(Flight.heading) * forward * dt;
  Flight.pos.y = Math.max(6, Math.min(420, Flight.pos.y + climb * dt));
  const burn = dt * (0.55 + Flight.throttle * 1.15) * (Flight.boost ? 2.2 : 1);
  Flight.fuel = Math.max(0, Flight.fuel - burn);
  Flight.darkIn = Math.max(0, Flight.darkIn - dt);
  if (Flight.pos.y <= 7 && Flight.speed > 105) damageHull(dt * 18, 'Hard ground contact');
  if (Flight.fuel <= 0 && Flight.pos.y <= 8) endMission(false, 'OUT OF FUEL');
  if (Flight.darkIn <= 0 && Flight.ringsLit < 12) endMission(false, 'DARKNESS FELL');
  return stalled;
}
function updateAltitudeSpeedHeading() {
  return {
    altitudeFt: Math.round(Flight.pos.y * 8),
    speedKt: Math.round(Flight.speed),
    headingDeg: Math.round(((Flight.heading * 180 / Math.PI) % 360 + 360) % 360),
    darkText: String(Math.floor(Flight.darkIn / 60)).padStart(2, '0') + ':' + String(Math.floor(Flight.darkIn % 60)).padStart(2, '0')
  };
}
function damageHull(amount, why) {
  Flight.hull = Math.max(0, Flight.hull - amount);
  showWarning(why.toUpperCase() + ' — HULL ' + Math.round(Flight.hull) + '%');
  if (Flight.hull <= 0) endMission(false, 'AIRCRAFT LOST');
}
function endMission(won, title) {
  if (Flight.over) return;
  Flight.over = true;
  const grade = Flight.ringsLit >= 12 ? 'S' : Flight.ringsLit >= 9 ? 'A' : Flight.ringsLit >= 6 ? 'B' : 'C';
  const el = document.getElementById('msg');
  el.style.display = 'block';
  el.innerHTML = (won ? 'MISSION COMPLETE' : title) + '<small>' + Flight.ringsLit + '/12 isles lit · Score ' + Flight.score.toLocaleString() +
    '<br>Fuel ' + Math.round(Flight.fuel) + '% · Hull ' + Math.round(Flight.hull) + '% · Grade ' + grade + '<br>Press R to fly again</small>';
}
function resetFlight() {
  Flight.pos.set(0, 155, 260); Flight.heading = 1.256; Flight.pitch = 0.02; Flight.roll = -0.28;
  Flight.speed = 148; Flight.throttle = 0.72; Flight.fuel = 92; Flight.hull = 100;
  Flight.score = 0; Flight.ringsLit = 0; Flight.darkIn = 480; Flight.over = false; Flight.landed = false;
  document.getElementById('msg').style.display = 'none';
  resetMissions();
}
