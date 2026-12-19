// Synthesized engine, chime and touchdown sounds. No audio files.
let audioCtx = null, engineOsc = null, muted = false;
function ensureAudio() {
  if (audioCtx) return;
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    engineOsc = audioCtx.createOscillator();
    const gain = audioCtx.createGain(); gain.gain.value = 0.035;
    engineOsc.type = 'sawtooth'; engineOsc.frequency.value = 82;
    engineOsc.connect(gain).connect(audioCtx.destination); engineOsc.start();
  } catch (e) { audioCtx = null; }
}
function updateEngineSound() {
  if (!audioCtx || !engineOsc) return;
  engineOsc.frequency.value = muted ? 0 : 58 + Flight.throttle * 96 + (Flight.boost ? 34 : 0);
}
function tone(freq, dur, type) {
  if (!audioCtx || muted) return;
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = type || 'sine'; o.frequency.value = freq;
  g.gain.setValueAtTime(0.14, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
  o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
}
function playChime() { ensureAudio(); tone(880, 0.35); setTimeout(() => tone(1318, 0.45), 110); }
function playDrop() { ensureAudio(); tone(420, 0.3, 'triangle'); }
function playTouchdown() { ensureAudio(); tone(120, 0.4, 'triangle'); }
function toggleMute() { muted = !muted; showWarning(muted ? 'SOUND OFF' : 'SOUND ON'); }
addEventListener('pointerdown', ensureAudio);
addEventListener('keydown', ensureAudio);
