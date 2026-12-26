/**
 * Custom cartoon SVG character avatars for Baraa, Khoukha, Omar, and Anas.
 * Supports idle/cheer/wave/gift animation classes, live eye-tracking,
 * and safe UTF-8 SVG-to-Image rasterization caching for Canvas 2D rendering.
 */
(function (global) {
  'use strict';

  const imageCache = new Map();

  function starPath(cx, cy, outerR, innerR, points) {
    const p = points || 5;
    let d = '';
    for (let i = 0; i < p * 2; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / p;
      const r = i % 2 === 0 ? outerR : innerR;
      const x = (cx + Math.cos(a) * r).toFixed(1);
      const y = (cy + Math.sin(a) * r).toFixed(1);
      d += (i === 0 ? 'M' : 'L') + x + ' ' + y + ' ';
    }
    return d + 'Z';
  }

  function eyesBlock(leftX, rightX, eyeY, irisColor) {
    return `
      <g class="char-eyes">
        <g transform="translate(${leftX}, ${eyeY})">
          <ellipse cx="0" cy="0" rx="9.5" ry="10.8" fill="#FFFFFF" stroke="#3D2618" stroke-width="2.4"/>
          <g class="pupil-left">
            <circle cx="0" cy="0.6" r="5.7" fill="${irisColor}"/>
            <circle cx="0" cy="0.6" r="3.1" fill="#18120F"/>
            <circle cx="-2.1" cy="-2.2" r="2.1" fill="#FFFFFF"/>
            <circle cx="1.8" cy="2.1" r="1.0" fill="#FFFFFF"/>
          </g>
        </g>
        <g transform="translate(${rightX}, ${eyeY})">
          <ellipse cx="0" cy="0" rx="9.5" ry="10.8" fill="#FFFFFF" stroke="#3D2618" stroke-width="2.4"/>
          <g class="pupil-right">
            <circle cx="0" cy="0.6" r="5.7" fill="${irisColor}"/>
            <circle cx="0" cy="0.6" r="3.1" fill="#18120F"/>
            <circle cx="-2.1" cy="-2.2" r="2.1" fill="#FFFFFF"/>
            <circle cx="1.8" cy="2.1" r="1.0" fill="#FFFFFF"/>
          </g>
        </g>
      </g>
    `;
  }

  function smileBlock(cx, cy, width, open) {
    const hw = width / 2;
    if (open) {
      return `
        <g class="char-mouth">
          <path d="M ${cx - hw} ${cy} Q ${cx} ${cy + width * 0.72} ${cx + hw} ${cy} Z" fill="#C2364B" stroke="#6E1B28" stroke-width="2.3" stroke-linejoin="round"/>
          <path d="M ${cx - hw + 2.5} ${cy + 1.2} L ${cx + hw - 2.5} ${cy + 1.2} Q ${cx} ${cy + 7.5} ${cx - hw + 2.5} ${cy + 1.2} Z" fill="#FFFFFF"/>
          <ellipse cx="${cx}" cy="${cy + width * 0.25}" rx="${hw * 0.42}" ry="${hw * 0.22}" fill="#FF849D"/>
        </g>
      `;
    }
    return `
      <path class="char-mouth" d="M ${cx - hw} ${cy} Q ${cx} ${cy + width * 0.56} ${cx + hw} ${cy}" fill="none" stroke="#6E1B28" stroke-width="3.2" stroke-linecap="round"/>
    `;
  }

  function baraaSVG(opts) {
    const showWave = opts && opts.wave;
    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 156" class="char-svg char-baraa" aria-label="براء">
        <defs>
          <linearGradient id="bCape" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#F87171"/>
            <stop offset="100%" stop-color="#DC2626"/>
          </linearGradient>
          <linearGradient id="bCap" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#60A5FA"/>
            <stop offset="100%" stop-color="#2563EB"/>
          </linearGradient>
        </defs>
        <g class="char-body-bob">
          <!-- Hero cape -->
          <path d="M36 105 L24 148 L116 148 L104 105 Z" fill="url(#bCape)" stroke="#991B1B" stroke-width="3" stroke-linejoin="round"/>
          <!-- Waving hand if enabled -->
          <g class="char-arm-wave" ${showWave ? '' : 'opacity="0.96"'}>
            <path d="M34 114 Q14 102 18 82" fill="none" stroke="#2563EB" stroke-width="14" stroke-linecap="round"/>
            <circle cx="19" cy="79" r="9.5" fill="#FDD3A8" stroke="#A86E44" stroke-width="2.4"/>
          </g>
          <g class="char-arm-right">
            <path d="M106 114 Q124 110 120 96" fill="none" stroke="#2563EB" stroke-width="14" stroke-linecap="round"/>
            <circle cx="119" cy="94" r="9" fill="#FDD3A8" stroke="#A86E44" stroke-width="2.4"/>
          </g>
          <!-- Shirt / Torso -->
          <path d="M37 110 C37 97, 103 97, 103 110 L108 150 L32 150 Z" fill="#2563EB" stroke="#1E3A8A" stroke-width="3" stroke-linejoin="round"/>
          <path d="${starPath(70, 128, 12.5, 5.6)}" fill="#FACC15" stroke="#B45309" stroke-width="2"/>
          <!-- Neck -->
          <rect x="61" y="92" width="18" height="16" rx="7" fill="#F6C698" stroke="#A86E44" stroke-width="2.4"/>
          <!-- Ears -->
          <circle cx="31" cy="69" r="9" fill="#F6C698" stroke="#A86E44" stroke-width="2.4"/>
          <circle cx="109" cy="69" r="9" fill="#F6C698" stroke="#A86E44" stroke-width="2.4"/>
          <circle cx="32" cy="69" r="4" fill="#E6A178"/>
          <circle cx="108" cy="69" r="4" fill="#E6A178"/>
          <!-- Head -->
          <ellipse cx="70" cy="64" rx="39" ry="36" fill="#FDD3A8" stroke="#A86E44" stroke-width="3"/>
          <!-- Soft side hair tufts -->
          <ellipse cx="36" cy="54" rx="8" ry="12" fill="#4A2C1D"/>
          <ellipse cx="104" cy="54" rx="8" ry="12" fill="#4A2C1D"/>
          <!-- Cute hero star cap -->
          <path d="M31 48 C30 16, 110 16, 109 48 Z" fill="url(#bCap)" stroke="#1E3A8A" stroke-width="3" stroke-linejoin="round"/>
          <circle cx="70" cy="18" r="5" fill="#FACC15" stroke="#B45309" stroke-width="2"/>
          <!-- Cap brim -->
          <path d="M26 49 Q70 36 114 49 Q70 59 26 49 Z" fill="#1D4ED8" stroke="#1E3A8A" stroke-width="2.8" stroke-linejoin="round"/>
          <!-- White front emblem + golden star -->
          <circle cx="70" cy="34" r="10.5" fill="#FFFFFF" stroke="#1E3A8A" stroke-width="2"/>
          <path d="${starPath(70, 34, 7.6, 3.4)}" fill="#FACC15" stroke="#B45309" stroke-width="1.3"/>
          <!-- Brows -->
          <path d="M47 54 Q54 49 61 54" fill="none" stroke="#4A2C1D" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M79 54 Q86 49 93 54" fill="none" stroke="#4A2C1D" stroke-width="2.8" stroke-linecap="round"/>
          ${eyesBlock(54, 86, 66, '#4A2C1D')}
          <!-- Rosy cheeks -->
          <ellipse cx="43" cy="77" rx="7.5" ry="4.5" fill="#FF7B93" opacity="0.52"/>
          <ellipse cx="97" cy="77" rx="7.5" ry="4.5" fill="#FF7B93" opacity="0.52"/>
          <!-- Nose -->
          <path d="M67 73 Q70 77 73 73" fill="none" stroke="#B8764C" stroke-width="2.2" stroke-linecap="round"/>
          ${smileBlock(70, 79, 28, true)}
        </g>
      </svg>
    `;
  }

  function khoukhaSVG() {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 156" class="char-svg char-khoukha" aria-label="خوخة">
        <defs>
          <linearGradient id="kDress" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#F472B6"/>
            <stop offset="100%" stop-color="#DB2777"/>
          </linearGradient>
        </defs>
        <g class="char-body-bob">
          <!-- Back hair volume -->
          <path d="M22 68 C18 22, 122 22, 118 68 C120 96, 112 114, 96 116 L44 116 C28 114, 20 96, 22 68 Z" fill="#5B3422" stroke="#3B2014" stroke-width="3"/>
          <!-- Pigtail puffs -->
          <circle cx="22" cy="64" r="14" fill="#5B3422" stroke="#3B2014" stroke-width="2.6"/>
          <circle cx="118" cy="64" r="14" fill="#5B3422" stroke="#3B2014" stroke-width="2.6"/>
          <!-- Hair ties -->
          <circle cx="33" cy="59" r="5" fill="#FB7185" stroke="#9F1239" stroke-width="1.8"/>
          <circle cx="107" cy="59" r="5" fill="#FB7185" stroke="#9F1239" stroke-width="1.8"/>
          <!-- Arms -->
          <g class="char-arm-wave">
            <path d="M35 116 Q16 104 20 84" fill="none" stroke="#EC4899" stroke-width="13" stroke-linecap="round"/>
            <circle cx="20" cy="81" r="8.8" fill="#FDD5B1" stroke="#A86E44" stroke-width="2.3"/>
          </g>
          <g class="char-arm-right">
            <path d="M105 116 Q124 104 120 84" fill="none" stroke="#EC4899" stroke-width="13" stroke-linecap="round"/>
            <circle cx="120" cy="81" r="8.8" fill="#FDD5B1" stroke="#A86E44" stroke-width="2.3"/>
          </g>
          <!-- Cheerful dress/tunic -->
          <path d="M38 110 C38 98, 102 98, 102 110 L112 150 L28 150 Z" fill="url(#kDress)" stroke="#9D174D" stroke-width="3" stroke-linejoin="round"/>
          <!-- White cute collar -->
          <path d="M52 104 Q70 120 88 104 L82 99 Q70 110 58 99 Z" fill="#FFFFFF" stroke="#9D174D" stroke-width="2"/>
          <!-- Tiny heart emblem -->
          <path d="M70 135 C63 129, 60 123, 65 120 C67.5 118.5, 69.5 120, 70 122 C70.5 120, 72.5 118.5, 75 120 C80 123, 77 129, 70 135 Z" fill="#FDE047" stroke="#B45309" stroke-width="1.5"/>
          <!-- Neck -->
          <rect x="61" y="91" width="18" height="16" rx="7" fill="#F6C698" stroke="#A86E44" stroke-width="2.4"/>
          <!-- Head -->
          <ellipse cx="70" cy="64" rx="38" ry="35.5" fill="#FDD5B1" stroke="#A86E44" stroke-width="3"/>
          <!-- Cute bangs -->
          <path d="M33 56 C38 28, 102 28, 107 56 Q92 42 78 52 Q66 40 52 51 Q41 44 33 56 Z" fill="#5B3422" stroke="#3B2014" stroke-width="2.6" stroke-linejoin="round"/>
          <!-- Big cheerful pink hair bow/ribbon -->
          <g transform="translate(70, 22) rotate(-6)">
            <path d="M-4 0 C-18 -16, -30 -4, -22 10 C-16 18, -6 10, -4 4 Z" fill="#FF4D8D" stroke="#9F1239" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M4 0 C18 -16, 30 -4, 22 10 C16 18, 6 10, 4 4 Z" fill="#FF4D8D" stroke="#9F1239" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M-5 6 L-12 22 L-4 17 L0 22 L4 17 L12 22 L5 6 Z" fill="#FB7185" stroke="#9F1239" stroke-width="2"/>
            <circle cx="0" cy="2" r="7.5" fill="#FDE047" stroke="#9F1239" stroke-width="2.4"/>
          </g>
          <!-- Eyelashes -->
          <path d="M46 60 L42 56 M49 58 L47 53" stroke="#3B2014" stroke-width="2" stroke-linecap="round"/>
          <path d="M94 60 L98 56 M91 58 L93 53" stroke="#3B2014" stroke-width="2" stroke-linecap="round"/>
          ${eyesBlock(54, 86, 66, '#5B3422')}
          <!-- Rosy cheeks -->
          <ellipse cx="43" cy="77" rx="8" ry="4.6" fill="#FF6B8A" opacity="0.58"/>
          <ellipse cx="97" cy="77" rx="8" ry="4.6" fill="#FF6B8A" opacity="0.58"/>
          <!-- Nose -->
          <path d="M67.5 73 Q70 76.5 72.5 73" fill="none" stroke="#B8764C" stroke-width="2.1" stroke-linecap="round"/>
          ${smileBlock(70, 79, 26, true)}
        </g>
      </svg>
    `;
  }

  function omarSVG() {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 156" class="char-svg char-omar" aria-label="عمر">
        <defs>
          <linearGradient id="oShirt" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2DD4BF"/>
            <stop offset="100%" stop-color="#0D9488"/>
          </linearGradient>
        </defs>
        <g class="char-body-bob">
          <!-- Arms -->
          <g class="char-arm-wave">
            <path d="M34 114 Q15 102 18 82" fill="none" stroke="#0D9488" stroke-width="14" stroke-linecap="round"/>
            <circle cx="19" cy="79" r="9.2" fill="#F9CBA0" stroke="#9B643D" stroke-width="2.4"/>
          </g>
          <g class="char-arm-right">
            <path d="M106 114 Q124 108 122 92" fill="none" stroke="#0D9488" stroke-width="14" stroke-linecap="round"/>
            <circle cx="122" cy="90" r="9" fill="#F9CBA0" stroke="#9B643D" stroke-width="2.4"/>
          </g>
          <!-- Sporty tee -->
          <path d="M34 109 C34 95, 106 95, 106 109 L111 150 L29 150 Z" fill="url(#oShirt)" stroke="#115E59" stroke-width="3" stroke-linejoin="round"/>
          <!-- Navy chest stripe -->
          <rect x="33" y="121" width="74" height="10" rx="4" fill="#1E3A8A"/>
          <path d="M72 114 L63 128 L71 128 L68 140 L79 124 L71 124 Z" fill="#FACC15" stroke="#B45309" stroke-width="1.6" stroke-linejoin="round"/>
          <!-- Neck -->
          <rect x="61" y="90" width="18" height="17" rx="7" fill="#F2BC8D" stroke="#9B643D" stroke-width="2.4"/>
          <!-- Ears -->
          <circle cx="30" cy="67" r="9" fill="#F2BC8D" stroke="#9B643D" stroke-width="2.4"/>
          <circle cx="110" cy="67" r="9" fill="#F2BC8D" stroke="#9B643D" stroke-width="2.4"/>
          <!-- Head -->
          <ellipse cx="70" cy="63" rx="39" ry="37" fill="#F9CBA0" stroke="#9B643D" stroke-width="3"/>
          <!-- Cool spiky hair -->
          <path d="M30 56 C27 32, 42 18, 54 22 L62 8 L73 20 L86 10 L92 24 C106 24, 113 38, 110 56 Q100 38 86 43 Q74 30 60 42 Q44 36 30 56 Z" fill="#2E1C13" stroke="#1B100A" stroke-width="2.8" stroke-linejoin="round"/>
          <!-- Cool energetic brows -->
          <path d="M46 53 Q54 47 62 52" fill="none" stroke="#2E1C13" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M78 52 Q86 47 94 53" fill="none" stroke="#2E1C13" stroke-width="3.2" stroke-linecap="round"/>
          ${eyesBlock(54, 86, 65, '#3E2723')}
          <!-- Rosy cheeks -->
          <ellipse cx="43" cy="77" rx="7" ry="4" fill="#FF8599" opacity="0.44"/>
          <ellipse cx="97" cy="77" rx="7" ry="4" fill="#FF8599" opacity="0.44"/>
          <!-- Nose -->
          <path d="M67 72 Q70 76 73 72" fill="none" stroke="#A66A43" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Confident energetic grin -->
          <path class="char-mouth" d="M52 79 Q70 96 88 78 L86 78 Q70 81 54 79 Z" fill="#FFFFFF" stroke="#6E1B28" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M54 83 Q70 96 86 83" fill="none" stroke="#C2364B" stroke-width="3" stroke-linecap="round"/>
        </g>
      </svg>
    `;
  }

  function anasSVG() {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 156" class="char-svg char-anas" aria-label="أنس">
        <defs>
          <linearGradient id="aShirt" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FB923C"/>
            <stop offset="100%" stop-color="#EA580C"/>
          </linearGradient>
        </defs>
        <g class="char-body-bob">
          <!-- Arms -->
          <g class="char-arm-wave">
            <path d="M35 115 Q16 102 19 82" fill="none" stroke="#EA580C" stroke-width="13.5" stroke-linecap="round"/>
            <circle cx="19" cy="79" r="9" fill="#FDD7B2" stroke="#A86E44" stroke-width="2.4"/>
          </g>
          <g class="char-arm-right">
            <path d="M105 115 Q123 108 121 92" fill="none" stroke="#EA580C" stroke-width="13.5" stroke-linecap="round"/>
            <circle cx="121" cy="90" r="9" fill="#FDD7B2" stroke="#A86E44" stroke-width="2.4"/>
          </g>
          <!-- Playful star t-shirt -->
          <path d="M36 110 C36 96, 104 96, 104 110 L109 150 L31 150 Z" fill="url(#aShirt)" stroke="#9A3412" stroke-width="3" stroke-linejoin="round"/>
          <!-- Shirt collar -->
          <path d="M54 102 Q70 113 86 102" fill="none" stroke="#FEF08A" stroke-width="4" stroke-linecap="round"/>
          <!-- Big playful golden star on tee -->
          <path d="${starPath(70, 129, 15, 6.8)}" fill="#FDE047" stroke="#9A3412" stroke-width="2"/>
          <!-- Neck -->
          <rect x="61" y="92" width="18" height="15" rx="7" fill="#F6C698" stroke="#A86E44" stroke-width="2.4"/>
          <!-- Ears -->
          <circle cx="31" cy="69" r="9" fill="#F6C698" stroke="#A86E44" stroke-width="2.4"/>
          <circle cx="109" cy="69" r="9" fill="#F6C698" stroke="#A86E44" stroke-width="2.4"/>
          <!-- Head -->
          <ellipse cx="70" cy="64" rx="38.5" ry="36" fill="#FDD7B2" stroke="#A86E44" stroke-width="3"/>
          <!-- Playful curly brown hair -->
          <g fill="#5C3A21" stroke="#361F10" stroke-width="2.6">
            <circle cx="42" cy="40" r="14"/>
            <circle cx="58" cy="29" r="15"/>
            <circle cx="76" cy="26" r="16"/>
            <circle cx="94" cy="34" r="14"/>
            <circle cx="104" cy="48" r="11"/>
            <circle cx="35" cy="52" r="10"/>
          </g>
          <!-- Fill hair inner edge cleanly so outline looks lush -->
          <path d="M35 49 C40 24, 98 20, 105 49 Q90 38 74 44 Q56 36 35 49 Z" fill="#5C3A21"/>
          <!-- Brows -->
          <path d="M47 54 Q54 49 61 54" fill="none" stroke="#5C3A21" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M79 54 Q86 49 93 54" fill="none" stroke="#5C3A21" stroke-width="2.8" stroke-linecap="round"/>
          ${eyesBlock(54, 86, 66, '#4E342E')}
          <!-- Rosy cheeks -->
          <ellipse cx="43" cy="78" rx="7.5" ry="4.5" fill="#FF7B93" opacity="0.52"/>
          <ellipse cx="97" cy="78" rx="7.5" ry="4.5" fill="#FF7B93" opacity="0.52"/>
          <!-- Nose -->
          <path d="M67 73 Q70 76.5 73 73" fill="none" stroke="#B8764C" stroke-width="2.2" stroke-linecap="round"/>
          ${smileBlock(70, 79, 28, true)}
        </g>
      </svg>
    `;
  }

  function teamMiniSVG() {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 96" class="char-svg char-team" aria-label="كل الفريق">
        <g transform="translate(0, 10) scale(0.56)">
          <circle cx="62" cy="56" r="46" fill="#FCE7F3" stroke="#EC4899" stroke-width="6"/>
          <g transform="translate(-8, -8)">${khoukhaSVG().replace(/<\/?svg[^>]*>/g, '')}</g>
        </g>
        <g transform="translate(52, 2) scale(0.60)">
          <circle cx="66" cy="56" r="46" fill="#CCFBF1" stroke="#0D9488" stroke-width="6"/>
          <g transform="translate(-4, -8)">${omarSVG().replace(/<\/?svg[^>]*>/g, '')}</g>
        </g>
        <g transform="translate(104, 10) scale(0.56)">
          <circle cx="64" cy="56" r="46" fill="#FFEDD5" stroke="#EA580C" stroke-width="6"/>
          <g transform="translate(-6, -8)">${anasSVG().replace(/<\/?svg[^>]*>/g, '')}</g>
        </g>
      </svg>
    `;
  }

  function getCharacterSVG(id, options) {
    switch (id) {
      case 'baraa':
        return baraaSVG(options);
      case 'khoukha':
        return khoukhaSVG(options);
      case 'omar':
        return omarSVG(options);
      case 'anas':
        return anasSVG(options);
      case 'team':
        return teamMiniSVG();
      default:
        return baraaSVG(options);
    }
  }

  function updateCompanionEyes(containerEl, targetX, targetY) {
    if (!containerEl) return;
    const rect = containerEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.44;
    const dx = targetX - cx;
    const dy = targetY - cy;
    const dist = Math.hypot(dx, dy) || 1;
    const maxOffset = 3.1;
    const ox = (dx / dist) * Math.min(maxOffset, dist * 0.015);
    const oy = (dy / dist) * Math.min(maxOffset, dist * 0.015);

    const pupils = containerEl.querySelectorAll('.pupil-left, .pupil-right');
    pupils.forEach((p) => {
      p.setAttribute('transform', `translate(${ox.toFixed(2)}, ${oy.toFixed(2)})`);
    });
  }

  function svgToImage(svgString) {
    if (!svgString) return null;
    const existing = imageCache.get(svgString);
    if (existing) return existing;

    const img = new Image();
    img.decoding = 'async';
    const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString.trim());
    const entry = { img, loaded: false, failed: false };
    img.onload = () => {
      entry.loaded = true;
    };
    img.onerror = () => {
      entry.failed = true;
    };
    img.src = url;
    imageCache.set(svgString, entry);
    return entry;
  }

  function preloadCharacterImages() {
    ['baraa', 'khoukha', 'omar', 'anas'].forEach((id) => {
      svgToImage(getCharacterSVG(id, { wave: true }));
    });
  }

  global.BaraaChars = {
    getCharacterSVG,
    updateCompanionEyes,
    svgToImage,
    preloadCharacterImages,
  };
})(window);
