/**
 * resonadora — Interactive Studio Frontend Architecture
 * Zero-dependency ES module built for Cloudflare Pages.
 *
 * QUICK CUSTOMIZATION:
 * 1. Update `STUDIO_CONFIG.email` with your real studio inbox.
 * 2. Add real MP4 / Cloudflare Stream / Vimeo URLs in `PROJECTS[id].videoUrl`.
 * 3. Optional: set `STUDIO_CONFIG.formEndpoint` (e.g., Formspree or Cloudflare Worker).
 */

const STUDIO_CONFIG = {
  email: 'hello@resonadora.studio',
  formEndpoint: '', // Optional: paste a Formspree or Cloudflare Pages Function URL here
};

const PROJECTS = {
  showreel: {
    eyebrow: '2026 FINISHING SHOWREEL',
    title: 'Resonadora — 90 Seconds of Invisible Proof',
    image: './assets/reel-hero.jpg',
    videoUrl: '', // Drop an MP4 URL here when ready (e.g. Cloudflare R2 / Stream)
    durationSec: 90,
    chord: [110, 164.81, 220, 277.18],
    felt: 'Momentum, intimacy, and that unnameable cinematic weight that makes ninety seconds feel like twenty. Every cut lands on a heartbeat.',
    solved: 'Forty-two shots from seven different cameras unified in ACEScct, stitched with custom acoustic room tone, sub-harmonic swells, and broadcast-safe stereo & 5.1 stems.',
    specs: ['4K ANAMORPHIC', 'ACEScct COLOR', '5.1 + STEREO MIX', '-24.0 LKFS', '24.00 FPS'],
  },
  solstice: {
    eyebrow: 'ATELIER KORA · COMMERCIAL',
    title: 'Before the Breath',
    image: './assets/work-solstice.jpg',
    videoUrl: '',
    durationSec: 72,
    chord: [98, 146.83, 220, 293.66],
    felt: 'Pure stillness inside monumental concrete—like standing five feet from the dancer when the twilight air cools down.',
    solved: 'Removed a stubborn diesel generator drone from location audio, rebuilt the courtyard reverberation from four bare footsteps on wet stone, and balanced cool mist against warm skin tones.',
    specs: ['DIR. M. REYES', 'SOUND DESIGN & MIX', 'COLOR GRADE', '2.39:1 SCOPE', 'DOLBY 5.1'],
  },
  velvet: {
    eyebrow: 'VELOCE EV · GLOBAL LAUNCH',
    title: 'Surface Tension',
    image: './assets/work-velvet.jpg',
    videoUrl: '',
    durationSec: 45,
    chord: [82.41, 123.47, 196, 246.94],
    felt: 'Tactile, nocturnal power without a single cliché engine rev. Silence that somehow feels faster than noise.',
    solved: 'Painted out 14 crew and lighting-rig reflections trapped inside macro rain droplets, then layered contact-mic cello harmonics and rain Foley to turn stillness into voltage.',
    specs: ['GLOBAL LAUNCH', 'SONIC DESIGN', 'INVISIBLE CLEANUP', '4K HDR + REC.709', '-14 LUFS WEB'],
  },
  echo: {
    eyebrow: 'MERIDIAN DOCS · SHORT FILM',
    title: 'Rosin & Wood',
    image: './assets/work-echo.jpg',
    videoUrl: '',
    durationSec: 84,
    chord: [130.81, 196, 246.94, 329.63],
    felt: 'Close enough to smell pine rosin and hear the tiny hesitation before a performer commits to the first note.',
    solved: 'Extended a single edit beat by 11 frames to protect an involuntary inhale, salvaged clipped concert-hall mics with phase-aligned room stems, and delivered festival DCP masters.',
    specs: ['EDITORIAL & PACING', '5.1 THEATRICAL MIX', 'DCP 2K/4K', '24.00 FPS'],
  },
  drift: {
    eyebrow: 'SOLEN FIELD · CAMPAIGN FILM',
    title: 'Northbound',
    image: './assets/work-drift.jpg',
    videoUrl: '',
    durationSec: 120,
    chord: [110, 146.83, 196, 261.63],
    felt: 'A quiet, windswept exhale across one continuous coastal dusk—unhurried, honest, and impossible to scroll past.',
    solved: 'Matched four cameras shot across six days of erratic sun and fog into one cohesive pale-mint and orchid twilight palette, plus 18 localized broadcast & social masters with zero QC flags.',
    specs: ['COLOR PIPELINE', 'CONFORM & QC', '18 DELIVERY SPECS', 'ACEScct 4K'],
  },
};

/* ==========================================================================
   1. Tactile Web Audio Engine (UI Micro-Clicks + Finishing Lab Stems + Modal)
   ========================================================================== */
class StudioAudioEngine {
  constructor() {
    this.ctx = null;
    this.uiSoundEnabled = false;
    this.labActive = false;
    this.labNodes = null;
    this.modalNodes = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  playTick(freq = 540, duration = 0.045, volume = 0.04) {
    if (!this.uiSoundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  startLabEngine(stems) {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (this.labNodes) {
      this.updateLabStems(stems);
      return true;
    }

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.setTargetAtTime(0.45, now, 0.25);

    const masterFilter = ctx.createBiquadFilter();
    masterFilter.type = 'lowpass';
    masterFilter.frequency.setValueAtTime(2200, now);
    masterFilter.Q.setValueAtTime(0.7, now);

    masterFilter.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Stem 1: Warm Color Pad (harmonic fifth chord)
    const colorGain = ctx.createGain();
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(146.83, now); // D3
    osc2.frequency.setValueAtTime(220.0, now); // A3
    osc1.connect(colorGain);
    osc2.connect(colorGain);
    colorGain.connect(masterFilter);

    // Stem 2: Sub-Harmonic Weight (48Hz felt-not-heard cinema sub)
    const subGain = ctx.createGain();
    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(48.99, now); // G1/49Hz warm cinema sub
    subOsc.connect(subGain);
    subGain.connect(masterFilter);

    // Stem 3: Room Tone & Acoustic Air (soft pink-ish filtered noise)
    const airGain = ctx.createGain();
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2) * 0.35;
    }
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;
    noiseSrc.loop = true;
    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'bandpass';
    airFilter.frequency.setValueAtTime(820, now);
    airFilter.Q.setValueAtTime(0.65, now);
    noiseSrc.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(masterFilter);

    // Stem 4: Frame-Lock Rhythm (gentle LFO-modulated warm pulse)
    const rhythmGain = ctx.createGain();
    const rhythmOsc = ctx.createOscillator();
    rhythmOsc.type = 'sine';
    rhythmOsc.frequency.setValueAtTime(293.66, now); // D4
    const lfo = ctx.createOscillator();
    const lfoDepth = ctx.createGain();
    lfo.frequency.setValueAtTime(0.75, now);
    lfoDepth.gain.setValueAtTime(0.045, now);
    const rhythmAmp = ctx.createGain();
    rhythmAmp.gain.setValueAtTime(0.055, now);
    lfo.connect(lfoDepth);
    lfoDepth.connect(rhythmAmp.gain);
    rhythmOsc.connect(rhythmAmp);
    rhythmAmp.connect(rhythmGain);
    rhythmGain.connect(masterFilter);

    // Start oscillators
    osc1.start(now);
    osc2.start(now);
    subOsc.start(now);
    noiseSrc.start(now);
    rhythmOsc.start(now);
    lfo.start(now);

    this.labNodes = {
      masterGain,
      masterFilter,
      colorGain,
      subGain,
      airGain,
      rhythmGain,
      sources: [osc1, osc2, subOsc, noiseSrc, rhythmOsc, lfo],
    };
    this.labActive = true;
    this.updateLabStems(stems);
    return true;
  }

  updateLabStems(stems) {
    if (!this.labNodes || !this.ctx) return;
    const now = this.ctx.currentTime;
    const smooth = 0.16;

    this.labNodes.colorGain.gain.setTargetAtTime(stems.color ? 0.085 : 0.0001, now, smooth);
    this.labNodes.subGain.gain.setTargetAtTime(stems.sub ? 0.22 : 0.0001, now, smooth);
    this.labNodes.airGain.gain.setTargetAtTime(stems.air ? 0.14 : 0.0001, now, smooth);
    this.labNodes.rhythmGain.gain.setTargetAtTime(stems.rhythm ? 0.55 : 0.0001, now, smooth);

    // Stem 5: Master glue opens up high-end clarity and cohesion
    const cutoff = stems.master ? 4800 : 780;
    this.labNodes.masterFilter.frequency.setTargetAtTime(cutoff, now, 0.2);

    // If everything is bypassed (raw cut), keep a faint dry tone so the user hears the thinness
    const anyOn = Object.values(stems).some(Boolean);
    this.labNodes.masterGain.gain.setTargetAtTime(anyOn ? 0.45 : 0.08, now, 0.18);
  }

  stopLabEngine() {
    if (!this.labNodes || !this.ctx) return;
    const now = this.ctx.currentTime;
    const nodes = this.labNodes;
    nodes.masterGain.gain.setTargetAtTime(0.0001, now, 0.12);
    setTimeout(() => {
      nodes.sources.forEach((src) => {
        try { src.stop(); } catch { /* noop */ }
      });
    }, 350);
    this.labNodes = null;
    this.labActive = false;
  }

  startModalPreview(chord = [110, 164.81, 220, 277.18]) {
    this.stopModalPreview();
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.setTargetAtTime(0.16, now, 0.4);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.connect(gain);
    gain.connect(ctx.destination);

    const oscs = chord.map((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(idx === 0 ? 0.45 : 0.18 / (idx + 1), now);
      osc.connect(voiceGain);
      voiceGain.connect(filter);
      osc.start(now);
      return osc;
    });

    this.modalNodes = { gain, oscs };
  }

  stopModalPreview() {
    if (!this.modalNodes || !this.ctx) return;
    const now = this.ctx.currentTime;
    const nodes = this.modalNodes;
    nodes.gain.gain.setTargetAtTime(0.0001, now, 0.1);
    setTimeout(() => {
      nodes.oscs.forEach((osc) => {
        try { osc.stop(); } catch { /* noop */ }
      });
    }, 260);
    this.modalNodes = null;
  }
}

const audio = new StudioAudioEngine();

/* ==========================================================================
   2. Live 24.00 FPS SMPTE Timecode & Studio Clocks
   ========================================================================== */
function initTimecodeAndClocks() {
  const tcEl = document.getElementById('hero-timecode');
  let frames = 0;

  if (tcEl) {
    setInterval(() => {
      frames = (frames + 1) % (24 * 3600);
      const ff = String(frames % 24).padStart(2, '0');
      const totalSec = Math.floor(frames / 24);
      const ss = String(totalSec % 60).padStart(2, '0');
      const mm = String(Math.floor(totalSec / 60) % 60).padStart(2, '0');
      tcEl.textContent = `01:${mm}:${ss}:${ff}`;
    }, 1000 / 24);
  }

  const clockLA = document.getElementById('clock-la');
  const clockLDN = document.getElementById('clock-ldn');
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const fmt = (tz) =>
    new Intl.DateTimeFormat('en-GB', {
      timeZone: tz,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());

  const tickClocks = () => {
    if (clockLA) clockLA.textContent = `${fmt('America/Los_Angeles')} PT`;
    if (clockLDN) clockLDN.textContent = `${fmt('Europe/London')} GMT`;
  };
  tickClocks();
  setInterval(tickClocks, 1000);
}

/* ==========================================================================
   3. Hero Concentric Resonance Canvas (Echoes Logo & Acoustic Topographies)
   ========================================================================== */
function initHeroCanvas() {
  const canvas = document.getElementById('resonance-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  let pointer = { x: 0.72, y: 0.34, tx: 0.72, ty: 0.34 };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.tx = e.clientX / window.innerWidth;
      pointer.ty = Math.min(e.clientY / window.innerHeight, 1);
    },
    { passive: true }
  );

  let t = 0;
  const draw = () => {
    t += reducedMotion ? 0 : 0.0065;
    pointer.x += (pointer.tx - pointer.x) * 0.04;
    pointer.y += (pointer.ty - pointer.y) * 0.04;

    ctx.clearRect(0, 0, width, height);

    const cx = width * (0.68 + (pointer.x - 0.5) * 0.14);
    const cy = height * (0.32 + (pointer.y - 0.5) * 0.1);
    const ringCount = 7;

    for (let r = 0; r < ringCount; r++) {
      const baseRadius = 70 + r * 58;
      ctx.beginPath();
      const steps = 110;
      for (let i = 0; i <= steps; i++) {
        const angle = (i / steps) * Math.PI * 2;
        const wobble =
          Math.sin(angle * 3 + t * 1.4 + r * 0.7) * (6 + r * 1.6) +
          Math.cos(angle * 5 - t * 0.9 + r) * (3 + r * 0.8);
        const rad = baseRadius + wobble;
        const x = cx + Math.cos(angle) * rad;
        const y = cy + Math.sin(angle) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.lineWidth = r % 2 === 0 ? 1.1 : 0.7;
      ctx.strokeStyle =
        r % 2 === 0
          ? `rgba(138, 235, 124, ${0.18 - r * 0.018})`
          : `rgba(201, 136, 211, ${0.17 - r * 0.016})`;
      ctx.stroke();
    }

    if (!reducedMotion) {
      requestAnimationFrame(draw);
    }
  };
  draw();
}

/* ==========================================================================
   4. Interactive Micro-Detail Lab (Visual + Web Audio + Concentric Visualizer)
   ========================================================================== */
function initFinishingLab() {
  const monitor = document.getElementById('lab-monitor');
  const canvas = document.getElementById('lab-visualizer');
  const switches = Array.from(document.querySelectorAll('.stem-switch'));
  const btnRaw = document.getElementById('btn-raw');
  const btnMaster = document.getElementById('btn-master');
  const audioToggle = document.getElementById('lab-audio-toggle');
  const audioLabel = document.getElementById('lab-audio-label');

  const stateBadge = document.getElementById('lab-state-badge');
  const audioBadge = document.getElementById('lab-audio-badge');
  const colorSpec = document.getElementById('lab-color-spec');
  const aspectSpec = document.getElementById('lab-aspect-spec');
  const meterColor = document.getElementById('meter-color');
  const meterLoudness = document.getElementById('meter-loudness');
  const meterCount = document.getElementById('meter-count');

  if (!monitor || !canvas) return;

  const stems = {
    color: true,
    sub: true,
    air: true,
    rhythm: true,
    master: true,
  };

  const syncUI = () => {
    const activeCount = Object.values(stems).filter(Boolean).length;
    const isAllOn = activeCount === 5;
    const isAllOff = activeCount === 0;

    switches.forEach((btn) => {
      const key = btn.dataset.stem;
      btn.setAttribute('aria-pressed', String(stems[key]));
    });

    monitor.classList.toggle('has-color', stems.color);
    monitor.classList.toggle('has-halation', stems.color && stems.air);
    monitor.classList.toggle('has-master', stems.master);

    btnRaw.classList.toggle('is-active', isAllOff);
    btnMaster.classList.toggle('is-active', isAllOn);

    if (isAllOff) {
      stateBadge.textContent = 'RAW CUT · BYPASS (0/5)';
      stateBadge.classList.remove('lab-badge--active');
    } else if (isAllOn) {
      stateBadge.textContent = 'RESONADORA MASTER · 5/5 LAYERS';
      stateBadge.classList.add('lab-badge--active');
    } else {
      stateBadge.textContent = `CUSTOM PASS · ${activeCount}/5 LAYERS`;
      stateBadge.classList.add('lab-badge--active');
    }

    colorSpec.textContent = stems.color ? 'ACEScct · 35MM HALATION' : 'RAW CAMERA LOG-C (FLAT)';
    aspectSpec.textContent = stems.master ? '2.39:1 SCOPE LOCK' : '16:9 UNCROPPED GATE';

    meterColor.textContent = stems.color ? 'Graded + Halation' : 'Flat Log-C Raw';
    meterLoudness.textContent = stems.master
      ? '-24.0 LKFS Locked'
      : stems.sub || stems.air
        ? '-18.4 LKFS Unmastered'
        : 'Dry Production Audio';
    meterCount.textContent = `${activeCount} / 5 Engaged`;

    if (audio.labActive) {
      audio.updateLabStems(stems);
    }
  };

  switches.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.stem;
      stems[key] = !stems[key];
      audio.playTick(stems[key] ? 640 : 380);
      syncUI();
    });
  });

  btnRaw?.addEventListener('click', () => {
    Object.keys(stems).forEach((k) => { stems[k] = false; });
    audio.playTick(320, 0.06);
    syncUI();
  });

  btnMaster?.addEventListener('click', () => {
    Object.keys(stems).forEach((k) => { stems[k] = true; });
    audio.playTick(760, 0.06);
    syncUI();
  });

  audioToggle?.addEventListener('click', () => {
    if (!audio.labActive) {
      audio.stopModalPreview();
      audio.startLabEngine(stems);
      audioToggle.setAttribute('aria-pressed', 'true');
      audioLabel.textContent = 'Mute Stems';
      audioBadge.textContent = 'AUDIO ENGINE: LIVE SYNTH';
      audioBadge.classList.add('lab-badge--active');
    } else {
      audio.stopLabEngine();
      audioToggle.setAttribute('aria-pressed', 'false');
      audioLabel.textContent = 'Hear Stems';
      audioBadge.textContent = 'AUDIO ENGINE: STANDBY';
      audioBadge.classList.remove('lab-badge--active');
    }
  });

  // Concentric Acoustic Ring Visualizer inside the Lab Monitor
  const ctx = canvas.getContext('2d');
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  let phase = 0;
  const renderVis = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);

    const energy =
      (stems.sub ? 0.35 : 0) +
      (stems.air ? 0.2 : 0) +
      (stems.rhythm ? 0.3 : 0) +
      (stems.master ? 0.15 : 0);

    if (energy > 0) {
      phase += stems.rhythm ? 0.035 : 0.012;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const rings = 4;

      for (let i = 0; i < rings; i++) {
        const pulse = stems.rhythm ? Math.sin(phase * 1.8 - i * 0.65) * 6 : Math.sin(phase + i) * 2;
        const radius = Math.min(w, h) * (0.14 + i * 0.075) + pulse * energy;
        ctx.beginPath();
        const segs = 72;
        for (let s = 0; s <= segs; s++) {
          const a = (s / segs) * Math.PI * 2;
          const airJitter = stems.air ? Math.sin(a * 6 + phase * 1.4 + i) * 3.5 : 0;
          const subSwell = stems.sub ? Math.cos(a * 2 - phase) * 4.5 : 0;
          const rad = radius + airJitter + subSwell;
          const x = cx + Math.cos(a) * rad;
          const y = cy + Math.sin(a) * rad;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.lineWidth = stems.sub ? 1.5 : 0.9;
        ctx.strokeStyle =
          i % 2 === 0
            ? `rgba(138, 235, 124, ${0.14 + energy * 0.32 - i * 0.04})`
            : `rgba(222, 186, 229, ${0.14 + energy * 0.28 - i * 0.04})`;
        ctx.stroke();
      }
    }

    requestAnimationFrame(renderVis);
  };
  renderVis();
  syncUI();
}

/* ==========================================================================
   5. Selected Work Filter + Case Study Theater Modal
   ========================================================================== */
function initWorkAndModal() {
  const filterButtons = Array.from(document.querySelectorAll('.filter-pill'));
  const cards = Array.from(document.querySelectorAll('.work-card'));

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      audio.playTick(520);

      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      cards.forEach((card) => {
        const cats = (card.dataset.categories || '').split(' ');
        const match = filter === 'all' || cats.includes(filter);
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  // Modal Elements
  const modal = document.getElementById('project-modal');
  const modalClose = document.getElementById('modal-close');
  const modalEyebrow = document.getElementById('modal-eyebrow');
  const modalTitle = document.getElementById('modal-title');
  const modalImg = document.getElementById('modal-img');
  const modalFelt = document.getElementById('modal-felt');
  const modalSolved = document.getElementById('modal-solved');
  const modalSpecs = document.getElementById('modal-specs');
  const modalPlayBtn = document.getElementById('modal-play-btn');
  const modalScrubber = document.getElementById('modal-scrubber');
  const modalFill = document.getElementById('modal-scrubber-fill');
  const modalTc = document.getElementById('modal-timecode');
  const modalStage = document.getElementById('modal-stage');

  let currentProject = null;
  let isPlaying = false;
  let elapsed = 0;
  let playTimer = null;
  let activeVideoEl = null;

  const formatTC = (sec) => {
    const totalFrames = Math.floor(sec * 24);
    const ff = String(totalFrames % 24).padStart(2, '0');
    const s = Math.floor(sec);
    const ss = String(s % 60).padStart(2, '0');
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    return `00:${mm}:${ss}:${ff}`;
  };

  const stopPlayback = () => {
    isPlaying = false;
    clearInterval(playTimer);
    playTimer = null;
    audio.stopModalPreview();
    if (activeVideoEl) {
      activeVideoEl.pause();
    }
    if (modalPlayBtn) {
      modalPlayBtn.innerHTML = '&#9654; Play Sonic Preview';
    }
  };

  const updateProgressUI = () => {
    if (!currentProject) return;
    const pct = Math.min((elapsed / currentProject.durationSec) * 100, 100);
    modalFill.style.width = `${pct}%`;
    modalScrubber.setAttribute('aria-valuenow', String(Math.round(pct)));
    modalTc.textContent = `${formatTC(elapsed)} / ${formatTC(currentProject.durationSec)}`;
  };

  const openModal = (id) => {
    const proj = PROJECTS[id];
    if (!proj || !modal) return;
    currentProject = proj;
    elapsed = 0;
    stopPlayback();

    // Stop lab audio so previews never clash
    if (audio.labActive) {
      document.getElementById('lab-audio-toggle')?.click();
    }

    // Remove previous custom video if any
    if (activeVideoEl) {
      activeVideoEl.remove();
      activeVideoEl = null;
      modalImg.style.display = 'block';
    }

    modalEyebrow.innerHTML = `<span class="eyebrow-dot" aria-hidden="true"></span>${proj.eyebrow}`;
    modalTitle.textContent = proj.title;
    modalImg.src = proj.image;
    modalImg.alt = proj.title;
    modalFelt.textContent = proj.felt;
    modalSolved.textContent = proj.solved;
    modalSpecs.innerHTML = proj.specs.map((s) => `<span>${s}</span>`).join('');

    if (proj.videoUrl) {
      const vid = document.createElement('video');
      vid.src = proj.videoUrl;
      vid.poster = proj.image;
      vid.playsInline = true;
      vid.style.width = '100%';
      vid.style.height = '100%';
      vid.style.objectFit = 'cover';
      modalImg.style.display = 'none';
      modalStage.prepend(vid);
      activeVideoEl = vid;
    }

    updateProgressUI();
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    audio.playTick(620);
  };

  const closeModal = () => {
    if (!modal) return;
    stopPlayback();
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    audio.playTick(360);
  };

  document.querySelectorAll('[data-open-project]').forEach((trigger) => {
    trigger.addEventListener('click', () => openModal(trigger.dataset.openProject));
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openModal(trigger.dataset.openProject);
      }
    });
  });

  modalPlayBtn?.addEventListener('click', () => {
    if (!currentProject) return;
    if (!isPlaying) {
      isPlaying = true;
      modalPlayBtn.innerHTML = '&#10074;&#10074; Pause';
      if (activeVideoEl) {
        activeVideoEl.play();
      } else {
        audio.startModalPreview(currentProject.chord);
      }
      playTimer = setInterval(() => {
        elapsed = activeVideoEl ? activeVideoEl.currentTime : elapsed + 0.1;
        if (elapsed >= currentProject.durationSec) {
          elapsed = 0;
          stopPlayback();
        }
        updateProgressUI();
      }, 100);
    } else {
      stopPlayback();
    }
  });

  modalScrubber?.addEventListener('click', (e) => {
    if (!currentProject) return;
    const rect = modalScrubber.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    elapsed = ratio * currentProject.durationSec;
    if (activeVideoEl) activeVideoEl.currentTime = elapsed;
    updateProgressUI();
    audio.playTick(500);
  });

  modalClose?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal?.classList.contains('is-open')) {
      closeModal();
    }
  });
}

/* ==========================================================================
   6. Four Rooms Accordion, Header, UI Sound Toggle & Contact Form
   ========================================================================== */
function initInterface() {
  // Sticky header
  const header = document.getElementById('site-header');
  const onScroll = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 28);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Header UI Sound Toggle
  const soundBtn = document.getElementById('ui-sound-toggle');
  const soundLabel = soundBtn?.querySelector('.sound-toggle-label');
  soundBtn?.addEventListener('click', () => {
    audio.uiSoundEnabled = !audio.uiSoundEnabled;
    soundBtn.setAttribute('aria-pressed', String(audio.uiSoundEnabled));
    if (soundLabel) {
      soundLabel.textContent = audio.uiSoundEnabled ? 'UI Audio: On' : 'UI Audio: Off';
    }
    if (audio.uiSoundEnabled) {
      audio.playTick(720, 0.06, 0.055);
    }
  });

  // Mobile Menu
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const toggleMenu = (open) => {
    const next = typeof open === 'boolean' ? open : !mobileNav.classList.contains('is-open');
    mobileNav.classList.toggle('is-open', next);
    mobileNav.setAttribute('aria-hidden', String(!next));
    menuToggle.setAttribute('aria-expanded', String(next));
    document.body.style.overflow = next ? 'hidden' : '';
  };
  menuToggle?.addEventListener('click', () => toggleMenu());
  mobileNav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => toggleMenu(false));
  });

  // Four Rooms Accordion
  const items = Array.from(document.querySelectorAll('.craft-item'));
  items.forEach((item) => {
    const trigger = item.querySelector('.craft-trigger');
    trigger?.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      items.forEach((other) => {
        other.classList.remove('is-open');
        other.querySelector('.craft-trigger')?.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
      audio.playTick(willOpen ? 580 : 410);
    });
  });

  // Copy Direct Email
  const copyBtn = document.getElementById('copy-email-btn');
  const emailLink = document.getElementById('studio-email');
  if (emailLink) {
    emailLink.textContent = STUDIO_CONFIG.email;
    emailLink.href = `mailto:${STUDIO_CONFIG.email}`;
  }
  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_CONFIG.email);
      copyBtn.textContent = 'Copied!';
      audio.playTick(760);
      setTimeout(() => {
        copyBtn.textContent = 'Copy Email';
      }, 2200);
    } catch {
      window.location.href = `mailto:${STUDIO_CONFIG.email}`;
    }
  });

  // Project Stage Pills
  const stageInput = document.getElementById('f-stage');
  const stagePills = Array.from(document.querySelectorAll('.stage-pill'));
  stagePills.forEach((pill) => {
    pill.addEventListener('click', () => {
      stagePills.forEach((p) => p.classList.remove('is-selected'));
      pill.classList.add('is-selected');
      if (stageInput) stageInput.value = pill.dataset.stage || '';
      audio.playTick(560);
    });
  });

  // Contact Form Submission
  const form = document.getElementById('contact-form');
  const statusEl = document.getElementById('form-status');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const stage = String(formData.get('stage') || '').trim();
    const brief = String(formData.get('brief') || '').trim();

    if (!name || !email || !brief) {
      statusEl.textContent = 'Give us a name, an email, and two sentences on what you are making—then we are off to the races.';
      statusEl.classList.add('is-visible');
      audio.playTick(280);
      return;
    }

    if (STUDIO_CONFIG.formEndpoint) {
      try {
        const res = await fetch(STUDIO_CONFIG.formEndpoint, {
          method: 'POST',
          headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, stage, brief }),
        });
        if (!res.ok) throw new Error('Request failed');
        statusEl.textContent = `Got it, ${name}. A real producer just got pinged—expect a human reply shortly.`;
        statusEl.classList.add('is-visible');
        form.reset();
        audio.playTick(820);
        return;
      } catch {
        // Fall back to mailto below if endpoint fails
      }
    }

    // Zero-backend static default: draft a crisp pre-filled email + show studio confirmation
    const subject = encodeURIComponent(`[resonadora inquiry] ${stage} — ${name}`);
    const body = encodeURIComponent(`Hi resonadora,\n\nName: ${name}\nEmail: ${email}\nStage: ${stage}\n\nProject Brief:\n${brief}\n`);
    window.location.href = `mailto:${STUDIO_CONFIG.email}?subject=${subject}&body=${body}`;

    statusEl.textContent = `Opened a pre-filled note to ${STUDIO_CONFIG.email} for you, ${name}. Prefer to copy-paste? Use the Copy Email button on the left.`;
    statusEl.classList.add('is-visible');
    audio.playTick(740);
  });

  // Scroll Reveal Observer
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => obs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }
}

/* ==========================================================================
   Boot
   ========================================================================== */
initTimecodeAndClocks();
initHeroCanvas();
initFinishingLab();
initWorkAndModal();
initInterface();
