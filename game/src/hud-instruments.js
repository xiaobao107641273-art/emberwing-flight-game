// Lit HUD, round instruments and a compass minimap, readable at thumbnail size.
let mapCtx = null;
function drawCompassMinimap() {
  const cv = document.getElementById('minimap');
  if (!cv) return;
  if (!mapCtx) mapCtx = cv.getContext('2d');
  const c = mapCtx, S = 168, cx = S / 2, cy = S / 2;
  const mx = x => cx + x * 0.085, mz = z => cy + (z + 1500) * 0.038;
  c.clearRect(0, 0, S, S);
  c.fillStyle = '#16456e'; c.beginPath(); c.arc(cx, cy, 82, 0, 7); c.fill();
  RING_ROUTE.forEach((p, i) => {
    c.fillStyle = i < Flight.ringsLit ? '#37e08b' : i === nextRing ? '#ffc93c' : '#ff8c5a';
    c.beginPath(); c.arc(mx(p.x), mz(p.z), i === nextRing ? 8 : 5.5, 0, 7); c.fill();
    if (i === nextRing) { c.strokeStyle = '#fff2b0'; c.lineWidth = 2.5; c.beginPath(); c.arc(mx(p.x), mz(p.z), 13, 0, 7); c.stroke(); }
  });
  c.fillStyle = '#ffffff'; c.fillRect(mx(330) - 3, mz(-500) - 14, 6, 28); // runway
  c.save(); c.translate(mx(Flight.pos.x), mz(Flight.pos.z)); c.rotate(Flight.heading);
  c.fillStyle = '#ffd27a'; c.strokeStyle = '#7a3a00'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(0, -13); c.lineTo(9, 10); c.lineTo(0, 4); c.lineTo(-9, 10); c.closePath(); c.fill(); c.stroke();
  c.restore();
  c.fillStyle = '#fff'; c.font = '900 19px Arial'; c.textAlign = 'center';
  c.fillText('N', cx, 24); c.fillText('S', cx, S - 8);
  c.fillText('E', S - 14, cy + 6); c.fillText('W', 14, cy + 6);
}
let warnUntil = 0;
function showWarning(text) {
  const el = document.getElementById('warn');
  el.textContent = text; el.style.display = 'block';
  warnUntil = performance.now() + 2600;
}
function renderLitFlightInstruments(stalled) {
  const v = updateAltitudeSpeedHeading();
  document.getElementById('hud-altitude').textContent = v.altitudeFt.toLocaleString() + ' FT';
  document.getElementById('hud-speed').textContent = v.speedKt + ' KT';
  document.getElementById('hud-heading').textContent = String(v.headingDeg).padStart(3, '0') + '°';
  document.getElementById('hud-dark').textContent = v.darkText;
  document.getElementById('gAlt').textContent = v.altitudeFt;
  document.getElementById('gSpd').textContent = v.speedKt;
  document.getElementById('gHdg').textContent = String(v.headingDeg).padStart(3, '0');
  document.getElementById('nAlt').style.transform = 'rotate(' + (v.altitudeFt / 10 - 120) + 'deg)';
  document.getElementById('nSpd').style.transform = 'rotate(' + (v.speedKt - 120) + 'deg)';
  document.getElementById('nHdg').style.transform = 'rotate(' + v.headingDeg + 'deg)';
  document.getElementById('nAtt').style.transform = 'rotate(' + (Flight.roll * 57) + 'deg)';
  document.getElementById('fuelFill').style.width = Flight.fuel + '%';
  document.getElementById('dmgFill').style.width = Flight.hull + '%';
  document.getElementById('objective').textContent = 'RELIGHT ' + Flight.ringsLit + '/12 ISLES BEFORE DARK';
  document.getElementById('scoreText').textContent = 'Score ' + Flight.score.toLocaleString() + ' · Rings ' + Flight.ringsLit + '/12';
  drawCompassMinimap();
  const warn = document.getElementById('warn');
  if (performance.now() > warnUntil) {
    if (stalled) { warn.textContent = 'STALL — LOWER NOSE, ADD POWER'; warn.style.display = 'block'; }
    else if (Flight.fuel < 42) { warn.textContent = 'LOW FUEL — LAND TO REFUEL'; warn.style.display = 'block'; }
    else if (Flight.darkIn < 90) { warn.textContent = 'DARKNESS SOON — HURRY'; warn.style.display = 'block'; }
    else warn.style.display = 'none';
  }
}
