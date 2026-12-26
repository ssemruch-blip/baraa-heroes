/**
 * 60fps high-DPI Canvas 2D educational shooting engine for أبطال براء.
 * - Sunny cartoon sky, drifting clouds, rolling hills, daisies
 * - Non-overlapping floating glossy balloons with generous touch hitboxes
 * - 3-tier Magic Blaster (Bubble Blaster -> Twin Star Blaster -> Giant Rainbow Cannon)
 * - Gifting arc animation directly to companion hands
 * - Letter Easter Egg peeking & waving companion beside أ/ب/خ/ع
 * - Unlimited shots, zero game-over, kind wobble redirects on wrong hit
 */
(function (global) {
  'use strict';

  const Data = global.BaraaData;
  const Chars = global.BaraaChars;
  const Audio = global.BaraaAudio;

  let canvas = null;
  let ctx = null;
  let width = 1340;
  let height = 800;
  let dpr = 1;
  let rafId = null;
  let lastTime = 0;
  let running = false;

  // Game State
  let mode = 'animals'; // 'animals' | 'letters' | 'colors_numbers'
  let selectedBuddy = 'team'; // 'khoukha' | 'omar' | 'anas' | 'team'
  let activeRoundCompanion = 'khoukha';
  let roundNumber = 0;
  let correctHits = 0;
  let roundResolved = false;
  let nextRoundTimer = null;
  let targetItem = null;
  let currentPromptText = '';
  let isHelpingRound = false;
  let cnSubToggle = false; // alternates colors & numbers smoothly
  let letterBag = [];
  let itemBag = [];
  let colorBag = [];
  let numBag = [];

  // Entities
  let balloons = [];
  let projectiles = [];
  let particles = [];
  let flyingGifts = [];
  let clouds = [];
  let ambientTime = 0;
  let fireworksTimer = 0;

  // Blaster State
  const blaster = {
    x: 670,
    y: 760,
    angle: -Math.PI / 2,
    targetAngle: -Math.PI / 2,
    recoil: 0,
    muzzleFlash: 0,
    rainbowPhase: 0,
  };

  // Callbacks to UI
  let callbacks = {
    getSettings: () => Data.DEFAULT_SETTINGS,
    getCompanionTargetPoint: () => ({ x: width - 140, y: height - 110 }),
    onStateChange: () => {},
    onPraise: () => {},
    onCompanionAction: () => {},
    onEyeTrack: () => {},
    onPromptChange: () => {},
  };

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function nextFromBag(bag, source) {
    if (!bag.length) {
      bag.push(...shuffle(source));
    }
    return bag.pop();
  }

  function initClouds() {
    clouds = [
      { x: width * 0.14, y: 115, scale: 1.05, speed: 12 },
      { x: width * 0.42, y: 88, scale: 0.85, speed: 9 },
      { x: width * 0.72, y: 128, scale: 1.15, speed: 14 },
      { x: width * 0.92, y: 96, scale: 0.78, speed: 10 },
      { x: width * 0.28, y: 210, scale: 0.65, speed: 7 },
    ];
  }

  function resize() {
    if (!canvas) return;
    const rect = canvas.parentElement
      ? canvas.parentElement.getBoundingClientRect()
      : { width: global.innerWidth, height: global.innerHeight };
    width = Math.max(320, Math.round(rect.width || global.innerWidth));
    height = Math.max(240, Math.round(rect.height || global.innerHeight));
    dpr = Math.min(2, global.devicePixelRatio || 1);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    blaster.x = width * 0.5;
    blaster.y = height - 28;
    clampBalloonsIntoBounds();
  }

  function getPlayBounds() {
    const r = getBalloonRadius();
    return {
      left: r + 26,
      right: width - r - 26,
      top: Math.max(118, height * 0.15) + r * 0.82,
      bottom: height - Math.max(188, height * 0.235) - r * 0.82,
      radius: r,
    };
  }

  function getBalloonRadius() {
    return Math.max(52, Math.min(78, Math.min(width, height) * 0.095));
  }

  function clampBalloonsIntoBounds() {
    const b = getPlayBounds();
    balloons.forEach((bal) => {
      bal.r = b.radius;
      bal.x = Math.max(b.left, Math.min(b.right, bal.x));
      bal.y = Math.max(b.top, Math.min(b.bottom, bal.y));
    });
  }

  function pickRoundCompanion() {
    if (selectedBuddy === 'team') {
      const trio = ['khoukha', 'omar', 'anas'];
      return trio[roundNumber % trio.length];
    }
    return selectedBuddy;
  }

  function buildTargetChoices(desiredMode, count) {
    if (desiredMode === 'animals') {
      const target = nextFromBag(itemBag, Data.ANIMALS_FRUITS);
      const others = shuffle(Data.ANIMALS_FRUITS.filter((i) => i.id !== target.id)).slice(0, count - 1);
      return { kind: 'item', target, choices: shuffle([target, ...others]) };
    }

    if (desiredMode === 'letters') {
      // Ensure easter egg letters show up early in the first few rounds for delight
      let target;
      const easterPool = ['baa', 'khaa', 'ain', 'alif'];
      if (roundNumber === 1) {
        target = Data.LETTERS.find((l) => l.id === 'baa');
      } else if (roundNumber === 2) {
        target = Data.LETTERS.find((l) => l.id === 'khaa');
      } else if (roundNumber === 3) {
        target = Data.LETTERS.find((l) => l.id === 'ain');
      } else if (roundNumber === 4) {
        target = Data.LETTERS.find((l) => l.id === 'alif');
      } else {
        target = nextFromBag(letterBag, Data.LETTERS);
      }
      // Keep bag clean if forced
      if (target && easterPool.includes(target.id)) {
        letterBag = letterBag.filter((x) => x.id !== target.id);
      }
      const others = shuffle(Data.LETTERS.filter((l) => l.id !== target.id)).slice(0, count - 1);
      return { kind: 'letter', target, choices: shuffle([target, ...others]) };
    }

    // colors_numbers mode alternates cleanly between colors and numbers
    cnSubToggle = !cnSubToggle;
    if (cnSubToggle) {
      const target = nextFromBag(colorBag, Data.COLORS);
      const others = shuffle(Data.COLORS.filter((c) => c.id !== target.id)).slice(0, count - 1);
      return { kind: 'color', target, choices: shuffle([target, ...others]) };
    } else {
      const target = nextFromBag(numBag, Data.NUMBERS);
      const others = shuffle(Data.NUMBERS.filter((n) => n.id !== target.id)).slice(0, count - 1);
      return { kind: 'number', target, choices: shuffle([target, ...others]) };
    }
  }

  function spawnPositions(count, bounds) {
    const minDist = bounds.radius * 2.48;
    const positions = [];
    const usableW = Math.max(100, bounds.right - bounds.left);
    const usableH = Math.max(80, bounds.bottom - bounds.top);

    // Try nice evenly spread lanes first so balloons always feel balanced on Tab A9
    const baseLaneW = usableW / count;
    for (let i = 0; i < count; i++) {
      let chosen = null;
      for (let attempt = 0; attempt < 45; attempt++) {
        const laneCenter = bounds.left + baseLaneW * (i + 0.5);
        const jitterX = (Math.random() - 0.5) * Math.min(baseLaneW * 0.42, 70);
        const x = Math.max(bounds.left, Math.min(bounds.right, laneCenter + jitterX));
        const y = bounds.top + usableH * (0.18 + Math.random() * 0.62);
        const ok = positions.every((p) => Math.hypot(p.x - x, p.y - y) >= minDist);
        if (ok) {
          chosen = { x, y };
          break;
        }
      }
      if (!chosen) {
        chosen = {
          x: bounds.left + baseLaneW * (i + 0.5),
          y: bounds.top + usableH * (i % 2 === 0 ? 0.34 : 0.64),
        };
      }
      positions.push(chosen);
    }
    return positions;
  }

  function spawnRound(forcedTargetId) {
    if (nextRoundTimer) {
      global.clearTimeout(nextRoundTimer);
      nextRoundTimer = null;
    }
    roundNumber++;
    roundResolved = false;
    activeRoundCompanion = pickRoundCompanion();

    const count = roundNumber >= 5 ? 4 : 3;
    const bounds = getPlayBounds();
    let roundData = buildTargetChoices(mode, count);

    if (forcedTargetId) {
      const pool = mode === 'letters' ? Data.LETTERS : mode === 'animals' ? Data.ANIMALS_FRUITS : [...Data.COLORS, ...Data.NUMBERS];
      const match = pool.find((x) => x.id === forcedTargetId);
      if (match) {
        const kind = mode === 'letters' ? 'letter' : mode === 'animals' ? 'item' : (String(match.id).startsWith('num_') ? 'number' : 'color');
        const fullSamePool = kind === 'letter' ? Data.LETTERS : kind === 'item' ? Data.ANIMALS_FRUITS : kind === 'color' ? Data.COLORS : Data.NUMBERS;
        const others = shuffle(fullSamePool.filter((x) => x.id !== match.id)).slice(0, count - 1);
        roundData = { kind, target: match, choices: shuffle([match, ...others]) };
      }
    }

    targetItem = { kind: roundData.kind, data: roundData.target };
    const slots = spawnPositions(roundData.choices.length, bounds);

    // Pre-cache SVGs
    balloons = roundData.choices.map((item, idx) => {
      if (item.svg) Chars.svgToImage(item.svg);
      if (item.hintSvg) Chars.svgToImage(item.hintSvg);
      if (item.easterEgg) {
        Chars.svgToImage(Chars.getCharacterSVG(item.easterEgg.charId, { wave: true }));
      }

      const angle = Math.random() * Math.PI * 2;
      const baseSpeed = 24 + Math.random() * 14;
      return {
        id: item.id,
        kind: roundData.kind,
        data: item,
        isTarget: item.id === roundData.target.id,
        x: slots[idx].x,
        y: slots[idx].y,
        r: bounds.radius,
        vx: Math.cos(angle) * baseSpeed,
        vy: Math.sin(angle) * baseSpeed * 0.55,
        phase: Math.random() * Math.PI * 2,
        scale: 0.05,
        targetScale: 1,
        wobbleTime: 0,
        popped: false,
      };
    });

    // Decide companion helping prompt (always high chance in Animals & Fruits)
    const settings = callbacks.getSettings();
    const helpClipMap = {
      khoukha: 'help_khoukha_' + roundData.target.id,
      omar: 'help_omar_' + roundData.target.id,
      anas: 'help_anas_' + roundData.target.id,
    };

    let promptClip = '';
    if (roundData.kind === 'item') {
      isHelpingRound = roundNumber === 1 || Math.random() < 0.78;
      if (isHelpingRound) {
        promptClip = helpClipMap[activeRoundCompanion];
        const comp = Data.COMPANIONS[activeRoundCompanion];
        const findPronoun = roundData.target.gender === 'f' ? 'نلاقيها' : 'نلاقيه';
        const raw = activeRoundCompanion === 'khoukha'
          ? `خوخة عايزة ${roundData.target.defName}! يلا ${findPronoun}!`
          : activeRoundCompanion === 'omar'
            ? `عمر بيدوّر على ${roundData.target.defName}! فين ${roundData.target.defName}؟`
            : `أنس بيحب ${roundData.target.defName}! فين ${roundData.target.defName} يا براء؟`;
        currentPromptText = Data.personalizeText(raw, settings);
        callbacks.onCompanionAction({
          companionId: activeRoundCompanion,
          state: 'wave',
          bubble: comp ? `${Data.personalizeText(comp.diacName, settings)} ${comp.helpVerb} ${roundData.target.defName}!` : '',
          duration: 2600,
        });
      } else {
        promptClip = 'prompt_item_' + roundData.target.id;
        currentPromptText = Data.personalizeText(`فين ${roundData.target.defName} يا براء؟`, settings);
      }
    } else if (roundData.kind === 'letter') {
      isHelpingRound = false;
      promptClip = 'prompt_letter_' + roundData.target.id;
      currentPromptText = Data.personalizeText(`فين حرف ${roundData.target.name} يا براء؟`, settings);
      if (roundData.target.easterEgg) {
        callbacks.onCompanionAction({
          companionId: activeRoundCompanion,
          state: 'wave',
          bubble: `حرف ${roundData.target.char}! ⭐`,
          duration: 2200,
        });
      }
    } else if (roundData.kind === 'color') {
      isHelpingRound = false;
      promptClip = 'prompt_cn_' + roundData.target.id;
      currentPromptText = Data.personalizeText(`فين اللون ${roundData.target.defName || roundData.target.name} يا براء؟`, settings);
    } else {
      isHelpingRound = false;
      promptClip = 'prompt_cn_' + roundData.target.id;
      currentPromptText = Data.personalizeText(`فين رقم ${roundData.target.name} يا براء؟`, settings);
    }

    callbacks.onPromptChange({
      text: currentPromptText,
      target: targetItem,
      companionId: activeRoundCompanion,
      isHelping: isHelpingRound,
    });
    callbacks.onStateChange(getPublicState());

    Audio.speakClip(promptClip, { rememberAsPrompt: true });
  }

  function start(newMode, buddyId) {
    mode = newMode || 'animals';
    selectedBuddy = buddyId || 'team';
    roundNumber = 0;
    correctHits = 0;
    projectiles = [];
    particles = [];
    flyingGifts = [];
    fireworksTimer = 0;
    letterBag = [];
    itemBag = [];
    colorBag = [];
    numBag = [];
    cnSubToggle = false;
    running = true;

    resize();
    initClouds();
    Chars.preloadCharacterImages();
    spawnRound();

    if (!rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  }

  function stop() {
    running = false;
    if (nextRoundTimer) {
      global.clearTimeout(nextRoundTimer);
      nextRoundTimer = null;
    }
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    Audio.stopSpeech();
  }

  function setBuddy(buddyId) {
    selectedBuddy = buddyId || 'team';
    activeRoundCompanion = pickRoundCompanion();
    callbacks.onStateChange(getPublicState());
  }

  function getWeaponLevel() {
    return Data.getWeaponForHits(correctHits).level;
  }

  function getPublicState() {
    const weapon = Data.getWeaponForHits(correctHits);
    return {
      running,
      mode,
      selectedBuddy,
      activeRoundCompanion,
      roundNumber,
      correctHits,
      weaponLevel: weapon.level,
      weaponName: weapon.name,
      progressInTier: correctHits % 3,
      promptText: currentPromptText,
      target: targetItem,
    };
  }

  // ===== Pointer / Touch Input (Generous Hitboxes!) =====
  function handlePointerDown(evt) {
    if (!running || !canvas) return;
    Audio.unlock();

    const rect = canvas.getBoundingClientRect();
    const px = evt.clientX - rect.left;
    const py = evt.clientY - rect.top;

    // Ignore taps way up inside parent gear button safe corner
    if (px < 86 && py < 86) return;

    // Aim blaster toward tap
    const dx = px - blaster.x;
    const dy = py - blaster.y;
    blaster.targetAngle = Math.max(-Math.PI + 0.22, Math.min(-0.22, Math.atan2(dy, dx)));
    blaster.angle = blaster.targetAngle;
    blaster.recoil = 1;
    blaster.muzzleFlash = 1;

    callbacks.onEyeTrack(evt.clientX, evt.clientY);

    // Find closest balloon inside generous hitbox (1.42x radius)
    let hitBal = null;
    let bestDist = Infinity;
    for (let i = 0; i < balloons.length; i++) {
      const bal = balloons[i];
      if (bal.popped) continue;
      const d = Math.hypot(px - bal.x, py - bal.y);
      if (d <= bal.r * 1.42 && d < bestDist) {
        bestDist = d;
        hitBal = bal;
      }
    }

    fireWeaponAt(px, py, hitBal);
  }

  function fireWeaponAt(tx, ty, targetBalloon) {
    const level = getWeaponLevel();
    const aimX = targetBalloon ? targetBalloon.x : tx;
    const aimY = targetBalloon ? targetBalloon.y : ty;
    const muzzleDist = level === 3 ? 84 : 74;
    const startX = blaster.x + Math.cos(blaster.angle) * muzzleDist;
    const startY = blaster.y + Math.sin(blaster.angle) * muzzleDist;

    if (level === 1) {
      Audio.playBubblePop();
      projectiles.push({
        kind: 'bubble',
        x: startX,
        y: startY,
        sx: startX,
        sy: startY,
        tx: aimX,
        ty: aimY,
        t: 0,
        duration: 0.24,
        color: '#7DD3FC',
        targetBalloon,
        isPrimary: true,
      });
    } else if (level === 2) {
      Audio.playStarLaser();
      const perp = blaster.angle + Math.PI / 2;
      [-14, 14].forEach((offset, idx) => {
        projectiles.push({
          kind: 'star',
          x: startX + Math.cos(perp) * offset,
          y: startY + Math.sin(perp) * offset,
          sx: startX + Math.cos(perp) * offset,
          sy: startY + Math.sin(perp) * offset,
          tx: aimX + (idx === 0 ? -8 : 8),
          ty: aimY,
          t: 0,
          duration: 0.22,
          color: '#FACC15',
          sideOffset: offset,
          targetBalloon,
          isPrimary: idx === 0,
        });
      });
    } else {
      Audio.playRainbowWhoosh();
      projectiles.push({
        kind: 'rainbow',
        x: startX,
        y: startY,
        sx: startX,
        sy: startY,
        tx: aimX,
        ty: aimY,
        t: 0,
        duration: 0.21,
        targetBalloon,
        isPrimary: true,
      });
    }

    // Muzzle sparkle burst
    spawnSparkles(startX, startY, level === 3 ? 16 : 8, level === 1 ? '#E0F2FE' : '#FDE047');
  }

  function onProjectileImpact(proj) {
    const bal = proj.targetBalloon;
    if (!bal || bal.popped) {
      spawnSparkles(proj.tx, proj.ty, 10, '#FFFFFF');
      return;
    }

    if (roundResolved) {
      spawnSparkles(bal.x, bal.y, 8, bal.data.balloonColor || '#FACC15');
      return;
    }

    if (bal.isTarget) {
      handleCorrectHit(bal);
    } else {
      handleWrongHit(bal);
    }
  }

  function handleWrongHit(bal) {
    // Playful gentle wobble + soft boing + kind verbal redirect — NEVER harsh red X!
    bal.wobbleTime = 0.72;
    Audio.playBoing();
    spawnSparkles(bal.x, bal.y, 8, '#FFFFFF');

    const comp = Data.COMPANIONS[activeRoundCompanion] || Data.COMPANIONS.team;
    callbacks.onCompanionAction({
      companionId: activeRoundCompanion,
      state: 'idle',
      bubble: Data.personalizeText(comp.encourage, callbacks.getSettings()),
      duration: 1800,
    });

    const prefix = bal.kind === 'item' ? 'item_' : bal.kind === 'letter' ? 'letter_' : 'cn_';
    Audio.speakSequence(['wrong_' + prefix + bal.id, 'retry_' + prefix + targetItem.data.id]);
  }

  function handleCorrectHit(bal) {
    roundResolved = true;
    bal.popped = true;

    const prevLevel = getWeaponLevel();
    correctHits++;
    const newLevel = getWeaponLevel();
    const upgraded = newLevel > prevLevel;
    const isMegaCelebrate = !upgraded && correctHits >= 6 && correctHits % 3 === 0;
    const settings = callbacks.getSettings();

    // Big joyful confetti pop
    spawnBalloonPop(bal.x, bal.y, bal.data.balloonColor || '#FACC15', newLevel === 3 ? 42 : 28);

    // Gifting arc animation straight to companion's hands!
    if (bal.data.svg || bal.data.hintSvg || bal.kind === 'number') {
      const targetPt = callbacks.getCompanionTargetPoint();
      flyingGifts.push({
        sx: bal.x,
        sy: bal.y,
        tx: targetPt.x,
        ty: targetPt.y,
        cx: (bal.x + targetPt.x) * 0.5,
        cy: Math.min(bal.y, targetPt.y) - 165,
        t: 0,
        duration: 0.66,
        svg: bal.data.svg || bal.data.hintSvg || null,
        label: bal.kind === 'number' ? String(bal.data.value) : null,
        color: bal.data.balloonColor || '#FACC15',
        companionId: activeRoundCompanion,
      });
    }

    // Determine banner + audio sequence
    const easter = bal.kind === 'letter' && bal.data.easterEgg ? bal.data.easterEgg : null;
    const audioQueue = [];
    let bannerText = '';
    let bannerEmoji = '🎉⭐';
    let bannerChar = activeRoundCompanion;

    if (upgraded) {
      Audio.playLevelUpFanfare();
      fireworksTimer = 2.0;
      spawnFireworkBurst(width * 0.3, height * 0.32);
      spawnFireworkBurst(width * 0.7, height * 0.28);
      spawnFireworkBurst(width * 0.5, height * 0.24);
      const w = Data.getWeaponForHits(correctHits);
      bannerText = Data.personalizeText(w.upgradeBanner, settings);
      bannerEmoji = newLevel === 3 ? '🌈🚀' : '⭐✨';
      bannerChar = 'baraa';
      if (easter) audioQueue.push(easter.clipId);
      audioQueue.push(w.upgradeClip);
    } else if (isMegaCelebrate) {
      Audio.playLevelUpFanfare();
      fireworksTimer = 1.6;
      spawnFireworkBurst(width * 0.26, height * 0.3);
      spawnFireworkBurst(width * 0.74, height * 0.3);
      bannerText = Data.personalizeText('برافو يا براء! احتفال كبير أوي لأشطر بطل!', settings);
      bannerEmoji = '🎆🎊';
      bannerChar = 'team';
      if (easter) audioQueue.push(easter.clipId);
      audioQueue.push('mega_celebration');
    } else if (easter) {
      Audio.playVictoryChime();
      spawnFireworkBurst(bal.x, bal.y);
      bannerText = Data.personalizeText(easter.banner, settings);
      bannerEmoji = '🌟💖';
      bannerChar = easter.charId;
      audioQueue.push(easter.clipId);
    } else {
      Audio.playVictoryChime();
      const praiseObj = pickPraiseForCompanion(activeRoundCompanion);
      bannerText = Data.personalizeText(praiseObj.text, settings);
      bannerEmoji = praiseObj.emoji;
      bannerChar = praiseObj.companionId;
      audioQueue.push(praiseObj.id);
    }

    callbacks.onStateChange(getPublicState());
    callbacks.onPraise({
      text: bannerText,
      emoji: bannerEmoji,
      charId: bannerChar,
      isUpgrade: upgraded || isMegaCelebrate,
      duration: upgraded || isMegaCelebrate ? 2700 : 1950,
    });
    callbacks.onCompanionAction({
      companionId: activeRoundCompanion,
      state: 'cheer',
      bubble: easter
        ? Data.personalizeText(`حَرْفُ ${bal.data.char}!`, settings)
        : Data.personalizeText((Data.COMPANIONS[activeRoundCompanion] || Data.COMPANIONS.team).giftThanks, settings),
      hearts: true,
      duration: 2100,
    });

    Audio.speakSequence(audioQueue);

    const delayMs = upgraded || isMegaCelebrate ? 2900 : easter ? 2450 : 2100;
    nextRoundTimer = global.setTimeout(() => {
      if (running) spawnRound();
    }, delayMs);
  }

  function pickPraiseForCompanion(compId) {
    // Favor the active companion ~65% of the time, mix team/dad for delight
    if (Math.random() < 0.65) {
      const exact = Data.PRAISE_ITEMS.find((p) => p.companionId === compId);
      if (exact) return exact;
    }
    return Data.PRAISE_ITEMS[Math.floor(Math.random() * Data.PRAISE_ITEMS.length)];
  }

  // ===== Particle Effects =====
  const CONFETTI_COLORS = ['#EF4444', '#F59E0B', '#FACC15', '#22C55E', '#38BDF8', '#A855F7', '#EC4899'];

  function spawnSparkles(x, y, count, baseColor) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 190;
      particles.push({
        type: 'star',
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.45 + Math.random() * 0.35,
        age: 0,
        size: 5 + Math.random() * 7,
        color: Math.random() < 0.5 ? baseColor : '#FDE047',
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 8,
        gravity: 160,
      });
    }
  }

  function spawnBalloonPop(x, y, baseColor, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 120 + Math.random() * 340;
      particles.push({
        type: i % 3 === 0 ? 'star' : i % 3 === 1 ? 'confetti' : 'dot',
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 90,
        life: 0.75 + Math.random() * 0.65,
        age: 0,
        size: 6 + Math.random() * 9,
        color: i % 4 === 0 ? baseColor : CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 10,
        gravity: 340,
      });
    }
  }

  function spawnFireworkBurst(x, y) {
    const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2;
      const spd = 120 + Math.random() * 210;
      particles.push({
        type: 'star',
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.9 + Math.random() * 0.5,
        age: 0,
        size: 8 + Math.random() * 7,
        color: i % 2 === 0 ? color : '#FDE047',
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 8,
        gravity: 190,
      });
    }
  }

  // ===== Simulation Update =====
  function update(dt) {
    ambientTime += dt;
    blaster.rainbowPhase += dt * 4;
    blaster.recoil = Math.max(0, blaster.recoil - dt * 6);
    blaster.muzzleFlash = Math.max(0, blaster.muzzleFlash - dt * 7);

    // Drifting clouds
    clouds.forEach((c) => {
      c.x += c.speed * dt;
      if (c.x > width + 140) c.x = -140;
    });

    // Periodic fireworks during upgrade celebrations
    if (fireworksTimer > 0) {
      fireworksTimer -= dt;
      if (Math.random() < dt * 2.4) {
        spawnFireworkBurst(width * (0.18 + Math.random() * 0.64), height * (0.18 + Math.random() * 0.3));
      }
    }

    // Update balloons (gentle floating + zero-overlap repulsion)
    const speedKey = (callbacks.getSettings().speed || 'medium');
    const speedMul = Data.SPEED_CONFIG[speedKey] || 1.0;
    const b = getPlayBounds();

    for (let i = 0; i < balloons.length; i++) {
      const bal = balloons[i];
      if (bal.popped) continue;
      bal.phase += dt * 1.9 * speedMul;
      bal.scale += (bal.targetScale - bal.scale) * Math.min(1, dt * 8);
      if (bal.wobbleTime > 0) bal.wobbleTime = Math.max(0, bal.wobbleTime - dt);

      bal.x += bal.vx * speedMul * dt;
      bal.y += (bal.vy * speedMul + Math.sin(bal.phase) * 14) * dt;

      // Soft bounce inside safe zone
      if (bal.x < b.left) {
        bal.x = b.left;
        bal.vx = Math.abs(bal.vx);
      } else if (bal.x > b.right) {
        bal.x = b.right;
        bal.vx = -Math.abs(bal.vx);
      }
      if (bal.y < b.top) {
        bal.y = b.top;
        bal.vy = Math.abs(bal.vy);
      } else if (bal.y > b.bottom) {
        bal.y = b.bottom;
        bal.vy = -Math.abs(bal.vy);
      }
    }

    // Zero-overlap pairwise separation
    const minDist = b.radius * 2.38;
    for (let i = 0; i < balloons.length; i++) {
      for (let j = i + 1; j < balloons.length; j++) {
        const a = balloons[i];
        const c = balloons[j];
        if (a.popped || c.popped) continue;
        const dx = c.x - a.x;
        const dy = c.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        if (dist < minDist) {
          const overlap = (minDist - dist) * 0.5;
          const nx = dx / dist;
          const ny = dy / dist;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          c.x += nx * overlap;
          c.y += ny * overlap;
          // Gentle velocity exchange
          const tvx = a.vx;
          a.vx = c.vx * 0.85;
          c.vx = tvx * 0.85;
        }
      }
    }

    // Update projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.t += dt / p.duration;
      const u = Math.min(1, p.t);
      const ease = 1 - Math.pow(1 - u, 2);
      p.x = p.sx + (p.tx - p.sx) * ease;
      p.y = p.sy + (p.ty - p.sy) * ease;

      if (p.kind === 'rainbow' && Math.random() < 0.85) {
        particles.push({
          type: 'star',
          x: p.x + (Math.random() - 0.5) * 14,
          y: p.y + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 40,
          vy: (Math.random() - 0.5) * 40,
          life: 0.36,
          age: 0,
          size: 7 + Math.random() * 5,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          rot: Math.random() * Math.PI,
          vrot: 6,
          gravity: 40,
        });
      }

      if (p.t >= 1) {
        projectiles.splice(i, 1);
        if (p.isPrimary) {
          onProjectileImpact(p);
        }
      }
    }

    // Update flying gifts
    for (let i = flyingGifts.length - 1; i >= 0; i--) {
      const g = flyingGifts[i];
      g.t += dt / g.duration;
      if (g.t >= 1) {
        Audio.playGiftCatch();
        spawnSparkles(g.tx, g.ty, 14, '#FDE047');
        callbacks.onCompanionAction({
          companionId: g.companionId,
          state: 'gift',
          hearts: true,
          duration: 1400,
        });
        flyingGifts.splice(i, 1);
      }
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.age += dt;
      if (pt.age >= pt.life) {
        particles.splice(i, 1);
        continue;
      }
      pt.vy += pt.gravity * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.rot += pt.vrot * dt;
    }
  }

  // ===== Rendering =====
  function drawStar(cx, cy, outerR, innerR, color, stroke) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? outerR : innerR;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function drawBackground() {
    // Sunny sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#56CCF2');
    sky.addColorStop(0.58, '#B8ECFF');
    sky.addColorStop(1, '#FFF8D6');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Smiling cartoon sun (top-right area)
    const sunX = width * 0.86;
    const sunY = height * 0.2;
    ctx.save();
    ctx.translate(sunX, sunY);
    ctx.rotate(ambientTime * 0.14);
    for (let i = 0; i < 12; i++) {
      ctx.rotate((Math.PI * 2) / 12);
      ctx.fillStyle = 'rgba(253, 224, 71, 0.55)';
      ctx.beginPath();
      ctx.moveTo(-7, -56);
      ctx.lineTo(7, -56);
      ctx.lineTo(0, -82 - Math.sin(ambientTime * 3 + i) * 5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    const sunGlow = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, 85);
    sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
    sunGlow.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 85, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute sun face
    ctx.fillStyle = '#78350F';
    ctx.beginPath();
    ctx.arc(sunX - 13, sunY - 6, 4.2, 0, Math.PI * 2);
    ctx.arc(sunX + 13, sunY - 6, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(sunX, sunY + 3, 14, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Fluffy drifting clouds
    clouds.forEach((c) => {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.scale, c.scale);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath();
      ctx.arc(-34, 6, 26, 0, Math.PI * 2);
      ctx.arc(-6, -12, 34, 0, Math.PI * 2);
      ctx.arc(28, -4, 29, 0, Math.PI * 2);
      ctx.arc(52, 8, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Rolling green hills (parallax horizon)
    ctx.fillStyle = '#7AE068';
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.quadraticCurveTo(width * 0.22, height - 185, width * 0.52, height - 118);
    ctx.quadraticCurveTo(width * 0.82, height - 175, width, height - 92);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#52C958';
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.quadraticCurveTo(width * 0.34, height - 135, width * 0.68, height - 88);
    ctx.quadraticCurveTo(width * 0.88, height - 116, width, height - 74);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Foreground meadow rim
    ctx.fillStyle = '#3CB848';
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, height - 56);
    ctx.quadraticCurveTo(width * 0.5, height - 94, width, height - 52);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Cute cartoon trees on left edge
    drawCartoonTree(72, height - 96, 1.0);
    drawCartoonTree(140, height - 84, 0.72);

    // Daisies across the hills
    const daisies = [
      [width * 0.22, height - 58],
      [width * 0.31, height - 46],
      [width * 0.68, height - 54],
      [width * 0.76, height - 44],
      [width * 0.16, height - 42],
    ];
    daisies.forEach(([fx, fy]) => {
      ctx.fillStyle = '#FFFFFF';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(fx, fy, 4.2, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawCartoonTree(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#92400E';
    ctx.fillRect(-10, -2, 20, 46);
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.arc(0, -24, 34, 0, Math.PI * 2);
    ctx.arc(-22, -6, 22, 0, Math.PI * 2);
    ctx.arc(22, -6, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4ADE80';
    ctx.beginPath();
    ctx.arc(-10, -34, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBalloons() {
    const showHints = callbacks.getSettings().letterHints !== false;

    balloons.forEach((bal) => {
      if (bal.popped) return;
      ctx.save();

      let sx = bal.scale;
      let sy = bal.scale;
      let rot = Math.sin(bal.phase * 0.7) * 0.04;
      if (bal.wobbleTime > 0) {
        const w = Math.sin(bal.wobbleTime * 34) * bal.wobbleTime * 0.24;
        rot += w;
        sx *= 1 + Math.sin(bal.wobbleTime * 28) * 0.12;
        sy *= 1 - Math.sin(bal.wobbleTime * 28) * 0.1;
      }

      ctx.translate(bal.x, bal.y);
      ctx.rotate(rot);
      ctx.scale(sx, sy);

      const r = bal.r;
      const baseColor = bal.data.balloonColor || '#38BDF8';

      // Waving string below balloon
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, r * 1.12);
      ctx.quadraticCurveTo(
        Math.sin(bal.phase * 1.4) * 14,
        r * 1.45,
        Math.cos(bal.phase * 1.1) * 10,
        r * 1.82
      );
      ctx.stroke();

      // Knot
      ctx.fillStyle = baseColor;
      ctx.beginPath();
      ctx.moveTo(-9, r * 1.04);
      ctx.lineTo(9, r * 1.04);
      ctx.lineTo(5, r * 1.16);
      ctx.lineTo(-5, r * 1.16);
      ctx.closePath();
      ctx.fill();

      // Easter Egg peeking & waving companion beside أ / ب / خ / ع!
      if (bal.kind === 'letter' && bal.data.easterEgg) {
        const eggSvg = Chars.getCharacterSVG(bal.data.easterEgg.charId, { wave: true });
        const eggEntry = Chars.svgToImage(eggSvg);
        const side = bal.x > width * 0.62 ? -1 : 1;
        const px = side * (r * 0.98);
        const py = Math.sin(ambientTime * 6 + bal.phase) * 5 - 12;
        if (eggEntry && eggEntry.loaded) {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(side * (0.12 + Math.sin(ambientTime * 7) * 0.08));
          ctx.drawImage(eggEntry.img, -36, -42, 72, 80);
          ctx.restore();
        }
      }

      // Soft drop shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
      ctx.beginPath();
      ctx.ellipse(0, 12, r * 0.98, r * 1.06, 0, 0, Math.PI * 2);
      ctx.fill();

      // Main glossy balloon body
      ctx.fillStyle = baseColor;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.98, r * 1.08, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Top-left glossy shine
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.42, -r * 0.46, r * 0.22, r * 0.36, -0.5, 0, Math.PI * 2);
      ctx.fill();

      // Inner bright white circular badge (except pure color targets which show colorful splash)
      ctx.fillStyle = bal.kind === 'color' ? 'rgba(255, 255, 255, 0.92)' : (bal.data.badgeBg || '#FFFFFF');
      ctx.beginPath();
      ctx.arc(0, 2, r * 0.72, 0, Math.PI * 2);
      ctx.fill();

      if (bal.kind === 'item' || bal.kind === 'color') {
        const entry = Chars.svgToImage(bal.data.svg);
        if (entry && entry.loaded) {
          const iconSize = r * 1.24;
          ctx.drawImage(entry.img, -iconSize / 2, -iconSize / 2 + 2, iconSize, iconSize);
        }
      } else if (bal.kind === 'letter') {
        // Huge crisp Arabic letter
        ctx.fillStyle = '#0F172A';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (showHints) {
          ctx.font = `900 ${Math.round(r * 0.76)}px "Cairo", sans-serif`;
          ctx.fillText(bal.data.char, 0, -r * 0.14);
          const hintEntry = Chars.svgToImage(bal.data.hintSvg);
          if (hintEntry && hintEntry.loaded) {
            const hs = r * 0.56;
            ctx.drawImage(hintEntry.img, -hs / 2, r * 0.14, hs, hs);
          }
        } else {
          ctx.font = `900 ${Math.round(r * 1.02)}px "Cairo", sans-serif`;
          ctx.fillText(bal.data.char, 0, 5);
        }
      } else if (bal.kind === 'number') {
        ctx.fillStyle = '#0F172A';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `900 ${Math.round(r * 0.72)}px "Cairo", sans-serif`;
        ctx.fillText(String(bal.data.value), 0, -r * 0.18);

        // Counting dots clearly arranged underneath
        const dots = bal.data.dots || [];
        const dotR = bal.data.value >= 8 ? Math.max(4.6, r * 0.082) : Math.max(5.8, r * 0.102);
        const spanX = r * 0.56;
        const spanY = r * 0.24;
        dots.forEach(([dx, dy]) => {
          ctx.fillStyle = baseColor;
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(dx * spanX, r * 0.34 + dy * spanY, dotR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
      }

      ctx.restore();
    });
  }

  function drawBlaster() {
    const level = getWeaponLevel();
    const kick = blaster.recoil * 16;

    ctx.save();
    ctx.translate(blaster.x, blaster.y);

    // Cute rotating turret barrel
    ctx.save();
    ctx.rotate(blaster.angle + Math.PI / 2);
    ctx.translate(0, kick);

    if (level === 1) {
      // Bubble Blaster
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = '#0369A1';
      ctx.lineWidth = 4;
      roundRect(-22, -74, 44, 62, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      roundRect(-26, -84, 52, 18, 9);
      ctx.fill();
      ctx.stroke();
      // Bubble window
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.arc(0, -40, 12, 0, Math.PI * 2);
      ctx.fill();
    } else if (level === 2) {
      // Twin Star Blaster
      ctx.fillStyle = '#F59E0B';
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 4;
      // Wings
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.moveTo(-26, -24);
      ctx.lineTo(-48, -10);
      ctx.lineTo(-26, -54);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(26, -24);
      ctx.lineTo(48, -10);
      ctx.lineTo(26, -54);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Dual barrels
      ctx.fillStyle = '#F59E0B';
      roundRect(-28, -82, 22, 68, 9);
      ctx.fill();
      ctx.stroke();
      roundRect(6, -82, 22, 68, 9);
      ctx.fill();
      ctx.stroke();
      drawStar(0, -44, 15, 7, '#FEF08A', '#B45309');
    } else {
      // Giant Rainbow Cannon
      const grad = ctx.createLinearGradient(-34, -92, 34, -10);
      grad.addColorStop(0, '#EF4444');
      grad.addColorStop(0.25, '#F59E0B');
      grad.addColorStop(0.5, '#22C55E');
      grad.addColorStop(0.75, '#3B82F6');
      grad.addColorStop(1, '#A855F7');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4.5;
      roundRect(-34, -92, 68, 82, 22);
      ctx.fill();
      ctx.stroke();
      // Mega crown muzzle ring
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 3.5;
      roundRect(-40, -102, 80, 22, 11);
      ctx.fill();
      ctx.stroke();
      drawStar(0, -52, 19, 8.5, '#FFFFFF', '#EC4899');
    }

    // Muzzle flash sparkle
    if (blaster.muzzleFlash > 0) {
      ctx.save();
      ctx.globalAlpha = blaster.muzzleFlash;
      drawStar(0, level === 3 ? -112 : -92, 26 * blaster.muzzleFlash, 10 * blaster.muzzleFlash, '#FFFFFF', '#FDE047');
      ctx.restore();
    }
    ctx.restore();

    // Base pedestal dome
    ctx.fillStyle = level === 3 ? '#7C3AED' : level === 2 ? '#EA580C' : '#0284C7';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(0, 8, 48, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Center star emblem on base
    drawStar(0, -14, 15, 7, '#FACC15', '#B45309');

    ctx.restore();
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawProjectiles() {
    projectiles.forEach((p) => {
      if (p.kind === 'bubble') {
        ctx.save();
        ctx.translate(p.x, p.y);
        const g = ctx.createRadialGradient(-5, -6, 2, 0, 0, 20);
        g.addColorStop(0, '#FFFFFF');
        g.addColorStop(0.55, 'rgba(125, 211, 252, 0.85)');
        g.addColorStop(1, 'rgba(196, 181, 253, 0.72)');
        ctx.fillStyle = g;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (p.kind === 'star') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(ambientTime * 10);
        drawStar(0, 0, 20, 9, '#FACC15', '#FFFFFF');
        ctx.restore();
      } else {
        // Rainbow star beam!
        const beamColors = ['#EF4444', '#F59E0B', '#FACC15', '#22C55E', '#3B82F6', '#A855F7'];
        const dx = p.x - p.sx;
        const dy = p.y - p.sy;
        const angle = Math.atan2(dy, dx);
        const len = Math.hypot(dx, dy);
        ctx.save();
        ctx.translate(p.sx, p.sy);
        ctx.rotate(angle);
        beamColors.forEach((col, idx) => {
          ctx.fillStyle = col;
          ctx.globalAlpha = 0.82;
          ctx.fillRect(0, (idx - 2.5) * 6, len, 7);
        });
        ctx.restore();
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(ambientTime * 14);
        drawStar(0, 0, 26, 11, '#FFFFFF', '#EC4899');
        ctx.restore();
      }
    });
  }

  function drawFlyingGifts() {
    flyingGifts.forEach((g) => {
      const u = Math.min(1, g.t);
      const inv = 1 - u;
      const x = inv * inv * g.sx + 2 * inv * u * g.cx + u * u * g.tx;
      const y = inv * inv * g.sy + 2 * inv * u * g.cy + u * u * g.ty;
      const scale = 1.05 - 0.3 * u + Math.sin(u * Math.PI) * 0.45;

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      // Glowing halo behind gift
      ctx.fillStyle = 'rgba(254, 240, 138, 0.72)';
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.fill();

      if (g.svg) {
        const entry = Chars.svgToImage(g.svg);
        if (entry && entry.loaded) {
          ctx.drawImage(entry.img, -34, -34, 68, 68);
        }
      } else if (g.label) {
        ctx.fillStyle = g.color;
        ctx.beginPath();
        ctx.arc(0, 0, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 32px "Cairo", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(g.label, 0, 3);
      }

      ctx.restore();
    });
  }

  function drawParticles() {
    particles.forEach((pt) => {
      const alpha = Math.max(0, 1 - pt.age / pt.life);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot);
      if (pt.type === 'star') {
        drawStar(0, 0, pt.size, pt.size * 0.45, pt.color);
      } else if (pt.type === 'confetti') {
        ctx.fillStyle = pt.color;
        ctx.fillRect(-pt.size * 0.6, -pt.size * 0.3, pt.size * 1.2, pt.size * 0.6);
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(0, 0, pt.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  function render() {
    if (!ctx) return;
    drawBackground();
    drawProjectiles();
    drawBalloons();
    drawFlyingGifts();
    drawParticles();
    drawBlaster();
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  function init(canvasEl, cb) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    if (cb) callbacks = Object.assign({}, callbacks, cb);
    resize();
    initClouds();
    canvas.addEventListener('pointerdown', handlePointerDown);
    global.addEventListener('resize', resize);
    global.addEventListener('orientationchange', () => global.setTimeout(resize, 150));
  }

  // Helpful read-only coordinate snapshot for automated testing without changing gameplay
  function getBalloonCenters() {
    if (!canvas) return [];
    const rect = canvas.getBoundingClientRect();
    return balloons.map((b) => ({
      id: b.id,
      kind: b.kind,
      isTarget: b.isTarget,
      popped: b.popped,
      x: b.x,
      y: b.y,
      clientX: rect.left + b.x,
      clientY: rect.top + b.y,
      r: b.r,
      easterEgg: b.data && b.data.easterEgg ? b.data.easterEgg.charId : null,
    }));
  }

  global.BaraaGame = {
    init,
    start,
    stop,
    resize,
    setBuddy,
    spawnRound,
    getState: getPublicState,
    getBalloonCenters,
  };
})(window);
