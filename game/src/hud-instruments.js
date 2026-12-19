// Lit HUD and round instruments, readable at thumbnail size.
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
  const warn = document.getElementById('warn');
  if (performance.now() > warnUntil) {
    if (stalled) { warn.textContent = 'STALL — LOWER NOSE, ADD POWER'; warn.style.display = 'block'; }
    else if (Flight.fuel < 42) { warn.textContent = 'LOW FUEL — LAND TO REFUEL'; warn.style.display = 'block'; }
    else if (Flight.darkIn < 90) { warn.textContent = 'DARKNESS SOON — HURRY'; warn.style.display = 'block'; }
    else warn.style.display = 'none';
  }
}
