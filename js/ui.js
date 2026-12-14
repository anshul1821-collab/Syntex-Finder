/**
 * Syntax Fixer — UI Renderers, Inline SVG Artwork (Bit, Glitch, Lab, Map, Badges) & Confetti
 */
(function (root) {
  'use strict';

  var DISTRICTS = [
    { id: 1, name: 'Welcome Gate', x: 95, y: 345 },
    { id: 2, name: 'Printer Workshop', x: 200, y: 265 },
    { id: 3, name: 'The Bridge', x: 315, y: 315 },
    { id: 4, name: 'The Library', x: 430, y: 215 },
    { id: 5, name: 'The Engine Room', x: 540, y: 290 },
    { id: 6, name: 'Variable Vault', x: 645, y: 185 },
    { id: 7, name: 'Clockwork Factory', x: 755, y: 265 },
    { id: 8, name: 'Crossroads Tower', x: 865, y: 165 },
    { id: 9, name: 'Academy Tower', x: 970, y: 245 },
    { id: 10, name: 'Royal Castle', x: 1085, y: 120 }
  ];

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Build Bit the Detective Robot inline SVG with expression + equipped cosmetics.
   * Expressions: neutral, thinking, happy, worried, celebrating
   */
  function buildBitSvg(opts) {
    opts = opts || {};
    var expr = opts.expression || 'neutral';
    var size = opts.size || 108;
    var waving = Boolean(opts.waving);
    var cosmetics = opts.cosmetics || (root.SyntaxState ? root.SyntaxState.getState().equippedCosmetics : {});

    var animClass = 'bit-anim--bob';
    if (expr === 'thinking') animClass = 'bit-anim--thinking';
    else if (expr === 'happy') animClass = 'bit-anim--jump';
    else if (expr === 'worried') animClass = 'bit-anim--wobble';
    else if (expr === 'celebrating') animClass = 'bit-anim--dance';

    // Cap colors
    var capFill = '#4CC9F0';
    var capTrim = '#23A3D3';
    if (cosmetics.cap === 'golden_cap') {
      capFill = '#FFD166';
      capTrim = '#E5A922';
    } else if (cosmetics.cap === 'mint_cap') {
      capFill = '#2EE59D';
      capTrim = '#15B878';
    }

    // Antenna glow
    var hasRainbow = cosmetics.antenna === 'rainbow_antenna';
    var antennaColor = hasRainbow ? '#FF7B7B' : (expr === 'worried' ? '#FF7B7B' : '#FFD166');
    var rainbowRing = hasRainbow
      ? '<circle cx="60" cy="14" r="11" fill="none" stroke="#4CC9F0" stroke-width="2.5" stroke-dasharray="5 3"/>' +
        '<circle cx="60" cy="14" r="14.5" fill="none" stroke="#2EE59D" stroke-width="2" opacity="0.85"/>'
      : '';

    // Eyes & Mouth by expression
    var eyesSvg = '';
    var mouthSvg = '';
    var browsSvg = '';

    if (expr === 'happy' || expr === 'celebrating') {
      eyesSvg = expr === 'celebrating'
        ? '<polygon points="44,50 46,55 51,55 47,58 48,63 44,60 40,63 41,58 37,55 42,55" fill="#FFD166"/>' +
          '<polygon points="76,50 78,55 83,55 79,58 80,63 76,60 72,63 73,58 69,55 74,55" fill="#FFD166"/>'
        : '<path d="M38 58 Q44 50 50 58" fill="none" stroke="#2EE59D" stroke-width="3.5" stroke-linecap="round"/>' +
          '<path d="M70 58 Q76 50 82 58" fill="none" stroke="#2EE59D" stroke-width="3.5" stroke-linecap="round"/>';
      mouthSvg = expr === 'celebrating'
        ? '<path d="M48 68 Q60 79 72 68 Z" fill="#FFD166" stroke="#0D1220" stroke-width="2"/>'
        : '<path d="M48 69 Q60 77 72 69" fill="none" stroke="#2EE59D" stroke-width="3" stroke-linecap="round"/>';
    } else if (expr === 'worried') {
      eyesSvg = '<g class="bit-eyes-blink">' +
        '<circle cx="44" cy="57" r="5.5" fill="#FF9494"/>' +
        '<circle cx="76" cy="57" r="5.5" fill="#FF9494"/>' +
        '<circle cx="44" cy="57" r="2" fill="#0D1220"/>' +
        '<circle cx="76" cy="57" r="2" fill="#0D1220"/>' +
        '</g>';
      browsSvg = '<path d="M37 49 L49 46" stroke="#FFF8EB" stroke-width="2.5" stroke-linecap="round"/>' +
        '<path d="M83 49 L71 46" stroke="#FFF8EB" stroke-width="2.5" stroke-linecap="round"/>';
      mouthSvg = '<path d="M48 71 Q54 67 60 71 Q66 75 72 71" fill="none" stroke="#FF9494" stroke-width="2.8" stroke-linecap="round"/>';
    } else if (expr === 'thinking') {
      eyesSvg = '<g class="bit-eyes-blink">' +
        '<circle cx="44" cy="56" r="5" fill="#4CC9F0"/>' +
        '<circle cx="76" cy="56" r="5" fill="#4CC9F0"/>' +
        '<circle cx="45" cy="54" r="2" fill="#FFF8EB"/>' +
        '<circle cx="77" cy="54" r="2" fill="#FFF8EB"/>' +
        '</g>';
      browsSvg = '<path d="M38 48 L50 47" stroke="#FFF8EB" stroke-width="2.5" stroke-linecap="round"/>' +
        '<path d="M70 46 Q76 42 82 46" fill="none" stroke="#FFF8EB" stroke-width="2.5" stroke-linecap="round"/>';
      mouthSvg = '<path d="M51 70 L67 68" fill="none" stroke="#FFD166" stroke-width="2.8" stroke-linecap="round"/>';
    } else {
      eyesSvg = '<g class="bit-eyes-blink">' +
        '<circle cx="44" cy="57" r="5.2" fill="#4CC9F0"/>' +
        '<circle cx="76" cy="57" r="5.2" fill="#4CC9F0"/>' +
        '<circle cx="46" cy="55" r="1.8" fill="#FFF8EB"/>' +
        '<circle cx="78" cy="55" r="1.8" fill="#FFF8EB"/>' +
        '</g>';
      mouthSvg = '<path d="M50 69 Q60 75 70 69" fill="none" stroke="#2EE59D" stroke-width="2.8" stroke-linecap="round"/>';
    }

    var glassesSvg = cosmetics.glasses === 'round_glasses'
      ? '<circle cx="44" cy="57" r="9.5" fill="none" stroke="#FFD166" stroke-width="2.8"/>' +
        '<circle cx="76" cy="57" r="9.5" fill="none" stroke="#FFD166" stroke-width="2.8"/>' +
        '<line x1="53.5" y1="57" x2="66.5" y2="57" stroke="#FFD166" stroke-width="2.8"/>'
      : '';

    var scarfSvg = cosmetics.scarf === 'star_scarf'
      ? '<path d="M36 82 Q60 90 84 82 L86 90 Q60 97 34 90 Z" fill="#FF7B7B" stroke="#0D1220" stroke-width="2.5"/>' +
        '<path d="M68 86 L76 86 L79 102 L67 100 Z" fill="#FF7B7B" stroke="#0D1220" stroke-width="2.5"/>' +
        '<polygon points="73,90 74.5,93 77.5,93 75,95 76,98 73,96 70,98 71,95 68.5,93 71.5,93" fill="#FFD166"/>'
      : '';

    var armClass = waving ? 'bit-arm-wave' : '';

    return (
      '<svg class="bit-svg ' + animClass + '" width="' + size + '" height="' + size + '" viewBox="0 0 120 120" role="img" aria-label="Bit the Syntax Detective Robot looking ' + esc(expr) + '">' +
        // Antenna
        '<line x1="60" y1="28" x2="60" y2="16" stroke="#0D1220" stroke-width="4" stroke-linecap="round"/>' +
        rainbowRing +
        '<circle cx="60" cy="14" r="6" fill="' + antennaColor + '" stroke="#0D1220" stroke-width="2.5"/>' +
        // Left Ear Bolts
        '<rect x="20" y="52" width="8" height="16" rx="4" fill="#FFD166" stroke="#0D1220" stroke-width="2.5"/>' +
        '<rect x="92" y="52" width="8" height="16" rx="4" fill="#FFD166" stroke="#0D1220" stroke-width="2.5"/>' +
        // Body chassis
        '<rect x="36" y="84" width="48" height="28" rx="12" fill="#FFF8EB" stroke="#0D1220" stroke-width="3"/>' +
        '<rect x="48" y="92" width="24" height="12" rx="5" fill="#19233D" stroke="#0D1220" stroke-width="2"/>' +
        '<circle cx="55" cy="98" r="2.5" fill="#2EE59D"/>' +
        '<circle cx="65" cy="98" r="2.5" fill="#4CC9F0"/>' +
        // Magnifying-glass Arm
        '<g class="' + armClass + '">' +
          '<path d="M36 93 Q21 90 18 76" fill="none" stroke="#FFF8EB" stroke-width="7" stroke-linecap="round"/>' +
          '<path d="M36 93 Q21 90 18 76" fill="none" stroke="#0D1220" stroke-width="2.5" stroke-linecap="round"/>' +
          '<line x1="18" y1="76" x2="14" y2="66" stroke="#0D1220" stroke-width="3.5" stroke-linecap="round"/>' +
          '<circle cx="12" cy="58" r="9" fill="#4CC9F0" fill-opacity="0.45" stroke="#0D1220" stroke-width="2.8"/>' +
          '<path d="M8 55 Q11 52 14 54" fill="none" stroke="#FFF8EB" stroke-width="2" stroke-linecap="round"/>' +
        '</g>' +
        // Right Arm
        '<path d="M84 93 Q96 96 95 106" fill="none" stroke="#FFF8EB" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M84 93 Q96 96 95 106" fill="none" stroke="#0D1220" stroke-width="2.5" stroke-linecap="round"/>' +
        // Head
        '<rect x="27" y="34" width="66" height="50" rx="18" fill="#FFF8EB" stroke="#0D1220" stroke-width="3"/>' +
        // Visor Screen
        '<rect x="33" y="42" width="54" height="36" rx="12" fill="#131A2C" stroke="#0D1220" stroke-width="2.5"/>' +
        browsSvg +
        eyesSvg +
        mouthSvg +
        glassesSvg +
        // Detective Cap
        '<path d="M34 38 C34 22, 86 22, 86 38 Z" fill="' + capFill + '" stroke="#0D1220" stroke-width="3"/>' +
        '<path d="M26 38 Q60 33 96 39 Q94 44 60 41 Q28 43 26 38 Z" fill="' + capTrim + '" stroke="#0D1220" stroke-width="2.5"/>' +
        '<circle cx="60" cy="29" r="3.5" fill="#FFF8EB" stroke="#0D1220" stroke-width="1.8"/>' +
        scarfSvg +
      '</svg>'
    );
  }

  /**
   * Build The Glitch boss SVG with distinct pose per phase (1, 2, 3).
   */
  function buildGlitchSvg(phase, size) {
    var sz = size || 92;
    var p = phase || 1;
    var shield = p === 1
      ? '<polygon points="50,4 92,24 92,74 50,96 8,74 8,24" fill="rgba(76,201,240,0.16)" stroke="#4CC9F0" stroke-width="3" stroke-dasharray="6 4"/>'
      : '';
    var bodyColor = p === 3 ? '#FF5E7E' : (p === 2 ? '#9B5DE5' : '#7B2CBF');
    var eyeColor = p === 3 ? '#FFD166' : '#2EE59D';
    var mouthPath = p === 1
      ? 'M34 62 Q50 54 66 62'
      : (p === 2 ? 'M32 60 L40 66 L48 59 L56 66 L68 59' : 'M35 66 Q50 56 65 66');

    return (
      '<svg class="glitch-boss-anim" width="' + sz + '" height="' + sz + '" viewBox="0 0 100 100" role="img" aria-label="The Glitch virus boss in phase ' + p + '">' +
        shield +
        // Pixelated tentacles
        '<rect x="14" y="54" width="12" height="8" rx="2" fill="' + bodyColor + '" stroke="#0D1220" stroke-width="2.5"/>' +
        '<rect x="74" y="54" width="12" height="8" rx="2" fill="' + bodyColor + '" stroke="#0D1220" stroke-width="2.5"/>' +
        '<rect x="26" y="78" width="10" height="12" rx="2" fill="' + bodyColor + '" stroke="#0D1220" stroke-width="2.5"/>' +
        '<rect x="64" y="78" width="10" height="12" rx="2" fill="' + bodyColor + '" stroke="#0D1220" stroke-width="2.5"/>' +
        // Jagged virus blob body
        '<path d="M24 38 L34 22 L48 28 L62 20 L74 34 L82 48 L76 74 L58 82 L40 80 L22 72 L18 50 Z" fill="' + bodyColor + '" stroke="#0D1220" stroke-width="3"/>' +
        // Glitch pixels
        '<rect x="26" y="34" width="7" height="7" fill="#FFD166"/>' +
        '<rect x="66" y="38" width="6" height="6" fill="#4CC9F0"/>' +
        // Eyes
        '<polygon points="33,44 45,48 35,54" fill="' + eyeColor + '" stroke="#0D1220" stroke-width="2"/>' +
        '<polygon points="67,44 55,48 65,54" fill="' + eyeColor + '" stroke="#0D1220" stroke-width="2"/>' +
        '<path d="' + mouthPath + '" fill="none" stroke="#FFF8EB" stroke-width="3" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  /**
   * Build Badge SVG Icon (9 unique icons).
   */
  function buildBadgeSvg(badgeId, unlocked) {
    var bg = unlocked ? '#FFD166' : '#323F66';
    var fg = unlocked ? '#0D1220' : '#7E92B8';
    var accent = unlocked ? '#2EE59D' : '#4A5573';
    var glyph = '';

    switch (badgeId) {
      case 'first_fix':
        glyph = '<path d="M34 26 L44 36 L26 54 L16 44 Z" fill="#FF7B7B" stroke="' + fg + '" stroke-width="2.5"/>' +
                '<circle cx="44" cy="24" r="7" fill="#4CC9F0" stroke="' + fg + '" stroke-width="2.5"/>';
        break;
      case 'semicolon_hunter':
        glyph = '<circle cx="32" cy="24" r="5" fill="' + fg + '"/><path d="M34 36 Q35 46 27 50" fill="none" stroke="' + fg + '" stroke-width="5" stroke-linecap="round"/>';
        break;
      case 'brace_master':
        glyph = '<text x="32" y="42" text-anchor="middle" font-family="monospace" font-weight="900" font-size="28" fill="' + fg + '">{ }</text>';
        break;
      case 'header_hero':
        glyph = '<rect x="16" y="20" width="32" height="24" rx="4" fill="#4CC9F0" stroke="' + fg + '" stroke-width="2.5"/>' +
                '<text x="32" y="37" text-anchor="middle" font-family="monospace" font-weight="900" font-size="14" fill="' + fg + '">#h</text>';
        break;
      case 'no_hints_hero':
        glyph = '<circle cx="32" cy="30" r="11" fill="' + accent + '" stroke="' + fg + '" stroke-width="2.5"/>' +
                '<path d="M26 30 L30 34 L38 25" fill="none" stroke="' + fg + '" stroke-width="3" stroke-linecap="round"/>';
        break;
      case 'speedy_sleuth':
        glyph = '<polygon points="34,14 22,34 32,34 28,50 42,28 32,28" fill="#FF7B7B" stroke="' + fg + '" stroke-width="2"/>';
        break;
      case 'perfectionist':
        glyph = '<polygon points="32,14 37,26 50,27 40,36 43,49 32,42 21,49 24,36 14,27 27,26" fill="#2EE59D" stroke="' + fg + '" stroke-width="2.5"/>';
        break;
      case 'boss_slayer':
        glyph = '<path d="M18 44 L24 22 L32 30 L40 22 L46 44 Z" fill="#9B5DE5" stroke="' + fg + '" stroke-width="2.5"/>';
        break;
      case 'case_collector':
        glyph = '<rect x="18" y="16" width="28" height="32" rx="4" fill="#FFF8EB" stroke="' + fg + '" stroke-width="2.5"/>' +
                '<line x1="24" y1="26" x2="40" y2="26" stroke="' + fg + '" stroke-width="2.5"/>' +
                '<line x1="24" y1="34" x2="36" y2="34" stroke="' + fg + '" stroke-width="2.5"/>';
        break;
      default:
        glyph = '<circle cx="32" cy="32" r="10" fill="' + accent + '"/>';
    }

    return (
      '<svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">' +
        '<circle cx="32" cy="32" r="28" fill="' + bg + '" stroke="#0D1220" stroke-width="3"/>' +
        glyph +
      '</svg>'
    );
  }

  /**
   * Build Cosmetic Item Preview SVG for Bit's Wardrobe.
   */
  function buildCosmeticIconSvg(itemId) {
    switch (itemId) {
      case 'mint_cap':
        return '<svg width="48" height="48" viewBox="0 0 64 64" aria-hidden="true"><path d="M14 38 C14 18, 50 18, 50 38 Z" fill="#2EE59D" stroke="#0D1220" stroke-width="3"/><path d="M8 38 Q32 33 56 39 Q54 44 32 41 Q10 43 8 38 Z" fill="#15B878" stroke="#0D1220" stroke-width="2.5"/></svg>';
      case 'golden_cap':
        return '<svg width="48" height="48" viewBox="0 0 64 64" aria-hidden="true"><path d="M14 38 C14 18, 50 18, 50 38 Z" fill="#FFD166" stroke="#0D1220" stroke-width="3"/><path d="M8 38 Q32 33 56 39 Q54 44 32 41 Q10 43 8 38 Z" fill="#E5A922" stroke="#0D1220" stroke-width="2.5"/></svg>';
      case 'round_glasses':
        return '<svg width="48" height="48" viewBox="0 0 64 64" aria-hidden="true"><circle cx="20" cy="34" r="10" fill="rgba(76,201,240,0.3)" stroke="#0D1220" stroke-width="3"/><circle cx="44" cy="34" r="10" fill="rgba(76,201,240,0.3)" stroke="#0D1220" stroke-width="3"/><line x1="30" y1="34" x2="34" y2="34" stroke="#0D1220" stroke-width="3"/></svg>';
      case 'star_scarf':
        return '<svg width="48" height="48" viewBox="0 0 64 64" aria-hidden="true"><path d="M12 24 Q32 34 52 24 L54 34 Q32 44 10 34 Z" fill="#FF7B7B" stroke="#0D1220" stroke-width="3"/><path d="M38 30 L48 30 L50 52 L36 50 Z" fill="#FF7B7B" stroke="#0D1220" stroke-width="3"/><polygon points="43,36 45,40 49,40 46,43 47,47 43,45 39,47 40,43 37,40 41,40" fill="#FFD166"/></svg>';
      case 'rainbow_antenna':
        return '<svg width="48" height="48" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="30" r="20" fill="none" stroke="#2EE59D" stroke-width="3"/><circle cx="32" cy="30" r="14" fill="none" stroke="#4CC9F0" stroke-width="3"/><circle cx="32" cy="30" r="8" fill="#FF7B7B" stroke="#0D1220" stroke-width="2.5"/><line x1="32" y1="38" x2="32" y2="56" stroke="#0D1220" stroke-width="4" stroke-linecap="round"/></svg>';
      default:
        return '';
    }
  }

  /**
   * Build Star SVG (filled or empty).
   */
  function buildStarSvg(filled, large, delayMs) {
    var cls = 'star-icon' + (large ? ' star-icon--lg' : '') + (filled && delayMs !== undefined ? ' anim-star-pop' : '');
    var style = (filled && delayMs !== undefined) ? ' style="animation-delay:' + delayMs + 'ms"' : '';
    var fill = filled ? '#FFD166' : '#253256';
    return (
      '<svg class="' + cls + '"' + style + ' viewBox="0 0 40 40" aria-hidden="true">' +
        '<polygon points="20,3 25,14 37,15 28,23 30,35 20,29 10,35 12,23 3,15 15,14" fill="' + fill + '" stroke="#0D1220" stroke-width="2.8" stroke-linejoin="round"/>' +
      '</svg>'
    );
  }

  /**
   * Animated Laboratory Background SVG
   */
  function renderLabBackground(container) {
    if (!container) return;
    container.innerHTML =
      '<svg width="100%" height="100%" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<defs>' +
          '<pattern id="labGrid" width="48" height="48" patternUnits="userSpaceOnUse">' +
            '<path d="M 48 0 L 0 0 0 48" fill="none" stroke="#1E2B4A" stroke-width="1"/>' +
          '</pattern>' +
        '</defs>' +
        '<rect width="1440" height="900" fill="#111829"/>' +
        '<rect width="1440" height="900" fill="url(#labGrid)" opacity="0.65"/>' +
        // Top lab pipes & circuits
        '<path d="M0 70 H260 L300 110 H520" fill="none" stroke="#223258" stroke-width="10" stroke-linecap="round"/>' +
        '<path d="M1440 85 H1140 L1090 135 H900" fill="none" stroke="#223258" stroke-width="10" stroke-linecap="round"/>' +
        '<circle cx="520" cy="110" r="6" fill="#4CC9F0" class="lab-led"/>' +
        '<circle cx="900" cy="135" r="6" fill="#2EE59D" class="lab-led" style="animation-delay:1.1s"/>' +
        // Left slow gear + shelf
        '<g class="lab-gear" opacity="0.22">' +
          '<circle cx="110" cy="760" r="64" fill="none" stroke="#4CC9F0" stroke-width="14" stroke-dasharray="18 14"/>' +
          '<circle cx="110" cy="760" r="32" fill="none" stroke="#FFD166" stroke-width="8"/>' +
        '</g>' +
        '<g class="lab-gear-rev" opacity="0.18">' +
          '<circle cx="1330" cy="210" r="72" fill="none" stroke="#2EE59D" stroke-width="16" stroke-dasharray="22 14"/>' +
          '<circle cx="1330" cy="210" r="34" fill="none" stroke="#4CC9F0" stroke-width="8"/>' +
        '</g>' +
        // Side monitor decorations (kept low contrast near center)
        '<g opacity="0.28">' +
          '<rect x="34" y="210" width="94" height="66" rx="10" fill="#19233D" stroke="#2E4170" stroke-width="3"/>' +
          '<rect x="46" y="224" width="44" height="6" rx="3" fill="#4CC9F0"/>' +
          '<rect x="46" y="238" width="60" height="6" rx="3" fill="#2EE59D"/>' +
          '<circle cx="112" cy="260" r="4" fill="#FFD166" class="lab-led"/>' +
        '</g>' +
        '<g opacity="0.25">' +
          '<rect x="1310" y="650" width="98" height="72" rx="10" fill="#19233D" stroke="#2E4170" stroke-width="3"/>' +
          '<rect x="1324" y="666" width="52" height="6" rx="3" fill="#FF7B7B"/>' +
          '<rect x="1324" y="680" width="66" height="6" rx="3" fill="#FFD166"/>' +
          '<circle cx="1390" cy="706" r="4" fill="#2EE59D" class="lab-led"/>' +
        '</g>' +
        // Floating gentle symbols
        '<g class="lab-float" opacity="0.22" font-family="monospace" font-weight="900" font-size="38">' +
          '<text x="160" y="150" fill="#FFD166">;</text>' +
          '<text x="1240" y="420" fill="#4CC9F0">{ }</text>' +
          '<text x="210" y="540" fill="#2EE59D">( )</text>' +
          '<text x="1160" y="810" fill="#C39BFF">#include</text>' +
        '</g>' +
      '</svg>';
  }

  /**
   * Illustrated Story Panels (5 panels for Intro Story)
   */
  function buildStoryIllustrationSvg(panelIdx) {
    switch (panelIdx) {
      case 0:
        return '<svg width="100%" viewBox="0 0 360 230" aria-hidden="true">' +
          '<rect width="360" height="230" rx="18" fill="#19233D" stroke="#0D1220" stroke-width="4"/>' +
          '<circle cx="70" cy="60" r="24" fill="#FFD166" stroke="#0D1220" stroke-width="3"/>' +
          '<rect x="48" y="130" width="84" height="75" rx="8" fill="#4CC9F0" stroke="#0D1220" stroke-width="3"/>' +
          '<rect x="150" y="95" width="76" height="110" rx="8" fill="#2EE59D" stroke="#0D1220" stroke-width="3"/>' +
          '<rect x="242" y="120" width="76" height="85" rx="8" fill="#FFD166" stroke="#0D1220" stroke-width="3"/>' +
          '<text x="188" y="152" text-anchor="middle" font-family="monospace" font-weight="900" font-size="22" fill="#0D1220">OK!</text>' +
          '<path d="M20 205 H340" stroke="#0D1220" stroke-width="4"/>' +
          '</svg>';
      case 1:
        return '<svg width="100%" viewBox="0 0 360 230" aria-hidden="true">' +
          '<rect width="360" height="230" rx="18" fill="#23163D" stroke="#0D1220" stroke-width="4"/>' +
          '<g transform="translate(130,45)">' + buildGlitchSvg(1, 100).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g>' +
          '<text x="58" y="84" font-family="monospace" font-weight="900" font-size="30" fill="#FFD166">;</text>' +
          '<text x="278" y="76" font-family="monospace" font-weight="900" font-size="28" fill="#4CC9F0">{ }</text>' +
          '<text x="48" y="176" font-family="monospace" font-weight="900" font-size="18" fill="#FF7B7B">#include</text>' +
          '</svg>';
      case 2:
        return '<svg width="100%" viewBox="0 0 360 230" aria-hidden="true">' +
          '<rect width="360" height="230" rx="18" fill="#1C2233" stroke="#0D1220" stroke-width="4"/>' +
          '<rect x="65" y="48" width="230" height="134" rx="14" fill="#3B4259" stroke="#0D1220" stroke-width="4"/>' +
          '<rect x="82" y="64" width="196" height="92" rx="8" fill="#141824" stroke="#0D1220" stroke-width="3"/>' +
          '<text x="180" y="118" text-anchor="middle" font-family="monospace" font-weight="900" font-size="24" fill="#7E92B8">OFFLINE...</text>' +
          '<circle cx="262" cy="170" r="5" fill="#FF7B7B"/>' +
          '</svg>';
      case 3:
        return '<svg width="100%" viewBox="0 0 360 230" aria-hidden="true">' +
          '<rect width="360" height="230" rx="18" fill="#19233D" stroke="#0D1220" stroke-width="4"/>' +
          '<polygon points="95,48 135,70 135,128 95,160 55,128 55,70" fill="#FFD166" stroke="#0D1220" stroke-width="3.5"/>' +
          '<text x="95" y="108" text-anchor="middle" font-family="monospace" font-weight="900" font-size="22" fill="#0D1220">{C}</text>' +
          '<g transform="translate(182,48)">' + buildBitSvg({ expression: 'happy', size: 128 }).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g>' +
          '</svg>';
      default:
        return '<svg width="100%" viewBox="0 0 360 230" aria-hidden="true">' +
          '<rect width="360" height="230" rx="18" fill="#19233D" stroke="#0D1220" stroke-width="4"/>' +
          '<rect x="200" y="65" width="105" height="120" rx="8" fill="#2EE59D" stroke="#0D1220" stroke-width="3"/>' +
          '<polygon points="195,65 252,26 310,65" fill="#FFD166" stroke="#0D1220" stroke-width="3"/>' +
          '<rect x="234" y="132" width="36" height="53" rx="16" fill="#131A2C" stroke="#0D1220" stroke-width="3"/>' +
          '<g transform="translate(46,65)">' + buildBitSvg({ expression: 'celebrating', size: 120 }).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g>' +
          '</svg>';
    }
  }

  /**
   * Render the Illustrated Winding Kingdom Map SVG with 10 districts that restore as levels complete.
   */
  function renderKingdomMapSvg(container, state, isPresenter, onNodeSelect) {
    if (!container) return;

    // Count completed levels to illuminate background mood
    var completedCount = 0;
    for (var c = 1; c <= 10; c++) {
      if (state.levels[String(c)] && state.levels[String(c)].completed) completedCount++;
    }
    var skyColor = completedCount === 10 ? '#1B3A63' : (completedCount >= 5 ? '#18284A' : '#161C2E');

    // Winding path spline through all 10 districts
    var pathD = 'M 95 345 Q 145 270 200 265 T 315 315 T 430 215 T 540 290 T 645 185 T 755 265 T 865 165 T 970 245 T 1085 120';

    var currentMission = 10;
    for (var m = 1; m <= 10; m++) {
      if (!state.levels[String(m)].completed) {
        currentMission = m;
        break;
      }
    }

    var districtBuildings = DISTRICTS.map(function (d) {
      var done = Boolean(state.levels[String(d.id)] && state.levels[String(d.id)].completed);
      var bFill = done ? (d.id === 10 ? '#FFD166' : '#2EE59D') : '#384159';
      var lightFill = done ? '#FFD166' : '#1E2536';
      var glitchSpark = !done
        ? '<text x="' + (d.x + 28) + '" y="' + (d.y - 34) + '" font-size="14" font-family="monospace" font-weight="900" fill="#FF7B7B">~!</text>'
        : '<circle cx="' + (d.x + 28) + '" cy="' + (d.y - 36) + '" r="4" fill="#FFD166"/>';

      if (d.id === 10) {
        // Royal Castle
        return (
          '<g>' +
            '<rect x="' + (d.x - 36) + '" y="' + (d.y - 68) + '" width="72" height="50" rx="6" fill="' + (done ? '#4CC9F0' : '#323A52') + '" stroke="#0D1220" stroke-width="3"/>' +
            '<polygon points="' + (d.x - 42) + ',' + (d.y - 68) + ' ' + d.x + ',' + (d.y - 104) + ' ' + (d.x + 42) + ',' + (d.y - 68) + '" fill="' + (done ? '#FFD166' : '#4A5573') + '" stroke="#0D1220" stroke-width="3"/>' +
            '<rect x="' + (d.x - 10) + '" y="' + (d.y - 46) + '" width="20" height="28" rx="8" fill="' + lightFill + '" stroke="#0D1220" stroke-width="2.5"/>' +
            glitchSpark +
          '</g>'
        );
      }

      return (
        '<g>' +
          '<rect x="' + (d.x - 24) + '" y="' + (d.y - 54) + '" width="48" height="36" rx="6" fill="' + bFill + '" stroke="#0D1220" stroke-width="2.5"/>' +
          '<rect x="' + (d.x - 8) + '" y="' + (d.y - 44) + '" width="16" height="14" rx="3" fill="' + lightFill + '" stroke="#0D1220" stroke-width="2"/>' +
          glitchSpark +
        '</g>'
      );
    }).join('');

    var nodesMarkup = DISTRICTS.map(function (d) {
      var lvlEntry = state.levels[String(d.id)] || { completed: false, bestStars: 0 };
      var unlocked = isPresenter || d.id === 1 || Boolean(state.levels[String(d.id - 1)] && state.levels[String(d.id - 1)].completed);
      var status = lvlEntry.completed ? 'completed' : (unlocked ? 'available' : 'locked');

      var fill = status === 'completed' ? '#2EE59D' : (status === 'available' ? '#FFD166' : '#4A5573');
      var textColor = status === 'locked' ? '#C2D0F0' : '#0D1220';

      var starsStr = '';
      for (var s = 0; s < 3; s++) {
        var sx = d.x - 16 + s * 16;
        var sy = d.y + 30;
        var sFill = s < lvlEntry.bestStars ? '#FFD166' : '#253256';
        starsStr += '<polygon points="' + sx + ',' + (sy - 6) + ' ' + (sx + 2) + ',' + (sy - 2) + ' ' + (sx + 6) + ',' + (sy - 1) + ' ' + (sx + 3) + ',' + (sy + 2) + ' ' + (sx + 4) + ',' + (sy + 6) + ' ' + sx + ',' + (sy + 4) + ' ' + (sx - 4) + ',' + (sy + 6) + ' ' + (sx - 3) + ',' + (sy + 2) + ' ' + (sx - 6) + ',' + (sy - 1) + ' ' + (sx - 2) + ',' + (sy - 2) + '" fill="' + sFill + '" stroke="#0D1220" stroke-width="1.5"/>';
      }

      var labelSuffix = status === 'completed' ? ('Completed, ' + lvlEntry.bestStars + ' of 3 stars') : (status === 'available' ? 'Available' : 'Locked');

      return (
        '<g class="map-node-btn" data-level-node="' + d.id + '" tabindex="0" role="button" aria-label="Level ' + d.id + ': ' + esc(d.name) + ' (' + labelSuffix + ')">' +
          '<circle class="node-ring" cx="' + d.x + '" cy="' + d.y + '" r="22" fill="' + fill + '" stroke="#0D1220" stroke-width="3.5"/>' +
          '<text x="' + d.x + '" y="' + (d.y + 6) + '" text-anchor="middle" font-family="Trebuchet MS, sans-serif" font-weight="900" font-size="16" fill="' + textColor + '">' + d.id + '</text>' +
          '<rect x="' + (d.x - 54) + '" y="' + (d.y + 42) + '" width="108" height="20" rx="8" fill="#111829" stroke="#0D1220" stroke-width="2"/>' +
          '<text x="' + d.x + '" y="' + (d.y + 56) + '" text-anchor="middle" font-family="Segoe UI, sans-serif" font-weight="800" font-size="10.5" fill="#FFF8EB">' + esc(d.name) + '</text>' +
          starsStr +
        '</g>'
      );
    }).join('');

    var curDist = DISTRICTS[currentMission - 1] || DISTRICTS[0];
    var bitInner = buildBitSvg({ expression: completedCount === 10 ? 'celebrating' : 'happy', size: 54, cosmetics: state.equippedCosmetics })
      .replace(/<svg[^>]*>|<\/svg>/g, '');

    container.innerHTML =
      '<svg class="map-svg" viewBox="0 0 1180 430" role="group" aria-label="Code Kingdom Map with 10 districts">' +
        '<rect width="1180" height="430" rx="18" fill="' + skyColor + '"/>' +
        // Rolling kingdom hills (grey -> vibrant green/teal as levels restore!)
        '<path d="M0 360 Q280 280 560 350 T1180 310 L1180 430 L0 430 Z" fill="' + (completedCount >= 3 ? '#1F4B52' : '#232B3E') + '"/>' +
        '<path d="M0 390 Q420 330 820 390 T1180 370 L1180 430 L0 430 Z" fill="' + (completedCount >= 7 ? '#266A5A' : '#1D2435') + '"/>' +
        // Winding road
        '<path d="' + pathD + '" fill="none" stroke="#0D1220" stroke-width="18" stroke-linecap="round"/>' +
        '<path d="' + pathD + '" fill="none" stroke="' + (completedCount > 0 ? '#FFD166' : '#556080') + '" stroke-width="10" stroke-dasharray="14 12" stroke-linecap="round"/>' +
        districtBuildings +
        nodesMarkup +
        // Bit standing beside current mission
        '<g transform="translate(' + (curDist.x - 58) + ',' + (curDist.y - 34) + ') scale(0.45)">' +
          bitInner +
        '</g>' +
      '</svg>';

    container.querySelectorAll('[data-level-node]').forEach(function (el) {
      function activate() {
        var lvlId = Number(el.getAttribute('data-level-node'));
        if (typeof onNodeSelect === 'function') onNodeSelect(lvlId);
      }
      el.addEventListener('click', activate);
      el.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          activate();
        }
      });
    });
  }

  /**
   * Lightweight <canvas> Confetti Engine (caps particles, pauses when tab hidden, respects reduced motion)
   */
  function createConfettiEngine(canvas) {
    var ctx = canvas ? canvas.getContext('2d') : null;
    var particles = [];
    var rafId = null;
    var sustained = false;
    var COLORS = ['#FFD166', '#2EE59D', '#4CC9F0', '#FF7B7B', '#FFF8EB', '#9B5DE5'];

    function prefersReduced() {
      return root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function resize() {
      if (!canvas) return;
      canvas.width = root.innerWidth;
      canvas.height = root.innerHeight;
    }

    function spawn(count) {
      var cap = sustained ? 105 : 75;
      for (var i = 0; i < count && particles.length < cap; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: sustained ? -10 - Math.random() * 140 : canvas.height * 0.35 + (Math.random() - 0.5) * 100,
          vx: (Math.random() - 0.5) * 6,
          vy: sustained ? (2 + Math.random() * 3.5) : (-4 - Math.random() * 5),
          size: 6 + Math.random() * 6,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.2,
          color: COLORS[Math.floor(Math.random() * COLORS.length)]
        });
      }
    }

    function tick() {
      if (!ctx || !canvas || document.hidden) {
        rafId = null;
        return;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var i = particles.length - 1; i >= 0; i--) {
        var p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += sustained ? 0.04 : 0.16;
        p.rot += p.vRot;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        ctx.restore();

        if (p.y > canvas.height + 20) {
          if (sustained) {
            p.y = -12;
            p.x = Math.random() * canvas.width;
            p.vy = 2 + Math.random() * 3;
          } else {
            particles.splice(i, 1);
          }
        }
      }

      if (particles.length > 0 || sustained) {
        rafId = root.requestAnimationFrame(tick);
      } else {
        rafId = null;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    function burst(count, keepSustained) {
      if (!canvas || !ctx || prefersReduced()) return;
      resize();
      sustained = Boolean(keepSustained);
      spawn(count || 40);
      if (!rafId && !document.hidden) {
        rafId = root.requestAnimationFrame(tick);
      }
    }

    function stop() {
      sustained = false;
      particles = [];
      if (rafId) {
        root.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    if (typeof root.addEventListener === 'function') {
      root.addEventListener('resize', resize);
      document.addEventListener('visibilitychange', function () {
        if (document.hidden && rafId) {
          root.cancelAnimationFrame(rafId);
          rafId = null;
        } else if (!document.hidden && (particles.length > 0 || sustained) && !rafId) {
          rafId = root.requestAnimationFrame(tick);
        }
      });
    }

    return {
      burst: burst,
      stop: stop
    };
  }

  root.SyntaxUI = {
    DISTRICTS: DISTRICTS,
    buildBitSvg: buildBitSvg,
    buildGlitchSvg: buildGlitchSvg,
    buildBadgeSvg: buildBadgeSvg,
    buildCosmeticIconSvg: buildCosmeticIconSvg,
    buildStarSvg: buildStarSvg,
    renderLabBackground: renderLabBackground,
    buildStoryIllustrationSvg: buildStoryIllustrationSvg,
    renderKingdomMapSvg: renderKingdomMapSvg,
    createConfettiEngine: createConfettiEngine
  };
})(typeof window !== 'undefined' ? window : globalThis);
