/**
 * Game data, SVG target illustrations, Arabic educational sets, companions,
 * weapons, and praise metadata for أبطال براء (Baraa's Heroes).
 */
(function (global) {
  'use strict';

  const DEFAULT_SETTINGS = {
    childName: 'براء',
    companionNames: {
      khoukha: 'خوخة',
      omar: 'عمر',
      anas: 'أنس',
    },
    speed: 'medium', // 'slow' | 'medium' | 'fast'
    letterHints: true,
    bgMusic: true,
  };

  const SPEED_CONFIG = {
    slow: 0.52,
    medium: 1.0,
    fast: 1.52,
  };

  const WEAPONS = [
    {
      level: 1,
      minHits: 0,
      name: 'مسدس الفقاعات',
      shortName: 'فقاعات',
      badgeColor: '#38BDF8',
      upgradeClip: null,
      upgradeBanner: null,
    },
    {
      level: 2,
      minHits: 3,
      name: 'مسدس النجوم الثنائي',
      shortName: 'نجوم ثنائي',
      badgeColor: '#F59E0B',
      upgradeClip: 'upgrade_stars',
      upgradeBanner: 'واااو! المسدس كِبر وبقى أقوى بكتير! ⭐✨',
    },
    {
      level: 3,
      minHits: 6,
      name: 'مدفع قوس قزح العملاق',
      shortName: 'قوس قزح',
      badgeColor: '#EC4899',
      upgradeClip: 'upgrade_rainbow',
      upgradeBanner: 'واااو! مدفع قوس قزح العملاق بقى جاهز يا بطل! 🌈🚀',
    },
  ];

  const COMPANIONS = {
    khoukha: {
      id: 'khoukha',
      defaultName: 'خوخة',
      diacName: 'خوخة',
      color: '#EC4899',
      bg: '#FCE7F3',
      praiseClip: 'praise_khoukha',
      helpVerb: 'عايزة',
      giftThanks: 'شكراً يا بطل! 💖',
      encourage: 'جرب تاني يا قمر!',
    },
    omar: {
      id: 'omar',
      defaultName: 'عمر',
      diacName: 'عمر',
      color: '#0D9488',
      bg: '#CCFBF1',
      praiseClip: 'praise_omar',
      helpVerb: 'بيدوّر على',
      giftThanks: 'يا عيني عليك يا بطل! 🌟',
      encourage: 'قريب أوي! جرب تاني!',
    },
    anas: {
      id: 'anas',
      defaultName: 'أنس',
      diacName: 'أنس',
      color: '#EA580C',
      bg: '#FFEDD5',
      praiseClip: 'praise_anas',
      helpVerb: 'بيحب',
      giftThanks: 'أحسنت يا صاحبي! 🎉',
      encourage: 'يلا ندور سوا يا براء!',
    },
    team: {
      id: 'team',
      defaultName: 'كل الفريق',
      diacName: 'كل الفريق',
      color: '#7C3AED',
      bg: '#EDE9FE',
      praiseClip: 'praise_team',
      helpVerb: '',
      giftThanks: 'بنحبك يا براء! 🎊',
      encourage: 'أنت قربت أوي يا بطل!',
    },
  };

  const PRAISE_ITEMS = [
    {
      id: 'praise_khoukha',
      companionId: 'khoukha',
      text: 'بطل يا براء! خوخة بتسقفلك!',
      emoji: '👏💖',
    },
    {
      id: 'praise_omar',
      companionId: 'omar',
      text: 'يا سلام يا قمر! عمر فخور بيك!',
      emoji: '💪🌟',
    },
    {
      id: 'praise_anas',
      companionId: 'anas',
      text: 'أحسنت يا بطل! أنس بيحييك!',
      emoji: '⭐🎉',
    },
    {
      id: 'praise_team',
      companionId: 'team',
      text: 'ممتاز يا براء! كل الفريق بيحبك!',
      emoji: '🎊❤️',
    },
    {
      id: 'praise_dad_1',
      companionId: 'baraa',
      text: 'شاطر يا براء! برافو عليك!',
      emoji: '🏆✨',
    },
  ];

  // ===== Custom Crisp Cartoon SVG Artwork (wrap helper) =====
  function wrapSvg(inner) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${inner}</svg>`;
  }

  const ICONS = {
    rabbit: wrapSvg(`
      <ellipse cx="36" cy="28" rx="10" ry="24" transform="rotate(-10 36 28)" fill="#FFFFFF" stroke="#64748B" stroke-width="3.2"/>
      <ellipse cx="36" cy="29" rx="5" ry="15" transform="rotate(-10 36 29)" fill="#FBCFE8"/>
      <ellipse cx="64" cy="28" rx="10" ry="24" transform="rotate(10 64 28)" fill="#FFFFFF" stroke="#64748B" stroke-width="3.2"/>
      <ellipse cx="64" cy="29" rx="5" ry="15" transform="rotate(10 64 29)" fill="#FBCFE8"/>
      <circle cx="50" cy="60" r="29" fill="#FFFFFF" stroke="#64748B" stroke-width="3.5"/>
      <ellipse cx="34" cy="66" rx="6" ry="4" fill="#FDA4AF" opacity="0.7"/>
      <ellipse cx="66" cy="66" rx="6" ry="4" fill="#FDA4AF" opacity="0.7"/>
      <circle cx="40" cy="55" r="5" fill="#1E293B"/>
      <circle cx="38.5" cy="53" r="1.8" fill="#FFFFFF"/>
      <circle cx="60" cy="55" r="5" fill="#1E293B"/>
      <circle cx="58.5" cy="53" r="1.8" fill="#FFFFFF"/>
      <ellipse cx="50" cy="63" rx="5" ry="3.5" fill="#F472B6"/>
      <path d="M50 66.5 Q45 73 41 69 M50 66.5 Q55 73 59 69" fill="none" stroke="#475569" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="46.5" y="70" width="7" height="6" rx="1.5" fill="#FFFFFF" stroke="#64748B" stroke-width="1.5"/>
      <line x1="25" y1="62" x2="36" y2="63" stroke="#94A3B8" stroke-width="2" stroke-linecap="round"/>
      <line x1="64" y1="63" x2="75" y2="62" stroke="#94A3B8" stroke-width="2" stroke-linecap="round"/>
    `),

    lion: wrapSvg(`
      <g fill="#D97706" stroke="#78350F" stroke-width="3">
        <circle cx="50" cy="24" r="16"/>
        <circle cx="72" cy="34" r="15"/>
        <circle cx="78" cy="56" r="15"/>
        <circle cx="68" cy="76" r="15"/>
        <circle cx="50" cy="82" r="15"/>
        <circle cx="32" cy="76" r="15"/>
        <circle cx="22" cy="56" r="15"/>
        <circle cx="28" cy="34" r="15"/>
      </g>
      <circle cx="50" cy="52" r="28" fill="#F59E0B" stroke="#78350F" stroke-width="2"/>
      <circle cx="30" cy="34" r="8" fill="#FBBF24" stroke="#78350F" stroke-width="2.6"/>
      <circle cx="70" cy="34" r="8" fill="#FBBF24" stroke="#78350F" stroke-width="2.6"/>
      <circle cx="50" cy="54" r="23" fill="#FDE68A" stroke="#B45309" stroke-width="2.2"/>
      <circle cx="40" cy="48" r="4.8" fill="#1E293B"/>
      <circle cx="38.5" cy="46.2" r="1.7" fill="#FFFFFF"/>
      <circle cx="60" cy="48" r="4.8" fill="#1E293B"/>
      <circle cx="58.5" cy="46.2" r="1.7" fill="#FFFFFF"/>
      <ellipse cx="50" cy="61" rx="11" ry="8" fill="#FEF3C7"/>
      <path d="M45 55 L55 55 L50 61 Z" fill="#78350F" stroke="#78350F" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M50 61 Q44 68 40 64 M50 61 Q56 68 60 64" fill="none" stroke="#78350F" stroke-width="2.6" stroke-linecap="round"/>
    `),

    cat: wrapSvg(`
      <polygon points="24,48 22,16 44,32" fill="#FDBA74" stroke="#9A3412" stroke-width="3.2" stroke-linejoin="round"/>
      <polygon points="28,40 27,23 39,32" fill="#FBCFE8"/>
      <polygon points="76,48 78,16 56,32" fill="#FDBA74" stroke="#9A3412" stroke-width="3.2" stroke-linejoin="round"/>
      <polygon points="72,40 73,23 61,32" fill="#FBCFE8"/>
      <ellipse cx="50" cy="57" rx="31" ry="27" fill="#FDBA74" stroke="#9A3412" stroke-width="3.4"/>
      <path d="M44 33 L46 43 M50 31 L50 42 M56 33 L54 43" stroke="#EA580C" stroke-width="3.2" stroke-linecap="round"/>
      <ellipse cx="38" cy="53" rx="6" ry="7" fill="#16A34A" stroke="#14532D" stroke-width="1.8"/>
      <ellipse cx="38" cy="53" rx="2.8" ry="5" fill="#0F172A"/>
      <circle cx="36" cy="50.5" r="1.8" fill="#FFFFFF"/>
      <ellipse cx="62" cy="53" rx="6" ry="7" fill="#16A34A" stroke="#14532D" stroke-width="1.8"/>
      <ellipse cx="62" cy="53" rx="2.8" ry="5" fill="#0F172A"/>
      <circle cx="60" cy="50.5" r="1.8" fill="#FFFFFF"/>
      <ellipse cx="30" cy="64" rx="5.5" ry="3.5" fill="#FB7185" opacity="0.55"/>
      <ellipse cx="70" cy="64" rx="5.5" ry="3.5" fill="#FB7185" opacity="0.55"/>
      <path d="M46 61 L54 61 L50 66 Z" fill="#F43F5E"/>
      <path d="M50 66 Q45 72 41 69 M50 66 Q55 72 59 69" fill="none" stroke="#7C2D12" stroke-width="2.4" stroke-linecap="round"/>
      <g stroke="#7C2D12" stroke-width="2" stroke-linecap="round">
        <line x1="16" y1="59" x2="31" y2="61"/>
        <line x1="18" y1="67" x2="31" y2="66"/>
        <line x1="69" y1="61" x2="84" y2="59"/>
        <line x1="69" y1="66" x2="82" y2="67"/>
      </g>
    `),

    camel: wrapSvg(`
      <rect x="28" y="64" width="9" height="24" rx="4" fill="#D97706" stroke="#78350F" stroke-width="2.8"/>
      <rect x="57" y="64" width="9" height="24" rx="4" fill="#D97706" stroke="#78350F" stroke-width="2.8"/>
      <path d="M22 58 C22 44, 34 38, 40 44 C46 24, 62 24, 66 44 C73 46, 76 58, 72 68 L26 68 C22 66, 22 62, 22 58 Z" fill="#F59E0B" stroke="#78350F" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M64 56 Q78 52 79 34 Q80 23 89 24 Q94 26 92 33 Q88 38 82 37 Q80 56 71 66 Z" fill="#FBBF24" stroke="#78350F" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="80" cy="24" r="4" fill="#D97706" stroke="#78350F" stroke-width="2"/>
      <circle cx="85" cy="29" r="2.6" fill="#1E293B"/>
      <circle cx="90" cy="31" r="1.4" fill="#78350F"/>
      <path d="M22 58 Q14 63 16 74" fill="none" stroke="#92400E" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="48" cy="50" rx="10" ry="7" fill="#DC2626" stroke="#7F1D1D" stroke-width="2"/>
      <line x1="42" y1="50" x2="54" y2="50" stroke="#FDE047" stroke-width="2.5"/>
    `),

    elephant: wrapSvg(`
      <ellipse cx="22" cy="50" rx="18" ry="24" fill="#94A3B8" stroke="#334155" stroke-width="3.2"/>
      <ellipse cx="22" cy="50" rx="10" ry="15" fill="#FBCFE8" opacity="0.8"/>
      <ellipse cx="78" cy="50" rx="18" ry="24" fill="#94A3B8" stroke="#334155" stroke-width="3.2"/>
      <ellipse cx="78" cy="50" rx="10" ry="15" fill="#FBCFE8" opacity="0.8"/>
      <circle cx="50" cy="48" r="26" fill="#CBD5E1" stroke="#334155" stroke-width="3.4"/>
      <path d="M44 56 Q50 52 56 56 Q58 76 52 86 Q45 92 40 84 Q38 78 44 78 Q46 78 46 72 Z" fill="#94A3B8" stroke="#334155" stroke-width="3" stroke-linejoin="round"/>
      <path d="M41 61 Q36 72 30 68" fill="none" stroke="#FEF9C3" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M59 61 Q64 72 70 68" fill="none" stroke="#FEF9C3" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="39" cy="44" r="4.8" fill="#1E293B"/>
      <circle cx="37.5" cy="42.5" r="1.7" fill="#FFFFFF"/>
      <circle cx="61" cy="44" r="4.8" fill="#1E293B"/>
      <circle cx="59.5" cy="42.5" r="1.7" fill="#FFFFFF"/>
    `),

    duck: wrapSvg(`
      <ellipse cx="52" cy="64" rx="28" ry="20" fill="#FACC15" stroke="#A16207" stroke-width="3.2"/>
      <path d="M36 58 Q50 50 62 62 Q48 74 36 62 Z" fill="#FDE047" stroke="#A16207" stroke-width="2.4"/>
      <polygon points="26,56 14,48 28,66" fill="#FACC15" stroke="#A16207" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="64" cy="36" r="19" fill="#FACC15" stroke="#A16207" stroke-width="3.2"/>
      <path d="M78 36 Q95 36 92 44 Q82 48 75 42 Z" fill="#F97316" stroke="#9A3412" stroke-width="2.6" stroke-linejoin="round"/>
      <circle cx="67" cy="32" r="4.2" fill="#1E293B"/>
      <circle cx="65.8" cy="30.6" r="1.6" fill="#FFFFFF"/>
      <path d="M58 18 Q62 10 66 19" fill="#FACC15" stroke="#A16207" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="56" cy="84" rx="9" ry="4" fill="#F97316" stroke="#9A3412" stroke-width="2"/>
    `),

    dog: wrapSvg(`
      <ellipse cx="22" cy="54" rx="11" ry="22" transform="rotate(14 22 54)" fill="#92400E" stroke="#451A03" stroke-width="3"/>
      <ellipse cx="78" cy="54" rx="11" ry="22" transform="rotate(-14 78 54)" fill="#92400E" stroke="#451A03" stroke-width="3"/>
      <circle cx="50" cy="50" r="29" fill="#D97706" stroke="#451A03" stroke-width="3.4"/>
      <ellipse cx="50" cy="61" rx="16" ry="13" fill="#FEF3C7"/>
      <circle cx="38" cy="44" r="5" fill="#1E293B"/>
      <circle cx="36.5" cy="42.5" r="1.8" fill="#FFFFFF"/>
      <circle cx="62" cy="44" r="5" fill="#1E293B"/>
      <circle cx="60.5" cy="42.5" r="1.8" fill="#FFFFFF"/>
      <ellipse cx="50" cy="55" rx="7" ry="5" fill="#1E293B"/>
      <ellipse cx="48" cy="53.5" rx="2" ry="1.3" fill="#FFFFFF" opacity="0.7"/>
      <path d="M50 60 Q45 66 40 62 M50 60 Q55 66 60 62" fill="none" stroke="#451A03" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M46 65 Q50 78 55 65 Z" fill="#FB7185" stroke="#9F1239" stroke-width="1.8"/>
    `),

    apple: wrapSvg(`
      <path d="M50 28 Q52 12 60 10" fill="none" stroke="#78350F" stroke-width="5" stroke-linecap="round"/>
      <path d="M53 20 Q68 8 76 20 Q64 28 53 20 Z" fill="#22C55E" stroke="#14532D" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M50 30 C32 20, 14 38, 18 62 C22 82, 38 89, 50 84 C62 89, 78 82, 82 62 C86 38, 68 20, 50 30 Z" fill="#EF4444" stroke="#991B1B" stroke-width="3.6" stroke-linejoin="round"/>
      <ellipse cx="33" cy="45" rx="6" ry="11" transform="rotate(-24 33 45)" fill="#FCA5A5" opacity="0.75"/>
      <circle cx="40" cy="56" r="3.4" fill="#1E293B"/>
      <circle cx="60" cy="56" r="3.4" fill="#1E293B"/>
      <path d="M43 65 Q50 72 57 65" fill="none" stroke="#7F1D1D" stroke-width="2.8" stroke-linecap="round"/>
    `),

    banana: wrapSvg(`
      <path d="M68 18 C80 42, 74 74, 42 84 C26 88, 14 78, 16 70 C36 74, 58 60, 62 24 Z" fill="#FACC15" stroke="#A16207" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M63 20 Q69 12 72 18" fill="#78350F" stroke="#451A03" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M60 32 C64 52, 54 68, 28 74" fill="none" stroke="#FEF08A" stroke-width="4" stroke-linecap="round"/>
      <circle cx="15" cy="72" r="3.2" fill="#78350F"/>
    `),

    orange: wrapSvg(`
      <path d="M50 24 Q50 14 54 11" stroke="#78350F" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M52 19 Q68 11 72 24 Q60 28 52 19 Z" fill="#22C55E" stroke="#14532D" stroke-width="2.4"/>
      <circle cx="50" cy="55" r="32" fill="#F97316" stroke="#9A3412" stroke-width="3.6"/>
      <ellipse cx="36" cy="40" rx="7" ry="11" transform="rotate(-32 36 40)" fill="#FDBA74" opacity="0.72"/>
      <circle cx="64" cy="48" r="2" fill="#EA580C"/>
      <circle cx="70" cy="60" r="2" fill="#EA580C"/>
      <circle cx="61" cy="72" r="2" fill="#EA580C"/>
      <circle cx="40" cy="58" r="3.4" fill="#1E293B"/>
      <circle cx="60" cy="58" r="3.4" fill="#1E293B"/>
      <path d="M43 67 Q50 74 57 67" fill="none" stroke="#7C2D12" stroke-width="2.6" stroke-linecap="round"/>
    `),

    strawberry: wrapSvg(`
      <path d="M50 26 C26 22, 16 40, 24 62 C32 82, 46 90, 50 90 C54 90, 68 82, 76 62 C84 40, 74 22, 50 26 Z" fill="#F43F5E" stroke="#9F1239" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M30 28 L42 18 L50 28 L58 18 L70 28 L58 34 L50 26 L42 34 Z" fill="#22C55E" stroke="#14532D" stroke-width="2.6" stroke-linejoin="round"/>
      <g fill="#FEF08A">
        <ellipse cx="36" cy="44" rx="2.3" ry="3.8"/>
        <ellipse cx="50" cy="42" rx="2.3" ry="3.8"/>
        <ellipse cx="64" cy="44" rx="2.3" ry="3.8"/>
        <ellipse cx="33" cy="58" rx="2.3" ry="3.8"/>
        <ellipse cx="44" cy="60" rx="2.3" ry="3.8"/>
        <ellipse cx="56" cy="60" rx="2.3" ry="3.8"/>
        <ellipse cx="67" cy="58" rx="2.3" ry="3.8"/>
        <ellipse cx="43" cy="74" rx="2.2" ry="3.5"/>
        <ellipse cx="57" cy="74" rx="2.2" ry="3.5"/>
        <ellipse cx="50" cy="80" rx="2" ry="3.2"/>
      </g>
    `),

    watermelon: wrapSvg(`
      <path d="M12 48 A38 38 0 0 0 88 48 Z" fill="#16A34A" stroke="#14532D" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M18 48 A32 32 0 0 0 82 48 Z" fill="#ECFDF5"/>
      <path d="M22 48 A28 28 0 0 0 78 48 Z" fill="#F43F5E" stroke="#BE123C" stroke-width="2"/>
      <g fill="#1E293B">
        <ellipse cx="36" cy="57" rx="2.6" ry="4" transform="rotate(-18 36 57)"/>
        <ellipse cx="50" cy="60" rx="2.6" ry="4"/>
        <ellipse cx="64" cy="57" rx="2.6" ry="4" transform="rotate(18 64 57)"/>
        <ellipse cx="43" cy="69" rx="2.4" ry="3.8"/>
        <ellipse cx="57" cy="69" rx="2.4" ry="3.8"/>
      </g>
    `),

    grapes: wrapSvg(`
      <path d="M50 22 Q52 12 60 12" fill="none" stroke="#78350F" stroke-width="4" stroke-linecap="round"/>
      <path d="M52 18 Q68 10 74 22 Q62 28 52 18 Z" fill="#22C55E" stroke="#14532D" stroke-width="2.4"/>
      <g fill="#9333EA" stroke="#581C87" stroke-width="2.8">
        <circle cx="34" cy="36" r="11"/>
        <circle cx="50" cy="36" r="11"/>
        <circle cx="66" cy="36" r="11"/>
        <circle cx="42" cy="52" r="11"/>
        <circle cx="58" cy="52" r="11"/>
        <circle cx="34" cy="54" r="9.5"/>
        <circle cx="66" cy="54" r="9.5"/>
        <circle cx="50" cy="68" r="11"/>
        <circle cx="40" cy="68" r="9.5"/>
        <circle cx="60" cy="68" r="9.5"/>
        <circle cx="50" cy="82" r="10"/>
      </g>
      <g fill="#E9D5FF" opacity="0.7">
        <circle cx="30" cy="32" r="3"/>
        <circle cx="46" cy="32" r="3"/>
        <circle cx="62" cy="32" r="3"/>
        <circle cx="38" cy="48" r="3"/>
        <circle cx="54" cy="48" r="3"/>
        <circle cx="46" cy="64" r="3"/>
      </g>
    `),

    carrot: wrapSvg(`
      <path d="M50 28 C44 10, 32 8, 38 24 M50 28 C50 6, 62 6, 56 26 M50 28 C64 12, 74 18, 60 29" fill="#22C55E" stroke="#14532D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M32 32 Q50 22 68 32 L54 88 Q50 94 46 88 Z" fill="#F97316" stroke="#9A3412" stroke-width="3.6" stroke-linejoin="round"/>
      <line x1="38" y1="45" x2="50" y2="45" stroke="#C2410C" stroke-width="2.8" stroke-linecap="round"/>
      <line x1="50" y1="58" x2="61" y2="58" stroke="#C2410C" stroke-width="2.8" stroke-linecap="round"/>
      <line x1="42" y1="71" x2="53" y2="71" stroke="#C2410C" stroke-width="2.8" stroke-linecap="round"/>
    `),

    // Extra letter hint SVGs
    fox: wrapSvg(`
      <polygon points="20,46 18,16 42,32" fill="#EA580C" stroke="#7C2D12" stroke-width="3"/>
      <polygon points="80,46 82,16 58,32" fill="#EA580C" stroke="#7C2D12" stroke-width="3"/>
      <path d="M18 46 Q50 22 82 46 Q80 76 50 86 Q20 76 18 46 Z" fill="#F97316" stroke="#7C2D12" stroke-width="3.4"/>
      <path d="M22 52 Q38 66 50 84 Q62 66 78 52 Q76 76 50 86 Q24 76 22 52 Z" fill="#FFFFFF"/>
      <circle cx="38" cy="48" r="4.5" fill="#1E293B"/>
      <circle cx="62" cy="48" r="4.5" fill="#1E293B"/>
      <circle cx="50" cy="70" r="6" fill="#1E293B"/>
    `),

    whale: wrapSvg(`
      <path d="M46 28 Q38 14 30 20 M52 28 Q60 14 68 20" fill="none" stroke="#38BDF8" stroke-width="4" stroke-linecap="round"/>
      <path d="M16 56 C16 32, 74 28, 82 54 C84 62, 82 70, 72 72 L24 72 C18 72, 16 64, 16 56 Z" fill="#0EA5E9" stroke="#0369A1" stroke-width="3.4"/>
      <path d="M76 58 Q92 48 92 64 Q80 64 76 58 Z" fill="#0EA5E9" stroke="#0369A1" stroke-width="2.6"/>
      <path d="M20 62 Q44 58 68 62 L66 72 L24 72 Z" fill="#E0F2FE"/>
      <circle cx="32" cy="52" r="4" fill="#0F172A"/>
      <circle cx="30.8" cy="50.8" r="1.4" fill="#FFFFFF"/>
    `),

    peach: wrapSvg(`
      <path d="M50 26 Q54 12 64 14" fill="none" stroke="#78350F" stroke-width="4" stroke-linecap="round"/>
      <path d="M52 20 Q68 8 76 22 Q62 28 52 20 Z" fill="#22C55E" stroke="#14532D" stroke-width="2.4"/>
      <circle cx="40" cy="56" r="24" fill="#FB923C" stroke="#9A3412" stroke-width="3"/>
      <circle cx="60" cy="56" r="24" fill="#F472B6" stroke="#9D174D" stroke-width="3"/>
      <path d="M40 34 A24 24 0 0 0 40 78 C50 82 58 78 60 78 A24 24 0 0 0 60 34 C54 36 46 36 40 34 Z" fill="#FDA4AF"/>
      <circle cx="40" cy="54" r="3.2" fill="#1E293B"/>
      <circle cx="60" cy="54" r="3.2" fill="#1E293B"/>
      <path d="M44 64 Q50 70 56 64" fill="none" stroke="#881337" stroke-width="2.6" stroke-linecap="round"/>
    `),

    bear: wrapSvg(`
      <circle cx="28" cy="30" r="12" fill="#92400E" stroke="#451A03" stroke-width="3"/>
      <circle cx="28" cy="30" r="6" fill="#FDE68A"/>
      <circle cx="72" cy="30" r="12" fill="#92400E" stroke="#451A03" stroke-width="3"/>
      <circle cx="72" cy="30" r="6" fill="#FDE68A"/>
      <circle cx="50" cy="55" r="30" fill="#B45309" stroke="#451A03" stroke-width="3.4"/>
      <ellipse cx="50" cy="64" rx="15" ry="11" fill="#FDE68A"/>
      <circle cx="38" cy="49" r="4.5" fill="#1E293B"/>
      <circle cx="62" cy="49" r="4.5" fill="#1E293B"/>
      <ellipse cx="50" cy="60" rx="6" ry="4.5" fill="#451A03"/>
      <path d="M50 64 Q45 70 42 67 M50 64 Q55 70 58 67" fill="none" stroke="#451A03" stroke-width="2.4" stroke-linecap="round"/>
    `),

    pomegranate: wrapSvg(`
      <polygon points="40,26 42,14 50,22 58,14 60,26" fill="#B91C1C" stroke="#7F1D1D" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="50" cy="57" r="31" fill="#DC2626" stroke="#7F1D1D" stroke-width="3.6"/>
      <ellipse cx="36" cy="42" rx="6" ry="10" transform="rotate(-25 36 42)" fill="#FCA5A5" opacity="0.65"/>
      <circle cx="42" cy="56" r="3.2" fill="#1E293B"/>
      <circle cx="58" cy="56" r="3.2" fill="#1E293B"/>
      <path d="M44 65 Q50 71 56 65" fill="none" stroke="#7F1D1D" stroke-width="2.6" stroke-linecap="round"/>
    `),

    fish: wrapSvg(`
      <polygon points="72,50 92,32 92,68" fill="#38BDF8" stroke="#0369A1" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="44" cy="50" rx="30" ry="20" fill="#0EA5E9" stroke="#0369A1" stroke-width="3.4"/>
      <path d="M42 30 Q50 18 58 32" fill="#FACC15" stroke="#A16207" stroke-width="2.6" stroke-linejoin="round"/>
      <circle cx="28" cy="46" r="5.5" fill="#FFFFFF" stroke="#0369A1" stroke-width="2"/>
      <circle cx="27" cy="46" r="2.8" fill="#0F172A"/>
      <path d="M16 54 Q22 58 26 54" fill="none" stroke="#0369A1" stroke-width="2.4" stroke-linecap="round"/>
    `),

    sun: wrapSvg(`
      <g stroke="#F59E0B" stroke-width="6" stroke-linecap="round">
        <line x1="50" y1="8" x2="50" y2="18"/>
        <line x1="50" y1="82" x2="50" y2="92"/>
        <line x1="8" y1="50" x2="18" y2="50"/>
        <line x1="82" y1="50" x2="92" y2="50"/>
        <line x1="20" y1="20" x2="27" y2="27"/>
        <line x1="73" y1="73" x2="80" y2="80"/>
        <line x1="80" y1="20" x2="73" y2="27"/>
        <line x1="27" y1="73" x2="20" y2="80"/>
      </g>
      <circle cx="50" cy="50" r="25" fill="#FACC15" stroke="#D97706" stroke-width="3.4"/>
      <circle cx="41" cy="46" r="3.6" fill="#78350F"/>
      <circle cx="59" cy="46" r="3.6" fill="#78350F"/>
      <path d="M42 56 Q50 64 58 56" fill="none" stroke="#78350F" stroke-width="2.8" stroke-linecap="round"/>
    `),

    lemon: wrapSvg(`
      <ellipse cx="50" cy="50" rx="34" ry="24" transform="rotate(-18 50 50)" fill="#FDE047" stroke="#A16207" stroke-width="3.5"/>
      <circle cx="19" cy="60" r="5" fill="#FDE047" stroke="#A16207" stroke-width="3"/>
      <circle cx="81" cy="40" r="5" fill="#FDE047" stroke="#A16207" stroke-width="3"/>
      <ellipse cx="42" cy="40" rx="10" ry="5" transform="rotate(-18 42 40)" fill="#FEF9C3" opacity="0.8"/>
    `),

    star: wrapSvg(`
      <polygon points="50,10 62,36 90,40 69,59 74,88 50,74 26,88 31,59 10,40 38,36" fill="#FACC15" stroke="#B45309" stroke-width="3.4" stroke-linejoin="round"/>
      <circle cx="42" cy="48" r="3.4" fill="#78350F"/>
      <circle cx="58" cy="48" r="3.4" fill="#78350F"/>
      <path d="M44 58 Q50 64 56 58" fill="none" stroke="#78350F" stroke-width="2.6" stroke-linecap="round"/>
    `),

    crescent: wrapSvg(`
      <path d="M62 16 A36 36 0 1 0 82 70 A28 28 0 1 1 62 16 Z" fill="#FDE047" stroke="#D97706" stroke-width="3.4" stroke-linejoin="round"/>
      <polygon points="72,26 75,34 83,35 77,40 79,48 72,44 65,48 67,40 61,35 69,34" fill="#F59E0B"/>
    `),

    flower: wrapSvg(`
      <g fill="#F472B6" stroke="#9D174D" stroke-width="2.6">
        <circle cx="50" cy="24" r="14"/>
        <circle cx="74" cy="42" r="14"/>
        <circle cx="65" cy="70" r="14"/>
        <circle cx="35" cy="70" r="14"/>
        <circle cx="26" cy="42" r="14"/>
      </g>
      <circle cx="50" cy="50" r="16" fill="#FACC15" stroke="#B45309" stroke-width="3"/>
      <circle cx="45" cy="48" r="2.6" fill="#78350F"/>
      <circle cx="55" cy="48" r="2.6" fill="#78350F"/>
      <path d="M45 55 Q50 60 55 55" fill="none" stroke="#78350F" stroke-width="2.2" stroke-linecap="round"/>
    `),

    hand: wrapSvg(`
      <rect x="26" y="42" width="10" height="28" rx="5" fill="#FDD3A8" stroke="#A86E44" stroke-width="2.8"/>
      <rect x="38" y="20" width="10" height="44" rx="5" fill="#FDD3A8" stroke="#A86E44" stroke-width="2.8"/>
      <rect x="50" y="16" width="10" height="48" rx="5" fill="#FDD3A8" stroke="#A86E44" stroke-width="2.8"/>
      <rect x="62" y="24" width="10" height="40" rx="5" fill="#FDD3A8" stroke="#A86E44" stroke-width="2.8"/>
      <path d="M24 58 L24 72 C24 88, 72 88, 72 72 L72 52 Z" fill="#FDD3A8" stroke="#A86E44" stroke-width="3"/>
      <rect x="70" y="54" width="14" height="9" rx="4.5" transform="rotate(-30 72 58)" fill="#FDD3A8" stroke="#A86E44" stroke-width="2.8"/>
    `),
  };

  function makeColorSplashSvg(hex, lightHex, darkHex) {
    return wrapSvg(`
      <path d="M50 12 C62 32, 82 48, 82 64 A32 32 0 1 1 18 64 C18 48, 38 32, 50 12 Z" fill="${hex}" stroke="${darkHex}" stroke-width="4" stroke-linejoin="round"/>
      <ellipse cx="38" cy="56" rx="7" ry="13" transform="rotate(-18 38 56)" fill="${lightHex}" opacity="0.72"/>
      <circle cx="42" cy="67" r="3.4" fill="#1E293B"/>
      <circle cx="58" cy="67" r="3.4" fill="#1E293B"/>
      <path d="M44 75 Q50 81 56 75" fill="none" stroke="#1E293B" stroke-width="2.6" stroke-linecap="round"/>
    `);
  }

  // ===== 14 Animals & Fruits =====
  const ANIMALS_FRUITS = [
    { id: 'rabbit', name: 'أَرْنَب', defName: 'الأَرْنَب', gender: 'm', badgeBg: '#E0F2FE', balloonColor: '#38BDF8', svg: ICONS.rabbit },
    { id: 'lion', name: 'أَسَد', defName: 'الأَسَد', gender: 'm', badgeBg: '#FEF3C7', balloonColor: '#F59E0B', svg: ICONS.lion },
    { id: 'cat', name: 'قِطَّة', defName: 'الْقِطَّة', gender: 'f', badgeBg: '#FFEDD5', balloonColor: '#FB923C', svg: ICONS.cat },
    { id: 'camel', name: 'جَمَل', defName: 'الْجَمَل', gender: 'm', badgeBg: '#FEF9C3', balloonColor: '#EAB308', svg: ICONS.camel },
    { id: 'elephant', name: 'فِيل', defName: 'الْفِيل', gender: 'm', badgeBg: '#E2E8F0', balloonColor: '#60A5FA', svg: ICONS.elephant },
    { id: 'duck', name: 'بَطَّة', defName: 'الْبَطَّة', gender: 'f', badgeBg: '#FEF9C3', balloonColor: '#06B6D4', svg: ICONS.duck },
    { id: 'dog', name: 'كَلْب', defName: 'الْكَلْب', gender: 'm', badgeBg: '#FFEDD5', balloonColor: '#A78BFA', svg: ICONS.dog },
    { id: 'apple', name: 'تُفَّاحَة', defName: 'التُّفَّاحَة', gender: 'f', badgeBg: '#FEE2E2', balloonColor: '#EF4444', svg: ICONS.apple },
    { id: 'banana', name: 'مَوْزَة', defName: 'الْمَوْزَة', gender: 'f', badgeBg: '#FEF9C3', balloonColor: '#FACC15', svg: ICONS.banana },
    { id: 'orange', name: 'بُرْتُقَالَة', defName: 'الْبُرْتُقَالَة', gender: 'f', badgeBg: '#FFEDD5', balloonColor: '#F97316', svg: ICONS.orange },
    { id: 'strawberry', name: 'فَرَاوْلَة', defName: 'الْفَرَاوْلَة', gender: 'f', badgeBg: '#FFE4E6', balloonColor: '#F43F5E', svg: ICONS.strawberry },
    { id: 'watermelon', name: 'بِطِّيخ', defName: 'الْبِطِّيخ', gender: 'm', badgeBg: '#DCFCE7', balloonColor: '#22C55E', svg: ICONS.watermelon },
    { id: 'grapes', name: 'عِنَب', defName: 'الْعِنَب', gender: 'm', badgeBg: '#F3E8FF', balloonColor: '#A855F7', svg: ICONS.grapes },
    { id: 'carrot', name: 'جَزَرَة', defName: 'الْجَزَرَة', gender: 'f', badgeBg: '#FFEDD5', balloonColor: '#FB923C', svg: ICONS.carrot },
  ];

  // ===== 21 Smart Arabic Letters + 4 Name Easter Eggs =====
  const LETTERS = [
    {
      id: 'alif', char: 'أ', name: 'الألف', hintWord: 'أسد / أنس', hintSvg: ICONS.lion, balloonColor: '#F97316',
      easterEgg: { charId: 'anas', clipId: 'easter_alif', banner: 'يا سلام! حرف الألف زي أنس!' },
    },
    {
      id: 'baa', char: 'ب', name: 'الباء', hintWord: 'بطة / براء', hintSvg: ICONS.duck, balloonColor: '#2563EB',
      easterEgg: { charId: 'baraa', clipId: 'easter_baa', banner: 'ده حرف الباء زي براء البطل!' },
    },
    { id: 'taa', char: 'ت', name: 'التاء', hintWord: 'تفاحة', hintSvg: ICONS.apple, balloonColor: '#EF4444' },
    { id: 'thaa', char: 'ث', name: 'الثاء', hintWord: 'ثعلب', hintSvg: ICONS.fox, balloonColor: '#F59E0B' },
    { id: 'jeem', char: 'ج', name: 'الجيم', hintWord: 'جمل', hintSvg: ICONS.camel, balloonColor: '#10B981' },
    { id: 'haa', char: 'ح', name: 'الحاء', hintWord: 'حوت', hintSvg: ICONS.whale, balloonColor: '#0EA5E9' },
    {
      id: 'khaa', char: 'خ', name: 'الخاء', hintWord: 'خوخة', hintSvg: ICONS.peach, balloonColor: '#EC4899',
      easterEgg: { charId: 'khoukha', clipId: 'easter_khaa', banner: 'شاطر! حرف الخاء زي خوخة!' },
    },
    { id: 'dal', char: 'د', name: 'الدال', hintWord: 'دب', hintSvg: ICONS.bear, balloonColor: '#8B5CF6' },
    { id: 'raa', char: 'ر', name: 'الراء', hintWord: 'رمان', hintSvg: ICONS.pomegranate, balloonColor: '#E11D48' },
    { id: 'seen', char: 'س', name: 'السين', hintWord: 'سمكة', hintSvg: ICONS.fish, balloonColor: '#06B6D4' },
    { id: 'sheen', char: 'ش', name: 'الشين', hintWord: 'شمس', hintSvg: ICONS.sun, balloonColor: '#F59E0B' },
    {
      id: 'ain', char: 'ع', name: 'العين', hintWord: 'عنب / عمر', hintSvg: ICONS.grapes, balloonColor: '#0D9488',
      easterEgg: { charId: 'omar', clipId: 'easter_ain', banner: 'برافو! حرف العين زي عمر!' },
    },
    { id: 'faa', char: 'ف', name: 'الفاء', hintWord: 'فيل', hintSvg: ICONS.elephant, balloonColor: '#6366F1' },
    { id: 'qaf', char: 'ق', name: 'القاف', hintWord: 'قطة', hintSvg: ICONS.cat, balloonColor: '#EC4899' },
    { id: 'kaf', char: 'ك', name: 'الكاف', hintWord: 'كلب', hintSvg: ICONS.dog, balloonColor: '#14B8A6' },
    { id: 'lam', char: 'ل', name: 'اللام', hintWord: 'ليمون', hintSvg: ICONS.lemon, balloonColor: '#EAB308' },
    { id: 'meem', char: 'م', name: 'الميم', hintWord: 'موزة', hintSvg: ICONS.banana, balloonColor: '#F97316' },
    { id: 'noon', char: 'ن', name: 'النون', hintWord: 'نجمة', hintSvg: ICONS.star, balloonColor: '#8B5CF6' },
    { id: 'ha', char: 'هـ', name: 'الهاء', hintWord: 'هلال', hintSvg: ICONS.crescent, balloonColor: '#0EA5E9' },
    { id: 'waw', char: 'و', name: 'الواو', hintWord: 'وردة', hintSvg: ICONS.flower, balloonColor: '#F43F5E' },
    { id: 'yaa', char: 'ي', name: 'الياء', hintWord: 'يد', hintSvg: ICONS.hand, balloonColor: '#22C55E' },
  ];

  // ===== 6 Basic Colors =====
  const COLORS = [
    { id: 'red', name: 'أَحْمَر', defName: 'الأَحْمَر', hex: '#EF4444', light: '#FCA5A5', dark: '#991B1B', balloonColor: '#EF4444', svg: makeColorSplashSvg('#EF4444', '#FCA5A5', '#991B1B') },
    { id: 'blue', name: 'أَزْرَق', defName: 'الأَزْرَق', hex: '#2563EB', light: '#93C5FD', dark: '#1E3A8A', balloonColor: '#2563EB', svg: makeColorSplashSvg('#2563EB', '#93C5FD', '#1E3A8A') },
    { id: 'green', name: 'أَخْضَر', defName: 'الأَخْضَر', hex: '#22C55E', light: '#86EFAC', dark: '#14532D', balloonColor: '#22C55E', svg: makeColorSplashSvg('#22C55E', '#86EFAC', '#14532D') },
    { id: 'yellow', name: 'أَصْفَر', defName: 'الأَصْفَر', hex: '#FACC15', light: '#FEF08A', dark: '#A16207', balloonColor: '#FACC15', svg: makeColorSplashSvg('#FACC15', '#FEF08A', '#A16207') },
    { id: 'orange_color', name: 'بُرْتُقَالِيّ', defName: 'الْبُرْتُقَالِيّ', hex: '#F97316', light: '#FDBA74', dark: '#9A3412', balloonColor: '#F97316', svg: makeColorSplashSvg('#F97316', '#FDBA74', '#9A3412') },
    { id: 'purple', name: 'بَنَفْسَجِيّ', defName: 'الْبَنَفْسَجِيّ', hex: '#9333EA', light: '#D8B4FE', dark: '#581C87', balloonColor: '#9333EA', svg: makeColorSplashSvg('#9333EA', '#D8B4FE', '#581C87') },
  ];

  // Clean symmetric dot layouts for counting 1..10 (normalized -1..1 space)
  const NUMBER_DOT_LAYOUTS = {
    1: [[0, 0]],
    2: [[-0.48, 0], [0.48, 0]],
    3: [[0, -0.4], [-0.52, 0.35], [0.52, 0.35]],
    4: [[-0.46, -0.38], [0.46, -0.38], [-0.46, 0.38], [0.46, 0.38]],
    5: [[-0.5, -0.42], [0.5, -0.42], [0, 0], [-0.5, 0.42], [0.5, 0.42]],
    6: [[-0.58, -0.36], [0, -0.36], [0.58, -0.36], [-0.58, 0.36], [0, 0.36], [0.58, 0.36]],
    7: [[-0.6, -0.4], [0, -0.4], [0.6, -0.4], [0, 0], [-0.6, 0.4], [0, 0.4], [0.6, 0.4]],
    8: [[-0.66, -0.35], [-0.22, -0.35], [0.22, -0.35], [0.66, -0.35], [-0.66, 0.35], [-0.22, 0.35], [0.22, 0.35], [0.66, 0.35]],
    9: [[-0.58, -0.52], [0, -0.52], [0.58, -0.52], [-0.58, 0], [0, 0], [0.58, 0], [-0.58, 0.52], [0, 0.52], [0.58, 0.52]],
    10: [[-0.72, -0.36], [-0.36, -0.36], [0, -0.36], [0.36, -0.36], [0.72, -0.36], [-0.72, 0.36], [-0.36, 0.36], [0, 0.36], [0.36, 0.36], [0.72, 0.36]],
  };

  const NUMBER_COLORS = ['#EF4444', '#3B82F6', '#22C55E', '#F59E0B', '#A855F7', '#EC4899', '#06B6D4', '#F97316', '#10B981', '#6366F1'];
  const NUMBER_NAMES = ['', 'واحد', 'اتنين', 'تلاتة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'تمانية', 'تسعة', 'عشرة'];

  const NUMBERS = Array.from({ length: 10 }, (_, idx) => {
    const n = idx + 1;
    return {
      id: 'num_' + n,
      value: n,
      name: NUMBER_NAMES[n],
      balloonColor: NUMBER_COLORS[idx],
      dots: NUMBER_DOT_LAYOUTS[n],
    };
  });

  function personalizeText(text, settings) {
    if (!text || !settings) return text;
    let out = text;
    const child = (settings.childName || 'براء').trim();
    const kh = (settings.companionNames && settings.companionNames.khoukha) || 'خوخة';
    const om = (settings.companionNames && settings.companionNames.omar) || 'عمر';
    const an = (settings.companionNames && settings.companionNames.anas) || 'أنس';

    if (child !== 'براء') out = out.replace(/بَرَاء|براء/g, child);
    if (kh !== 'خوخة') out = out.replace(/خَوْخَةُ|خَوْخَة|خوخة/g, kh);
    if (om !== 'عمر') out = out.replace(/عُمَرُ|عُمَر|عمر/g, om);
    if (an !== 'أنس') out = out.replace(/أَنَسٌ|أَنَس|أنس/g, an);
    return out;
  }

  function getWeaponForHits(hits) {
    let w = WEAPONS[0];
    for (let i = 0; i < WEAPONS.length; i++) {
      if (hits >= WEAPONS[i].minHits) w = WEAPONS[i];
    }
    return w;
  }

  global.BaraaData = {
    DEFAULT_SETTINGS,
    SPEED_CONFIG,
    WEAPONS,
    COMPANIONS,
    PRAISE_ITEMS,
    ICONS,
    ANIMALS_FRUITS,
    LETTERS,
    COLORS,
    NUMBERS,
    personalizeText,
    getWeaponForHits,
  };
})(window);
