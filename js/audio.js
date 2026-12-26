/**
 * Dual Audio Architecture for أبطال براء:
 * 1) Synthesized Web Audio API kid-friendly SFX + gentle pentatonic background melody
 * 2) Pre-generated diacritized Arabic MP3 voiceovers (audio_manifest.json)
 *    with seamless window.speechSynthesis fallback and dynamic custom-name substitution.
 */
(function (global) {
  'use strict';

  const DEFAULT_NAMES = {
    child: 'براء',
    khoukha: 'خوخة',
    omar: 'عمر',
    anas: 'أنس',
  };

  let ctx = null;
  let manifest = {};
  let manifestLoaded = false;
  let activeAudio = null;
  let speakToken = 0;
  let lastPromptSeq = [];
  let isSpeaking = false;

  // Soft melody state
  let bgEnabled = true;
  let melodyTimer = null;
  let melodyStep = 0;
  let melodyMasterGain = null;

  // Current user settings reference
  let getSettingsFn = () => ({
    childName: DEFAULT_NAMES.child,
    companionNames: { khoukha: DEFAULT_NAMES.khoukha, omar: DEFAULT_NAMES.omar, anas: DEFAULT_NAMES.anas },
    bgMusic: true,
  });

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        ctx = new AudioCtx();
        melodyMasterGain = ctx.createGain();
        melodyMasterGain.gain.value = 0.045;
        melodyMasterGain.connect(ctx.destination);
      } catch (_) {
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function unlock() {
    const audioCtx = ensureContext();
    if (audioCtx && bgEnabled && !melodyTimer) {
      startMelodyLoop();
    }
  }

  async function init(getSettings) {
    if (typeof getSettings === 'function') {
      getSettingsFn = getSettings;
      bgEnabled = !!getSettings().bgMusic;
    }
    try {
      const res = await fetch('./audio_manifest.json', { cache: 'default' });
      if (res.ok) {
        manifest = await res.json();
        manifestLoaded = true;
      }
    } catch (_) {
      manifestLoaded = false;
    }
  }

  function setBgMusic(enabled) {
    bgEnabled = !!enabled;
    if (bgEnabled) {
      ensureContext();
      startMelodyLoop();
    } else {
      stopMelodyLoop();
    }
  }

  function updateMelodyDucking() {
    if (!melodyMasterGain || !ctx) return;
    const target = isSpeaking ? 0.015 : 0.042;
    try {
      melodyMasterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.12);
    } catch (_) {
      melodyMasterGain.gain.value = target;
    }
  }

  function startMelodyLoop() {
    if (melodyTimer || !bgEnabled) return;
    // Joyful gentle C-major pentatonic music box pattern
    const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 587.33, 523.25, 0, 659.25, 0];
    const bass = [261.63, 0, 0, 0, 293.66, 0, 0, 0, 220.0, 0, 0, 0, 196.0, 0, 261.63, 0];

    melodyTimer = global.setInterval(() => {
      if (!bgEnabled || !ctx || ctx.state !== 'running' || document.hidden) return;
      const now = ctx.currentTime;
      const n = notes[melodyStep % notes.length];
      const b = bass[melodyStep % bass.length];

      if (n > 0) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.55, now + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
        osc.connect(g);
        g.connect(melodyMasterGain);
        osc.start(now);
        osc.stop(now + 0.5);
      }

      if (b > 0) {
        const oscB = ctx.createOscillator();
        const gB = ctx.createGain();
        oscB.type = 'triangle';
        oscB.frequency.setValueAtTime(b, now);
        gB.gain.setValueAtTime(0.0001, now);
        gB.gain.linearRampToValueAtTime(0.32, now + 0.04);
        gB.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
        oscB.connect(gB);
        gB.connect(melodyMasterGain);
        oscB.start(now);
        oscB.stop(now + 0.88);
      }

      melodyStep++;
    }, 520);
  }

  function stopMelodyLoop() {
    if (melodyTimer) {
      global.clearInterval(melodyTimer);
      melodyTimer = null;
    }
  }

  // ===== Synthesized Web Audio API SFX =====

  function playButtonTap() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.075);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  function playBubblePop() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.085);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.12);

    // Soft airy pop burst
    const bufferSize = Math.floor(audioCtx.sampleRate * 0.05);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400;
    const ng = audioCtx.createGain();
    ng.gain.setValueAtTime(0.16, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    noise.connect(filter);
    filter.connect(ng);
    ng.connect(audioCtx.destination);
    noise.start(now);
  }

  function playStarLaser() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    [0, 0.05].forEach((offset, i) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(1180 + i * 240, now + offset);
      osc.frequency.exponentialRampToValueAtTime(420 + i * 160, now + offset + 0.16);
      g.gain.setValueAtTime(0.001, now + offset);
      g.gain.linearRampToValueAtTime(0.18, now + offset + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.18);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.2);
    });
  }

  function playRainbowWhoosh() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chord.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.032;
      osc.frequency.setValueAtTime(freq * 0.9, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.15, t + 0.22);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.13, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  function playBoing() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(390, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.27);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.34);
  }

  function playVictoryChime() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      const t = now + idx * 0.075;
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.2, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  function playGiftCatch() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    [880, 1174.66, 1567.98].forEach((f, idx) => {
      const t = now + idx * 0.055;
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.27);
    });
  }

  function playLevelUpFanfare() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const seq = [
      { f: 523.25, t: 0, d: 0.14 },
      { f: 659.25, t: 0.1, d: 0.14 },
      { f: 783.99, t: 0.2, d: 0.14 },
      { f: 1046.5, t: 0.32, d: 0.48 },
      { f: 783.99, t: 0.32, d: 0.48 },
      { f: 659.25, t: 0.32, d: 0.48 },
    ];
    seq.forEach((n) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      g.gain.setValueAtTime(0.001, now + n.t);
      g.gain.linearRampToValueAtTime(0.17, now + n.t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.03);
    });
  }

  // ===== Arabic Voiceover Engine =====

  function stopSpeech() {
    speakToken++;
    if (activeAudio) {
      try {
        activeAudio.pause();
        activeAudio.currentTime = 0;
      } catch (_) {}
      activeAudio = null;
    }
    if (global.speechSynthesis) {
      try {
        global.speechSynthesis.cancel();
      } catch (_) {}
    }
    isSpeaking = false;
    updateMelodyDucking();
  }

  function applyCustomNames(text) {
    if (!text) return { text: '', customized: false };
    const s = getSettingsFn();
    let out = text;
    let customized = false;

    const child = (s.childName || DEFAULT_NAMES.child).trim();
    const khoukha = (s.companionNames && s.companionNames.khoukha ? s.companionNames.khoukha : DEFAULT_NAMES.khoukha).trim();
    const omar = (s.companionNames && s.companionNames.omar ? s.companionNames.omar : DEFAULT_NAMES.omar).trim();
    const anas = (s.companionNames && s.companionNames.anas ? s.companionNames.anas : DEFAULT_NAMES.anas).trim();

    if (child && child !== DEFAULT_NAMES.child) {
      const next = out.replace(/بَرَاء|براء/g, child);
      if (next !== out) customized = true;
      out = next;
    }
    if (khoukha && khoukha !== DEFAULT_NAMES.khoukha) {
      const next = out.replace(/خَوْخَةُ|خَوْخَة|خوخة/g, khoukha);
      if (next !== out) customized = true;
      out = next;
    }
    if (omar && omar !== DEFAULT_NAMES.omar) {
      const next = out.replace(/عُمَرُ|عُمَر|عمر/g, omar);
      if (next !== out) customized = true;
      out = next;
    }
    if (anas && anas !== DEFAULT_NAMES.anas) {
      const next = out.replace(/أَنَسٌ|أَنَس|أنس/g, anas);
      if (next !== out) customized = true;
      out = next;
    }
    return { text: out, customized };
  }

  function speakViaTTS(text, token) {
    return new Promise((resolve) => {
      if (!text || !global.speechSynthesis || token !== speakToken) {
        resolve(false);
        return;
      }
      try {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'ar-EG';
        utter.rate = 0.94;
        utter.pitch = 1.1;
        const voices = global.speechSynthesis.getVoices() || [];
        const egVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ar-eg'));
        const arVoice = egVoice || voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ar'));
        if (arVoice) utter.voice = arVoice;

        let settled = false;
        const finish = (ok) => {
          if (settled) return;
          settled = true;
          resolve(ok);
        };
        utter.onend = () => finish(true);
        utter.onerror = () => finish(false);
        global.speechSynthesis.speak(utter);
        global.setTimeout(() => finish(true), 6000);
      } catch (_) {
        resolve(false);
      }
    });
  }

  function playAudioFile(url, token) {
    return new Promise((resolve) => {
      if (!url || token !== speakToken) {
        resolve(false);
        return;
      }
      const audio = new Audio(url);
      audio.preload = 'auto';
      audio.volume = 1.0;
      activeAudio = audio;

      let settled = false;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        if (activeAudio === audio) activeAudio = null;
        resolve(ok);
      };

      audio.onended = () => done(true);
      audio.onerror = () => done(false);

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => {}).catch(() => done(false));
      }
    });
  }

  async function speakSequence(clipIds, options) {
    const opts = options || {};
    const ids = (Array.isArray(clipIds) ? clipIds : [clipIds]).filter(Boolean);
    if (!ids.length) return false;

    if (opts.rememberAsPrompt) {
      lastPromptSeq = ids.slice();
    }

    stopSpeech();
    const token = speakToken;
    isSpeaking = true;
    updateMelodyDucking();

    let playedAny = false;
    for (let i = 0; i < ids.length; i++) {
      if (token !== speakToken) break;
      const clipId = ids[i];
      const entry = manifest[clipId];
      if (!entry) continue;

      const { text, customized } = applyCustomNames(entry.text);
      if (customized) {
        const ok = await speakViaTTS(text, token);
        if (ok) playedAny = true;
      } else {
        const fileOk = await playAudioFile('./' + entry.file, token);
        if (fileOk) {
          playedAny = true;
        } else if (token === speakToken) {
          const ttsOk = await speakViaTTS(text, token);
          if (ttsOk) playedAny = true;
        }
      }
    }

    if (token === speakToken) {
      isSpeaking = false;
      updateMelodyDucking();
    }
    return playedAny;
  }

  function speakClip(clipId, options) {
    return speakSequence([clipId], options);
  }

  function setLastPrompt(clipIds) {
    lastPromptSeq = (Array.isArray(clipIds) ? clipIds : [clipIds]).filter(Boolean);
  }

  function replayLastPrompt() {
    if (!lastPromptSeq.length) return Promise.resolve(false);
    return speakSequence(lastPromptSeq);
  }

  async function testAudio() {
    unlock();
    playVictoryChime();
    await speakClip('test_audio');
  }

  function getManifestCount() {
    return Object.keys(manifest).length;
  }

  global.BaraaAudio = {
    init,
    unlock,
    setBgMusic,
    playButtonTap,
    playBubblePop,
    playStarLaser,
    playRainbowWhoosh,
    playBoing,
    playVictoryChime,
    playGiftCatch,
    playLevelUpFanfare,
    speakClip,
    speakSequence,
    stopSpeech,
    setLastPrompt,
    replayLastPrompt,
    testAudio,
    getManifestCount,
    isManifestLoaded: () => manifestLoaded,
  };
})(window);
