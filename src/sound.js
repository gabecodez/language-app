let audioContext;
let enabled = true;
try {
  enabled = localStorage.getItem('lingotrail-sound') !== 'off';
} catch {
  // The toggle still works for this session if storage is unavailable.
}

// Each note contains a frequency in Hz, a start offset and duration in seconds, and a peak gain.
const cues = {
  tap: [[440, 0, 0.055, 0.04]],
  correct: [[523.25, 0, 0.17, 0.085], [659.25, 0.07, 0.19, 0.075], [783.99, 0.14, 0.23, 0.06]],
  retry: [[293.66, 0, 0.12, 0.064], [246.94, 0.08, 0.18, 0.055]],
  finish: [[523.25, 0, 0.27, 0.1], [659.25, 0.10, 0.24, 0.08], [783.99, 0.20, 0.3, 0.07],
    [1046.5, 0.31, 0.48, 0.066], [659.25, 0.31, 0.44, 0.035]],
};

export function soundEnabled() {
  return enabled;
}

export function setSoundEnabled(value) {
  enabled = value;
  try {
    localStorage.setItem('lingotrail-sound', value ? 'on' : 'off');
  } catch {
    // Keep the in-memory preference when storage is unavailable.
  }
  if (!value && audioContext?.state === 'running') audioContext.suspend().catch(() => {});
  if (value) cue('tap');
}

export function cue(name) {
  if (!enabled) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  try {
    audioContext ||= new Audio();
    if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
    for (const [frequency, offset, duration, level] of cues[name]) {
      const oscillator = audioContext.createOscillator();
      const envelope = audioContext.createGain();
      const start = audioContext.currentTime + offset;
      oscillator.type = name === 'tap' || name === 'retry' ? 'sine' : 'triangle';
      oscillator.frequency.value = frequency;
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.exponentialRampToValueAtTime(level, start + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(envelope).connect(audioContext.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.02);
    }
  } catch {
    // Interaction remains available if audio is blocked by the browser.
  }
}
