/**
 * Web Audio helper to synthesize custom premium tactile button sounds.
 * Avoids any external asset loading and operates instantaneously.
 */

let isSoundEnabled = true;

export function setSoundEnabled(enabled: boolean) {
  isSoundEnabled = enabled;
}

export function getSoundEnabled(): boolean {
  return isSoundEnabled;
}

/**
 * Triggers a subtle tactile click sound with high-frequency rapid exponential decay.
 * Sounds premium, subtle, and satisfying.
 */
export function playClickSound() {
  if (!isSoundEnabled) return;

  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;

    const ctx = new AudioContext();
    
    // Create the oscillator for the high-end "tick"
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.type = 'sine';
    
    // Luxury click starts high, decays rapidly to mimic physical metal switch
    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.03);
    
    // Subtle low-intensity volume to keep it unobtrusive and elegant
    gainNode.gain.setValueAtTime(0.015, now);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.04);
  } catch (error) {
    // Fail silently if browser blocks autoplay
    console.debug("Audio click blocked by browser autoplay policy.");
  }
}

/**
 * Triggers a slightly lower-frequency "thud/click" for functional operators like '='.
 */
export function playOperatorSound() {
  if (!isSoundEnabled) return;

  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;

    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.type = 'sine';
    
    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(900, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.05);
    
    gainNode.gain.setValueAtTime(0.02, now);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.06);
  } catch (error) {
    console.debug("Audio click blocked by browser autoplay policy.");
  }
}
