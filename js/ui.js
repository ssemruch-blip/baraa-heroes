/**
 * App bootstrap, UI state, Buddy Selector, HUD, Praise pop-ups,
 * 3-second hold Parent Control Panel, localStorage persistence, and SW registration.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'baraa_heroes_settings_v1';
  const HOLD_DURATION_MS = 3000;
  const RING_CIRCUMFERENCE = 2 * Math.PI * 24;

  const Data = global.BaraaData;
  const Chars = global.BaraaChars;
  const Audio = global.BaraaAudio;
  const Game = global.BaraaGame;

  let settings = loadSettings();
  let selectedBuddy = 'team';
  let welcomePlayed = false;
  let praiseTimer = null;
  let bubbleTimer = null;
  let compStateTimer = null;

  // Parent Gear hold state
  let holdActive = false;
  let holdStart = 0;
  let holdRaf = null;
  let tempSpeed = settings.speed;

  // DOM Elements
  const dom = {};

  function cacheDom() {
    dom.homeScreen = document.getElementById('home-screen');
    dom.gameScreen = document.getElementById('game-screen');
    dom.homeBaraaAvatar = document.getElementById('home-baraa-avatar');
    dom.appTitle = document.getElementById('app-title');
    dom.welcomeSpeakBtn = document.getElementById('welcome-speak-btn');
    dom.buddyPills = Array.from(document.querySelectorAll('.buddy-pill'));
    dom.modeCards = Array.from(document.querySelectorAll('.mode-card'));
    dom.modeArtAnimals = document.getElementById('mode-art-animals');

    dom.canvas = document.getElementById('game-canvas');
    dom.homeBtn = document.getElementById('home-btn');
    dom.replayPromptBtn = document.getElementById('replay-prompt-btn');
    dom.promptChipText = document.getElementById('prompt-chip-text');
    dom.powerStars = Array.from(document.querySelectorAll('#power-stars .pstar'));
    dom.weaponBadge = document.getElementById('weapon-badge');
    dom.scoreCount = document.getElementById('score-count');

    dom.parentGearBtn = document.getElementById('parent-gear-btn');
    dom.gearRingFill = document.getElementById('gear-ring-fill');

    dom.praiseBanner = document.getElementById('praise-banner');
    dom.praiseAvatar = document.getElementById('praise-avatar');
    dom.praiseEmoji = document.getElementById('praise-emoji');
    dom.praiseText = document.getElementById('praise-text');

    dom.companionStage = document.getElementById('companion-stage');
    dom.companionAvatar = document.getElementById('companion-avatar');
    dom.companionMates = document.getElementById('companion-mates');
    dom.companionBubble = document.getElementById('companion-bubble');
    dom.companionHearts = document.getElementById('companion-hearts');
    dom.companionNameTag = document.getElementById('companion-name-tag');

    // Parent modal
    dom.parentModal = document.getElementById('parent-modal');
    dom.parentCloseX = document.getElementById('parent-close-x');
    dom.childNameInput = document.getElementById('setting-child-name');
    dom.khoukhaNameInput = document.getElementById('setting-khoukha-name');
    dom.omarNameInput = document.getElementById('setting-omar-name');
    dom.anasNameInput = document.getElementById('setting-anas-name');
    dom.speedButtons = Array.from(document.querySelectorAll('#setting-speed-group button'));
    dom.letterHintsToggle = document.getElementById('setting-letter-hints');
    dom.bgMusicToggle = document.getElementById('setting-bg-music');
    dom.testAudioBtn = document.getElementById('test-audio-btn');
    dom.resetDefaultsBtn = document.getElementById('reset-defaults-btn');
    dom.saveSettingsBtn = document.getElementById('save-settings-btn');
  }

  function loadSettings() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          childName: parsed.childName || Data.DEFAULT_SETTINGS.childName,
          companionNames: Object.assign({}, Data.DEFAULT_SETTINGS.companionNames, parsed.companionNames || {}),
          speed: ['slow', 'medium', 'fast'].includes(parsed.speed) ? parsed.speed : 'medium',
          letterHints: parsed.letterHints !== false,
          bgMusic: parsed.bgMusic !== false,
        };
      }
    } catch (_) {}
    return {
      childName: Data.DEFAULT_SETTINGS.childName,
      companionNames: Object.assign({}, Data.DEFAULT_SETTINGS.companionNames),
      speed: Data.DEFAULT_SETTINGS.speed,
      letterHints: Data.DEFAULT_SETTINGS.letterHints,
      bgMusic: Data.DEFAULT_SETTINGS.bgMusic,
    };
  }

  function saveSettings() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (_) {}
  }

  function getCompanionDisplayName(id) {
    if (id === 'team') return 'كل الفريق';
    if (id === 'baraa') return settings.childName || 'براء';
    return (settings.companionNames && settings.companionNames[id]) || (Data.COMPANIONS[id] ? Data.COMPANIONS[id].defaultName : id);
  }

  function applyNamesToHomeUI() {
    dom.appTitle.textContent = `أبطال ${settings.childName || 'براء'}`;
    document.querySelectorAll('[data-name-for]').forEach((el) => {
      const id = el.getAttribute('data-name-for');
      el.textContent = getCompanionDisplayName(id);
    });
  }

  function renderStaticAvatars() {
    dom.homeBaraaAvatar.innerHTML = Chars.getCharacterSVG('baraa', { wave: true });
    document.querySelectorAll('.buddy-avatar[data-avatar]').forEach((el) => {
      const id = el.getAttribute('data-avatar');
      el.innerHTML = Chars.getCharacterSVG(id);
    });

    // Populate Animals & Fruits mode card with crisp SVG trio
    dom.modeArtAnimals.classList.add('mode-animals-art');
    dom.modeArtAnimals.innerHTML = `
      <span class="mode-art-icon">${Data.ICONS.rabbit}</span>
      <span class="mode-art-icon center-big">${Data.ICONS.lion}</span>
      <span class="mode-art-icon">${Data.ICONS.apple}</span>
    `;
  }

  function renderCompanionStage(activeId) {
    const id = activeId === 'team' ? 'khoukha' : (activeId || 'khoukha');
    dom.companionAvatar.innerHTML = Chars.getCharacterSVG(id, { wave: true });
    dom.companionNameTag.textContent = getCompanionDisplayName(id);

    const tagColors = { khoukha: '#ec4899', omar: '#0d9488', anas: '#ea580c' };
    dom.companionNameTag.style.borderColor = tagColors[id] || '#38bdf8';

    // Show cute cheering teammates peeking behind when "كل الفريق" is selected
    if (selectedBuddy === 'team') {
      const others = ['khoukha', 'omar', 'anas'].filter((c) => c !== id);
      dom.companionMates.innerHTML = others
        .map((oid) => `<div class="mate-mini">${Chars.getCharacterSVG(oid)}</div>`)
        .join('');
    } else {
      dom.companionMates.innerHTML = '';
    }
  }

  function spawnCompanionHearts() {
    const glyphs = ['💖', '⭐', '✨', '💛', '🌟'];
    for (let i = 0; i < 6; i++) {
      const span = document.createElement('span');
      span.className = 'floating-heart';
      span.textContent = glyphs[i % glyphs.length];
      span.style.right = (28 + Math.random() * 88) + 'px';
      span.style.bottom = (64 + Math.random() * 44) + 'px';
      span.style.setProperty('--hx', (Math.random() - 0.5) * 60 + 'px');
      span.style.setProperty('--hx2', (Math.random() - 0.5) * 100 + 'px');
      dom.companionHearts.appendChild(span);
      global.setTimeout(() => span.remove(), 1300);
    }
  }

  function handleCompanionAction(payload) {
    if (!payload) return;
    if (payload.companionId) {
      renderCompanionStage(payload.companionId);
    }

    if (payload.state) {
      dom.companionStage.classList.remove('state-idle', 'state-cheer', 'state-wave', 'state-gift');
      dom.companionStage.classList.add('state-' + payload.state);
      if (compStateTimer) global.clearTimeout(compStateTimer);
      compStateTimer = global.setTimeout(() => {
        dom.companionStage.classList.remove('state-cheer', 'state-wave', 'state-gift');
        dom.companionStage.classList.add('state-idle');
      }, payload.duration || 1600);
    }

    if (payload.bubble) {
      dom.companionBubble.textContent = payload.bubble;
      dom.companionBubble.classList.add('visible');
      if (bubbleTimer) global.clearTimeout(bubbleTimer);
      bubbleTimer = global.setTimeout(() => {
        dom.companionBubble.classList.remove('visible');
      }, payload.duration || 2100);
    }

    if (payload.hearts) {
      spawnCompanionHearts();
    }
  }

  function handlePraise(info) {
    if (!info) return;
    dom.praiseAvatar.innerHTML = Chars.getCharacterSVG(info.charId || 'baraa', { wave: true });
    dom.praiseEmoji.textContent = info.emoji || '⭐';
    dom.praiseText.textContent = info.text || '';
    dom.praiseBanner.classList.toggle('upgrade', !!info.isUpgrade);
    dom.praiseBanner.classList.add('visible');
    dom.praiseBanner.setAttribute('aria-hidden', 'false');

    if (praiseTimer) global.clearTimeout(praiseTimer);
    praiseTimer = global.setTimeout(() => {
      dom.praiseBanner.classList.remove('visible');
      dom.praiseBanner.setAttribute('aria-hidden', 'true');
    }, info.duration || 2000);
  }

  function updateHUD(state) {
    if (!state) return;
    dom.scoreCount.textContent = String(state.correctHits || 0);

    const w = Data.getWeaponForHits(state.correctHits || 0);
    dom.weaponBadge.textContent = w.name;
    dom.weaponBadge.className = 'weapon-badge lv' + w.level;

    // Show 3 stars progressing inside each tier; keep all 3 golden during rainbow celebrations
    const hits = state.correctHits || 0;
    const filled = hits > 0 && hits % 3 === 0 ? 3 : hits % 3;
    dom.powerStars.forEach((star, idx) => {
      star.classList.toggle('filled', idx < filled);
    });
  }

  function getCompanionTargetPoint() {
    const rect = dom.companionStage.getBoundingClientRect();
    if (!rect.width) return { x: global.innerWidth - 110, y: global.innerHeight - 105 };
    return {
      x: rect.left + rect.width * 0.5,
      y: rect.top + rect.height * 0.54,
    };
  }

  function showScreen(name) {
    dom.homeScreen.classList.toggle('active', name === 'home');
    dom.gameScreen.classList.toggle('active', name === 'game');
  }

  function startMode(modeId) {
    Audio.unlock();
    Audio.playButtonTap();
    showScreen('game');
    dom.praiseBanner.classList.remove('visible');
    dom.companionBubble.classList.remove('visible');
    renderCompanionStage(selectedBuddy);

    // Lock orientation cleanly on supported Android Chrome fullscreen
    try {
      if (screen.orientation && typeof screen.orientation.lock === 'function') {
        screen.orientation.lock('landscape').catch(() => {});
      }
    } catch (_) {}

    Game.start(modeId, selectedBuddy);
  }

  function returnHome() {
    Audio.unlock();
    Audio.playButtonTap();
    Game.stop();
    dom.praiseBanner.classList.remove('visible');
    showScreen('home');
  }

  function playWelcomeOnce() {
    if (welcomePlayed) return;
    welcomePlayed = true;
    Audio.unlock();
    Audio.speakClip('welcome');
  }

  // ===== 3-Second Press-and-Hold Parent Gear Control =====
  function resetGearHold() {
    holdActive = false;
    dom.parentGearBtn.classList.remove('holding');
    if (holdRaf) {
      cancelAnimationFrame(holdRaf);
      holdRaf = null;
    }
    dom.gearRingFill.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
  }

  function tickGearHold(now) {
    if (!holdActive) return;
    const elapsed = now - holdStart;
    const ratio = Math.min(1, elapsed / HOLD_DURATION_MS);
    dom.gearRingFill.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));

    if (elapsed >= HOLD_DURATION_MS) {
      resetGearHold();
      openParentModal();
      return;
    }
    holdRaf = requestAnimationFrame(tickGearHold);
  }

  function onGearPointerDown(evt) {
    evt.preventDefault();
    evt.stopPropagation();
    Audio.unlock();
    holdActive = true;
    holdStart = performance.now();
    dom.parentGearBtn.classList.add('holding');
    if (holdRaf) cancelAnimationFrame(holdRaf);
    holdRaf = requestAnimationFrame(tickGearHold);
  }

  function openParentModal() {
    dom.childNameInput.value = settings.childName || 'براء';
    dom.khoukhaNameInput.value = (settings.companionNames && settings.companionNames.khoukha) || 'خوخة';
    dom.omarNameInput.value = (settings.companionNames && settings.companionNames.omar) || 'عمر';
    dom.anasNameInput.value = (settings.companionNames && settings.companionNames.anas) || 'أنس';
    tempSpeed = settings.speed || 'medium';
    dom.speedButtons.forEach((b) => b.classList.toggle('active', b.dataset.speed === tempSpeed));
    dom.letterHintsToggle.checked = settings.letterHints !== false;
    dom.bgMusicToggle.checked = settings.bgMusic !== false;
    dom.parentModal.hidden = false;
  }

  function closeParentModal() {
    dom.parentModal.hidden = true;
  }

  function applySavedParentSettings() {
    settings.childName = dom.childNameInput.value.trim() || 'براء';
    settings.companionNames = {
      khoukha: dom.khoukhaNameInput.value.trim() || 'خوخة',
      omar: dom.omarNameInput.value.trim() || 'عمر',
      anas: dom.anasNameInput.value.trim() || 'أنس',
    };
    settings.speed = tempSpeed || 'medium';
    settings.letterHints = !!dom.letterHintsToggle.checked;
    settings.bgMusic = !!dom.bgMusicToggle.checked;

    saveSettings();
    Audio.setBgMusic(settings.bgMusic);
    applyNamesToHomeUI();
    renderCompanionStage(Game.getState().activeRoundCompanion || selectedBuddy);
    Audio.playButtonTap();
    closeParentModal();
  }

  function resetParentDefaults() {
    settings = {
      childName: Data.DEFAULT_SETTINGS.childName,
      companionNames: Object.assign({}, Data.DEFAULT_SETTINGS.companionNames),
      speed: Data.DEFAULT_SETTINGS.speed,
      letterHints: Data.DEFAULT_SETTINGS.letterHints,
      bgMusic: Data.DEFAULT_SETTINGS.bgMusic,
    };
    saveSettings();
    Audio.setBgMusic(settings.bgMusic);
    applyNamesToHomeUI();
    openParentModal();
  }

  function bindEvents() {
    // Prevent pinch zoom, double-tap zoom, text selection, context menu (4-year-old proof!)
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
    document.addEventListener('gesturechange', (e) => e.preventDefault(), { passive: false });
    document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
    document.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches.length > 1) e.preventDefault();
    }, { passive: false });

    // Unlock audio + play welcome greeting seamlessly on first tap
    document.addEventListener('pointerdown', () => {
      Audio.unlock();
      if (!welcomePlayed && dom.homeScreen.classList.contains('active')) {
        playWelcomeOnce();
      }
    }, { once: true });

    // Live eye tracking for companion & home Baraa avatar
    document.addEventListener('pointermove', (e) => {
      if (dom.gameScreen.classList.contains('active')) {
        Chars.updateCompanionEyes(dom.companionAvatar, e.clientX, e.clientY);
      } else {
        Chars.updateCompanionEyes(dom.homeBaraaAvatar, e.clientX, e.clientY);
      }
    });

    // Welcome speaker button
    dom.welcomeSpeakBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      Audio.unlock();
      welcomePlayed = true;
      Audio.speakClip('welcome');
    });

    // Buddy selector pills
    dom.buddyPills.forEach((pill) => {
      pill.addEventListener('click', (e) => {
        e.stopPropagation();
        Audio.unlock();
        Audio.playButtonTap();
        selectedBuddy = pill.dataset.buddy || 'team';
        dom.buddyPills.forEach((p) => {
          const isSel = p === pill;
          p.classList.toggle('selected', isSel);
          p.setAttribute('aria-checked', isSel ? 'true' : 'false');
        });
        Game.setBuddy(selectedBuddy);
        // Quick playful greeting cue
        if (selectedBuddy !== 'team') {
          welcomePlayed = true;
          Audio.speakClip('praise_' + selectedBuddy);
        }
      });
    });

    // Mode Cards
    dom.modeCards.forEach((card) => {
      card.addEventListener('click', () => {
        welcomePlayed = true;
        startMode(card.dataset.mode);
      });
    });

    // HUD buttons
    dom.homeBtn.addEventListener('click', returnHome);
    dom.replayPromptBtn.addEventListener('click', () => {
      Audio.unlock();
      Audio.playButtonTap();
      Audio.replayLastPrompt();
    });

    // Parent 3-second hold button
    dom.parentGearBtn.addEventListener('pointerdown', onGearPointerDown);
    dom.parentGearBtn.addEventListener('pointerup', resetGearHold);
    dom.parentGearBtn.addEventListener('pointercancel', resetGearHold);
    dom.parentGearBtn.addEventListener('pointerleave', resetGearHold);

    // Parent modal controls
    dom.parentCloseX.addEventListener('click', closeParentModal);
    dom.speedButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        tempSpeed = btn.dataset.speed;
        dom.speedButtons.forEach((b) => b.classList.toggle('active', b === btn));
      });
    });
    dom.testAudioBtn.addEventListener('click', () => Audio.testAudio());
    dom.resetDefaultsBtn.addEventListener('click', resetParentDefaults);
    dom.saveSettingsBtn.addEventListener('click', applySavedParentSettings);
    dom.parentModal.addEventListener('click', (e) => {
      if (e.target === dom.parentModal) closeParentModal();
    });
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      global.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }

  async function init() {
    cacheDom();
    dom.gearRingFill.style.strokeDasharray = String(RING_CIRCUMFERENCE);
    dom.gearRingFill.style.strokeDashoffset = String(RING_CIRCUMFERENCE);

    renderStaticAvatars();
    applyNamesToHomeUI();
    renderCompanionStage(selectedBuddy);

    await Audio.init(() => settings);

    Game.init(dom.canvas, {
      getSettings: () => settings,
      getCompanionTargetPoint,
      onStateChange: updateHUD,
      onPraise: handlePraise,
      onCompanionAction: handleCompanionAction,
      onEyeTrack: (x, y) => Chars.updateCompanionEyes(dom.companionAvatar, x, y),
      onPromptChange: (info) => {
        dom.promptChipText.textContent = info.text || '';
        renderCompanionStage(info.companionId);
      },
    });

    bindEvents();
    registerServiceWorker();

    // Gentle attempt to auto-speak welcome if browser allows it
    global.setTimeout(() => {
      if (!welcomePlayed && dom.homeScreen.classList.contains('active')) {
        Audio.speakClip('welcome').then((ok) => {
          if (ok) welcomePlayed = true;
        });
      }
    }, 350);

    // Lightweight inspection handle for verification
    global.__baraaApp = {
      getState: () => Game.getState(),
      getBalloonCenters: () => Game.getBalloonCenters(),
      getSettings: () => Object.assign({}, settings),
      startMode,
      returnHome,
      spawnRound: (id) => Game.spawnRound(id),
      getAudioCount: () => Audio.getManifestCount(),
      isParentModalOpen: () => !dom.parentModal.hidden,
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
