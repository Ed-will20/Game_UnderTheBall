// ------------ Audio System ------------
(function(){
  let audioCtx = null;
  
  function ensureAudioCtx(){
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }
  
  function playSound(frequency=200, duration=100, type='sine', volume=0.3){
    ensureAudioCtx();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration/1000);
    osc.stop(audioCtx.currentTime + duration/1000);
  }
  
  // Export audio functions
  window.Audio = {
    playBounceSound: () => playSound(300, 80, 'sine', 0.2),
    playScoreSound: () => playSound(600, 150, 'square', 0.3),
    playComboSound: () => playSound(800, 200, 'sawtooth', 0.4),
    playPowerUpSound: () => playSound(1000, 300, 'triangle', 0.5),
    playGameOverSound: () => playSound(100, 500, 'sine', 0.6)
  };
})();