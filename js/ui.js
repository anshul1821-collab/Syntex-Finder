/**
 * Syntax Fixer — UI Renderers, Inline SVG Artwork (Bit, Glitch, Studio, Map, Badges) & Confetti
 * Bright, cheerful, Duolingo / Khan-Kids inspired visual theme.
 */
(function (root) {
  'use strict';

  var DISTRICTS = [
    { id: 1, name: 'Welcome Gate', x: 95, y: 338, accent: '#FFD24C' },
    { id: 2, name: 'Printer Workshop', x: 202, y: 262, accent: '#FF8A5B' },
    { id: 3, name: 'The Bridge', x: 316, y: 315, accent: '#39D996' },
    { id: 4, name: 'The Library', x: 430, y: 215, accent: '#C7B8FF' },
    { id: 5, name: 'The Engine Room', x: 540, y: 288, accent: '#FF9EC7' },
    { id: 6, name: 'Variable Vault', x: 646, y: 186, accent: '#74D2F7' },
    { id: 7, name: 'Clockwork Factory', x: 756, y: 264, accent: '#FFD24C' },
    { id: 8, name: 'Crossroads Tower', x: 866, y: 168, accent: '#FF8A5B' },
    { id: 9, name: 'Academy Tower', x: 970, y: 244, accent: '#C7B8FF' },
    { id: 10, name: 'Royal Castle', x: 1084, y: 122, accent: '#FF9EC7' }
  ];

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Build Bit the Detective Robot inline SVG (Pastel Code Quest white-and-lavender robot
   * with purple headphones, glowing antenna, </> chest screen, pointing toward the code).
   * Expressions: neutral, thinking, happy, worried, celebrating
   */
  var bitSvgCounter = 0;

  function buildBitSvg(opts) {
    bitSvgCounter += 1;
    var uid = 'b' + bitSvgCounter;
    var bodyGradId = 'bitBodyGrad_' + uid;
    var phoneGradId = 'bitPhoneGrad_' + uid;
    var screenGradId = 'bitScreenGrad_' + uid;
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

    // Default look matches the friendly white-and-lavender headphone robot;
    // equipped cap cosmetics sit cleanly on top of Bit's head.
    var capSvg = '';
    var ink = '#3B2A63';
    if (cosmetics.cap === 'golden_cap') {
      capSvg = '<path d="M35 37 C35 21, 85 21, 85 37 Z" fill="#FFC93C" stroke="' + ink + '" stroke-width="2.6"/>' +
        '<path d="M27 37 Q60 32 95 38 Q92 43 60 40 Q29 42 27 37 Z" fill="#FF9F1C" stroke="' + ink + '" stroke-width="2.2"/>' +
        '<circle cx="60" cy="28" r="3.4" fill="#FFF9F2" stroke="' + ink + '" stroke-width="1.6"/>';
    } else if (cosmetics.cap === 'mint_cap') {
      capSvg = '<path d="M35 37 C35 21, 85 21, 85 37 Z" fill="#7ED6A5" stroke="' + ink + '" stroke-width="2.6"/>' +
        '<path d="M27 37 Q60 32 95 38 Q92 43 60 40 Q29 42 27 37 Z" fill="#248F59" stroke="' + ink + '" stroke-width="2.2"/>' +
        '<circle cx="60" cy="28" r="3.4" fill="#FFF9F2" stroke="' + ink + '" stroke-width="1.6"/>';
    }

    // Glowing antenna bulb
    var hasRainbow = cosmetics.antenna === 'rainbow_antenna';
    var antennaColor = hasRainbow ? '#FF9EC7' : (expr === 'worried' ? '#FF8EA8' : '#FFC93C');
    var rainbowRing = hasRainbow
      ? '<circle cx="48" cy="14" r="10.5" fill="none" stroke="#7ED6A5" stroke-width="2.5" stroke-dasharray="5 3"/>' +
        '<circle cx="48" cy="14" r="14" fill="none" stroke="#B79DF7" stroke-width="2" opacity="0.9"/>'
      : '<circle cx="48" cy="14" r="10.5" fill="#FFC93C" opacity="0.28"/>';

    var eyesSvg = '';
    var mouthSvg = '';
    var browsSvg = '';
    var cheeksSvg = '<ellipse cx="39" cy="67" rx="4.6" ry="2.8" fill="#FFB8CE" opacity="0.72"/>' +
                    '<ellipse cx="81" cy="67" rx="4.6" ry="2.8" fill="#FFB8CE" opacity="0.72"/>';

    if (expr === 'happy' || expr === 'celebrating') {
      eyesSvg = expr === 'celebrating'
        ? '<polygon points="45,49 47,54 52,54 48,57 49,62 45,59 41,62 42,57 38,54 43,54" fill="#FFC93C"/>' +
          '<polygon points="75,49 77,54 82,54 78,57 79,62 75,59 71,62 72,57 68,54 73,54" fill="#FFC93C"/>'
        : '<path d="M39 59 Q45 50 51 59" fill="none" stroke="#7ED6A5" stroke-width="3.6" stroke-linecap="round"/>' +
          '<path d="M69 59 Q75 50 81 59" fill="none" stroke="#7ED6A5" stroke-width="3.6" stroke-linecap="round"/>';
      mouthSvg = expr === 'celebrating'
        ? '<path d="M50 67 Q60 77 70 67 Z" fill="#FFC93C" stroke="#FFFFFF" stroke-width="1.2"/>'
        : '<path d="M50 66 Q60 75 70 66" fill="none" stroke="#7ED6A5" stroke-width="3" stroke-linecap="round"/>';
    } else if (expr === 'worried') {
      eyesSvg = '<g class="bit-eyes-blink">' +
        '<circle cx="45" cy="57" r="5.2" fill="#FFD1D9"/>' +
        '<circle cx="75" cy="57" r="5.2" fill="#FFD1D9"/>' +
        '<circle cx="45" cy="57" r="2.2" fill="' + ink + '"/>' +
        '<circle cx="75" cy="57" r="2.2" fill="' + ink + '"/>' +
        '</g>';
      browsSvg = '<path d="M38 49 L50 47" stroke="#FFF9F2" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M82 49 L70 47" stroke="#FFF9F2" stroke-width="2.4" stroke-linecap="round"/>';
      mouthSvg = '<path d="M50 69 Q55 65 60 69 Q65 73 70 69" fill="none" stroke="#FFD1D9" stroke-width="2.6" stroke-linecap="round"/>';
    } else if (expr === 'thinking') {
      eyesSvg = '<g class="bit-eyes-blink">' +
        '<circle cx="45" cy="56" r="4.9" fill="#FFC93C"/>' +
        '<circle cx="75" cy="56" r="4.9" fill="#FFC93C"/>' +
        '<circle cx="46.5" cy="54.2" r="1.9" fill="#FFFFFF"/>' +
        '<circle cx="76.5" cy="54.2" r="1.9" fill="#FFFFFF"/>' +
        '</g>';
      browsSvg = '<path d="M39 48 L50 47" stroke="#FFF9F2" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M69 46 Q75 42 81 46" fill="none" stroke="#FFF9F2" stroke-width="2.4" stroke-linecap="round"/>';
      mouthSvg = '<path d="M52 69 L68 67" fill="none" stroke="#FFC93C" stroke-width="2.8" stroke-linecap="round"/>';
    } else {
      eyesSvg = '<g class="bit-eyes-blink">' +
        '<path d="M39 58 Q45 51 51 58" fill="none" stroke="#8CE8FF" stroke-width="3.6" stroke-linecap="round"/>' +
        '<path d="M69 58 Q75 51 81 58" fill="none" stroke="#8CE8FF" stroke-width="3.6" stroke-linecap="round"/>' +
        '</g>';
      mouthSvg = '<path d="M51 66 Q60 74 69 66" fill="none" stroke="#A6EEFF" stroke-width="3" stroke-linecap="round"/>';
    }

    var glassesSvg = cosmetics.glasses === 'round_glasses'
      ? '<circle cx="45" cy="57" r="9.5" fill="none" stroke="#FFC93C" stroke-width="2.8"/>' +
        '<circle cx="75" cy="57" r="9.5" fill="none" stroke="#FFC93C" stroke-width="2.8"/>' +
        '<line x1="54.5" y1="57" x2="65.5" y2="57" stroke="#FFC93C" stroke-width="2.8"/>'
      : '';

    var scarfSvg = cosmetics.scarf === 'star_scarf'
      ? '<path d="M36 82 Q60 90 84 82 L86 90 Q60 97 34 90 Z" fill="#FFB8CE" stroke="' + ink + '" stroke-width="2.2"/>' +
        '<path d="M69 86 L77 86 L80 102 L68 100 Z" fill="#FFB8CE" stroke="' + ink + '" stroke-width="2.2"/>' +
        '<polygon points="74,90 75.5,93 78.5,93 76,95 77,98 74,96 71,98 72,95 69.5,93 72.5,93" fill="#FFC93C"/>'
      : '';

    var armClass = waving ? 'bit-arm-wave' : '';

    return (
      '<svg class="bit-svg ' + animClass + '" width="' + size + '" height="' + size + '" viewBox="0 0 126 120" role="img" aria-label="Bit the Syntax Detective Robot looking ' + esc(expr) + '">' +
        '<defs>' +
          '<linearGradient id="' + bodyGradId + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
            '<stop offset="0%" stop-color="#FFFFFF"/>' +
            '<stop offset="100%" stop-color="#E7DFFF"/>' +
          '</linearGradient>' +
          '<linearGradient id="' + phoneGradId + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
            '<stop offset="0%" stop-color="#9B7DF0"/>' +
            '<stop offset="100%" stop-color="#6B4CD1"/>' +
          '</linearGradient>' +
          '<linearGradient id="' + screenGradId + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
            '<stop offset="0%" stop-color="#4A3878"/>' +
            '<stop offset="100%" stop-color="#2D204D"/>' +
          '</linearGradient>' +
        '</defs>' +
        // Antenna tilted slightly like reference
        '<line x1="51" y1="33" x2="48" y2="16" stroke="' + ink + '" stroke-width="3.6" stroke-linecap="round"/>' +
        rainbowRing +
        '<circle cx="48" cy="14" r="6" fill="' + antennaColor + '" stroke="#D98007" stroke-width="2"/>' +
        '<circle cx="46" cy="12" r="2" fill="#FFFDF5" opacity="0.9"/>' +
        // Cute side energy rays
        '<g opacity="0.85" stroke="#FFC93C" stroke-width="2.6" stroke-linecap="round">' +
          '<line x1="94" y1="22" x2="102" y2="17"/>' +
          '<line x1="98" y1="31" x2="108" y2="29"/>' +
        '</g>' +
        // Little rounded feet / base shadow
        '<ellipse cx="60" cy="114" rx="28" ry="5" fill="rgba(91,63,140,0.16)"/>' +
        '<rect x="42" y="104" width="14" height="10" rx="5" fill="#D8CCFA" stroke="' + ink + '" stroke-width="2.2"/>' +
        '<rect x="64" y="104" width="14" height="10" rx="5" fill="#D8CCFA" stroke="' + ink + '" stroke-width="2.2"/>' +
        // Left resting arm
        '<path d="M38 89 Q26 95 29 106" fill="none" stroke="' + ink + '" stroke-width="10" stroke-linecap="round"/>' +
        '<path d="M38 89 Q26 95 29 106" fill="none" stroke="url(#' + bodyGradId + ')" stroke-width="5.5" stroke-linecap="round"/>' +
        '<circle cx="30" cy="107" r="5" fill="#E7DFFF" stroke="' + ink + '" stroke-width="2.2"/>' +
        // Pointing / waving right arm aiming toward the code!
        '<g class="' + armClass + '">' +
          '<path d="M82 90 Q98 84 111 71" fill="none" stroke="' + ink + '" stroke-width="10" stroke-linecap="round"/>' +
          '<path d="M82 90 Q98 84 111 71" fill="none" stroke="url(#' + bodyGradId + ')" stroke-width="5.5" stroke-linecap="round"/>' +
          '<circle cx="112" cy="70" r="5.5" fill="#FFFFFF" stroke="' + ink + '" stroke-width="2.2"/>' +
          '<path d="M114 67 L120 62" stroke="' + ink + '" stroke-width="3.6" stroke-linecap="round"/>' +
          '<path d="M114 67 L120 62" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>' +
        '</g>' +
        // Rounded Body chassis with </> badge
        '<rect x="37" y="81" width="46" height="27" rx="14" fill="url(#' + bodyGradId + ')" stroke="' + ink + '" stroke-width="2.6"/>' +
        '<rect x="47" y="87" width="26" height="15" rx="6" fill="#6E4ED6" stroke="' + ink + '" stroke-width="2"/>' +
        '<text x="60" y="98.5" text-anchor="middle" font-family="monospace" font-weight="900" font-size="10.5" fill="#FFFFFF">&lt;/&gt;</text>' +
        // Headphones earcups
        '<rect x="17" y="48" width="12" height="24" rx="6" fill="url(#' + phoneGradId + ')" stroke="' + ink + '" stroke-width="2.4"/>' +
        '<rect x="91" y="48" width="12" height="24" rx="6" fill="url(#' + phoneGradId + ')" stroke="' + ink + '" stroke-width="2.4"/>' +
        '<rect x="20" y="54" width="3" height="12" rx="1.5" fill="#C9B8FF" opacity="0.7"/>' +
        '<rect x="97" y="54" width="3" height="12" rx="1.5" fill="#C9B8FF" opacity="0.7"/>' +
        // Rounded white-and-lavender Head
        '<rect x="27" y="34" width="66" height="50" rx="22" fill="url(#' + bodyGradId + ')" stroke="' + ink + '" stroke-width="2.6"/>' +
        // Gloss highlight on top of head
        '<path d="M41 40 Q60 36 78 40" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.85"/>' +
        // Dark indigo rounded face screen
        '<rect x="34" y="43" width="52" height="34" rx="14" fill="url(#' + screenGradId + ')" stroke="' + ink + '" stroke-width="2.2"/>' +
        cheeksSvg +
        browsSvg +
        eyesSvg +
        mouthSvg +
        glassesSvg +
        capSvg +
        scarfSvg +
      '</svg>'
    );
  }

  /**
   * Build playful mischievous Glitch boss SVG (bright coral/lavender/pink tones).
   */
  function buildGlitchSvg(phase, size) {
    var sz = size || 92;
    var p = phase || 1;
    var ink = '#2B2338';
    var shield = p === 1
      ? '<polygon points="50,4 92,24 92,74 50,96 8,74 8,24" fill="rgba(255,210,76,0.22)" stroke="#FF8A5B" stroke-width="3" stroke-dasharray="6 4"/>'
      : '';
    var bodyColor = p === 3 ? '#FF7BA9' : (p === 2 ? '#FF8A5B' : '#B39DF7');
    var eyeColor = p === 3 ? '#FFD24C' : '#39D996';
    var mouthPath = p === 1
      ? 'M34 62 Q50 54 66 62'
      : (p === 2 ? 'M32 60 L40 66 L48 59 L56 66 L68 59' : 'M35 66 Q50 56 65 66');

    return (
      '<svg class="glitch-boss-anim" width="' + sz + '" height="' + sz + '" viewBox="0 0 100 100" role="img" aria-label="The Glitch virus boss in phase ' + p + '">' +
        shield +
        '<rect x="14" y="54" width="12" height="8" rx="3" fill="' + bodyColor + '" stroke="' + ink + '" stroke-width="2.4"/>' +
        '<rect x="74" y="54" width="12" height="8" rx="3" fill="' + bodyColor + '" stroke="' + ink + '" stroke-width="2.4"/>' +
        '<rect x="26" y="78" width="10" height="12" rx="3" fill="' + bodyColor + '" stroke="' + ink + '" stroke-width="2.4"/>' +
        '<rect x="64" y="78" width="10" height="12" rx="3" fill="' + bodyColor + '" stroke="' + ink + '" stroke-width="2.4"/>' +
        '<path d="M24 38 L34 22 L48 28 L62 20 L74 34 L82 48 L76 74 L58 82 L40 80 L22 72 L18 50 Z" fill="' + bodyColor + '" stroke="' + ink + '" stroke-width="2.8"/>' +
        '<rect x="26" y="34" width="7" height="7" rx="1.5" fill="#FFD24C"/>' +
        '<rect x="66" y="38" width="6" height="6" rx="1.5" fill="#74D2F7"/>' +
        '<polygon points="33,44 45,48 35,54" fill="' + eyeColor + '" stroke="' + ink + '" stroke-width="2"/>' +
        '<polygon points="67,44 55,48 65,54" fill="' + eyeColor + '" stroke="' + ink + '" stroke-width="2"/>' +
        '<path d="' + mouthPath + '" fill="none" stroke="' + ink + '" stroke-width="3" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  /**
   * Build Colourful Badge SVG Icons (9 unique icons).
   */
  function buildBadgeSvg(badgeId, unlocked) {
    var paletteMap = {
      first_fix: '#FFD24C',
      semicolon_hunter: '#FF8A5B',
      brace_master: '#39D996',
      header_hero: '#C7B8FF',
      no_hints_hero: '#FF9EC7',
      speedy_sleuth: '#FFD24C',
      perfectionist: '#39D996',
      boss_slayer: '#FF8A5B',
      case_collector: '#74D2F7'
    };
    var bg = unlocked ? (paletteMap[badgeId] || '#FFD24C') : '#F1ECF7';
    var fg = unlocked ? '#2B2338' : '#9B91AD';
    var accent = unlocked ? '#39D996' : '#DCD4E8';
    var glyph = '';

    switch (badgeId) {
      case 'first_fix':
        glyph = '<path d="M34 26 L44 36 L26 54 L16 44 Z" fill="#FF9EC7" stroke="' + fg + '" stroke-width="2.4"/>' +
                '<circle cx="44" cy="24" r="7" fill="#74D2F7" stroke="' + fg + '" stroke-width="2.4"/>';
        break;
      case 'semicolon_hunter':
        glyph = '<circle cx="32" cy="24" r="5" fill="' + fg + '"/><path d="M34 36 Q35 46 27 50" fill="none" stroke="' + fg + '" stroke-width="5" stroke-linecap="round"/>';
        break;
      case 'brace_master':
        glyph = '<text x="32" y="42" text-anchor="middle" font-family="monospace" font-weight="900" font-size="28" fill="' + fg + '">{ }</text>';
        break;
      case 'header_hero':
        glyph = '<rect x="16" y="20" width="32" height="24" rx="5" fill="#FFFFFF" stroke="' + fg + '" stroke-width="2.4"/>' +
                '<text x="32" y="37" text-anchor="middle" font-family="monospace" font-weight="900" font-size="14" fill="' + fg + '">#h</text>';
        break;
      case 'no_hints_hero':
        glyph = '<circle cx="32" cy="30" r="11" fill="' + accent + '" stroke="' + fg + '" stroke-width="2.4"/>' +
                '<path d="M26 30 L30 34 L38 25" fill="none" stroke="' + fg + '" stroke-width="3" stroke-linecap="round"/>';
        break;
      case 'speedy_sleuth':
        glyph = '<polygon points="34,14 22,34 32,34 28,50 42,28 32,28" fill="#FF8A5B" stroke="' + fg + '" stroke-width="2"/>';
        break;
      case 'perfectionist':
        glyph = '<polygon points="32,14 37,26 50,27 40,36 43,49 32,42 21,49 24,36 14,27 27,26" fill="#FFD24C" stroke="' + fg + '" stroke-width="2.4"/>';
        break;
      case 'boss_slayer':
        glyph = '<path d="M18 44 L24 22 L32 30 L40 22 L46 44 Z" fill="#FFD24C" stroke="' + fg + '" stroke-width="2.4"/>';
        break;
      case 'case_collector':
        glyph = '<rect x="18" y="16" width="28" height="32" rx="5" fill="#FFFFFF" stroke="' + fg + '" stroke-width="2.4"/>' +
                '<line x1="24" y1="26" x2="40" y2="26" stroke="' + fg + '" stroke-width="2.5"/>' +
                '<line x1="24" y1="34" x2="36" y2="34" stroke="' + fg + '" stroke-width="2.5"/>';
        break;
      default:
        glyph = '<circle cx="32" cy="32" r="10" fill="' + accent + '"/>';
    }

    return (
      '<svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">' +
        '<circle cx="32" cy="32" r="28" fill="' + bg + '" stroke="' + (unlocked ? '#2B2338' : '#C6BCD8') + '" stroke-width="2.6"/>' +
        glyph +
      '</svg>'
    );
  }

  /**
   * Build Cosmetic Item Preview SVG for Bit's Wardrobe.
   */
  function buildCosmeticIconSvg(itemId) {
    var ink = '#2B2338';
    switch (itemId) {
      case 'mint_cap':
        return '<svg width="48" height="48" viewBox="0 0 64 64" aria-hidden="true"><path d="M14 38 C14 18, 50 18, 50 38 Z" fill="#39D996" stroke="' + ink + '" stroke-width="2.6"/><path d="M8 38 Q32 33 56 39 Q54 44 32 41 Q10 43 8 38 Z" fill="#1BAE71" stroke="' + ink + '" stroke-width="2.2"/></svg>';
      case 'golden_cap':
        return '<svg width="48" height="48" viewBox="0 0 64 64" aria-hidden="true"><path d="M14 38 C14 18, 50 18, 50 38 Z" fill="#FFD24C" stroke="' + ink + '" stroke-width="2.6"/><path d="M8 38 Q32 33 56 39 Q54 44 32 41 Q10 43 8 38 Z" fill="#D9A112" stroke="' + ink + '" stroke-width="2.2"/></svg>';
      case 'round_glasses':
        return '<svg width="48" height="48" viewBox="0 0 64 64" aria-hidden="true"><circle cx="20" cy="34" r="10" fill="rgba(116,210,247,0.35)" stroke="' + ink + '" stroke-width="2.6"/><circle cx="44" cy="34" r="10" fill="rgba(116,210,247,0.35)" stroke="' + ink + '" stroke-width="2.6"/><line x1="30" y1="34" x2="34" y2="34" stroke="' + ink + '" stroke-width="2.6"/></svg>';
      case 'star_scarf':
        return '<svg width="48" height="48" viewBox="0 0 64 64" aria-hidden="true"><path d="M12 24 Q32 34 52 24 L54 34 Q32 44 10 34 Z" fill="#FF9EC7" stroke="' + ink + '" stroke-width="2.6"/><path d="M38 30 L48 30 L50 52 L36 50 Z" fill="#FF9EC7" stroke="' + ink + '" stroke-width="2.6"/><polygon points="43,36 45,40 49,40 46,43 47,47 43,45 39,47 40,43 37,40 41,40" fill="#FFD24C"/></svg>';
      case 'rainbow_antenna':
        return '<svg width="48" height="48" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="30" r="20" fill="none" stroke="#39D996" stroke-width="3"/><circle cx="32" cy="30" r="14" fill="none" stroke="#C7B8FF" stroke-width="3"/><circle cx="32" cy="30" r="8" fill="#FF9EC7" stroke="' + ink + '" stroke-width="2.4"/><line x1="32" y1="38" x2="32" y2="56" stroke="' + ink + '" stroke-width="3.6" stroke-linecap="round"/></svg>';
      default:
        return '';
    }
  }

  /**
   * Build Star SVG (glossy sunny yellow-orange or soft empty).
   */
  function buildStarSvg(filled, large, delayMs) {
    var cls = 'star-icon' + (large ? ' star-icon--lg' : '') + (filled && delayMs !== undefined ? ' anim-star-pop' : '');
    var style = (filled && delayMs !== undefined) ? ' style="animation-delay:' + delayMs + 'ms"' : '';
    var fill = filled ? '#FFC93C' : '#F2E8DE';
    var stroke = filled ? '#D98007' : '#D5C3E8';
    var shine = filled
      ? '<polygon points="20,7 23,14 31,15 24,18 20,14 16,18 9,15 17,14" fill="#FFF3A8" opacity="0.72"/>'
      : '';
    return (
      '<svg class="' + cls + '"' + style + ' viewBox="0 0 40 40" aria-hidden="true">' +
        '<polygon points="20,3 25,14 37,15 28,23 30,35 20,29 10,35 12,23 3,15 15,14" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.6" stroke-linejoin="round"/>' +
        shine +
      '</svg>'
    );
  }

  /**
   * Pastel Code Quest Decorative Background SVG:
   * Peach-to-cream sky, soft pink/lavender clouds, distant castle silhouettes,
   * rolling pastel hills, twinkling sparkles and tiny stars (pointer-events: none).
   */
  function renderLabBackground(container) {
    if (!container) return;
    container.innerHTML =
      '<svg width="100%" height="100%" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="pastelSky" x1="0%" y1="0%" x2="0%" y2="100%">' +
            '<stop offset="0%" stop-color="#FFE8D6"/>' +
            '<stop offset="32%" stop-color="#FDE3F0"/>' +
            '<stop offset="68%" stop-color="#EFE7FF"/>' +
            '<stop offset="100%" stop-color="#FFF6EC"/>' +
          '</linearGradient>' +
          '<linearGradient id="hillBack" x1="0%" y1="0%" x2="0%" y2="100%">' +
            '<stop offset="0%" stop-color="#E5DAFF"/>' +
            '<stop offset="100%" stop-color="#D7EEDC"/>' +
          '</linearGradient>' +
          '<linearGradient id="hillMid" x1="0%" y1="0%" x2="0%" y2="100%">' +
            '<stop offset="0%" stop-color="#D8F0CC"/>' +
            '<stop offset="100%" stop-color="#F7EFA8"/>' +
          '</linearGradient>' +
          '<linearGradient id="hillFront" x1="0%" y1="0%" x2="0%" y2="100%">' +
            '<stop offset="0%" stop-color="#FBE8B8"/>' +
            '<stop offset="100%" stop-color="#FFF6EC"/>' +
          '</linearGradient>' +
        '</defs>' +
        // Peach-pink-lavender sky
        '<rect width="1440" height="900" fill="url(#pastelSky)"/>' +
        // Soft fluffy clouds
        '<g fill="#FFFFFF" opacity="0.72">' +
          '<ellipse cx="185" cy="185" rx="74" ry="26"/><ellipse cx="235" cy="172" rx="46" ry="26"/><ellipse cx="145" cy="192" rx="40" ry="19"/>' +
          '<ellipse cx="1220" cy="160" rx="82" ry="28"/><ellipse cx="1165" cy="148" rx="44" ry="24"/><ellipse cx="1272" cy="166" rx="46" ry="20"/>' +
          '<ellipse cx="720" cy="128" rx="68" ry="22"/><ellipse cx="762" cy="118" rx="42" ry="22"/>' +
          '<ellipse cx="1010" cy="245" rx="58" ry="19"/><ellipse cx="445" cy="238" rx="54" ry="18"/>' +
        '</g>' +
        // Left distant pastel castle silhouette
        '<g transform="translate(52,320)" opacity="0.58">' +
          '<rect x="12" y="128" width="110" height="190" rx="4" fill="#D5C8F5"/>' +
          '<rect x="0" y="92" width="38" height="226" rx="4" fill="#C9B9EE"/>' +
          '<polygon points="-5,92 19,44 43,92" fill="#B5A1E8"/>' +
          '<rect x="96" y="106" width="38" height="212" rx="4" fill="#C9B9EE"/>' +
          '<polygon points="91,106 115,62 139,106" fill="#B5A1E8"/>' +
          '<rect x="48" y="66" width="38" height="252" rx="4" fill="#CFC0F2"/>' +
          '<polygon points="43,66 67,16 91,66" fill="#BFA8EE"/>' +
          '<line x1="67" y1="16" x2="67" y2="0" stroke="#9F85DE" stroke-width="3"/>' +
          '<polygon points="67,0 84,6 67,12" fill="#FFB8CE"/>' +
          '<rect x="61" y="98" width="12" height="22" rx="6" fill="#FFFFFF" opacity="0.65"/>' +
          '<rect x="14" y="122" width="10" height="18" rx="5" fill="#FFFFFF" opacity="0.6"/>' +
          '<rect x="110" y="138" width="10" height="18" rx="5" fill="#FFFFFF" opacity="0.6"/>' +
        '</g>' +
        // Right distant pastel castle tower silhouette
        '<g transform="translate(1258,365)" opacity="0.56">' +
          '<rect x="16" y="120" width="90" height="180" rx="4" fill="#D7C9F6"/>' +
          '<rect x="38" y="64" width="44" height="236" rx="4" fill="#CBB8F0"/>' +
          '<polygon points="30,64 60,12 90,64" fill="#B49AE6"/>' +
          '<line x1="60" y1="12" x2="60" y2="-6" stroke="#9F85DE" stroke-width="3"/>' +
          '<polygon points="60,-6 78,1 60,8" fill="#FFC93C"/>' +
          '<rect x="0" y="156" width="34" height="144" rx="4" fill="#CBB8F0"/>' +
          '<polygon points="-5,156 17,124 39,156" fill="#F2B8D4"/>' +
          '<rect x="53" y="92" width="14" height="24" rx="7" fill="#FFFFFF" opacity="0.65"/>' +
        '</g>' +
        // Layered rolling pastel hills
        '<path d="M0 605 Q290 500 590 590 T1180 560 T1440 545 L1440 900 L0 900 Z" fill="url(#hillBack)" opacity="0.72"/>' +
        '<path d="M0 650 Q380 575 740 675 T1440 625 L1440 900 L0 900 Z" fill="url(#hillMid)" opacity="0.82"/>' +
        '<path d="M0 735 Q420 695 860 760 T1440 718 L1440 900 L0 900 Z" fill="url(#hillFront)" opacity="0.9"/>' +
        // Soft pastel meadow bushes & tiny blossoms
        '<g opacity="0.78">' +
          '<circle cx="48" cy="672" r="34" fill="#B9E3BA"/>' +
          '<circle cx="94" cy="688" r="24" fill="#C9EBC9"/>' +
          '<circle cx="1378" cy="662" r="38" fill="#B9E3BA"/>' +
          '<circle cx="1330" cy="680" r="26" fill="#C9EBC9"/>' +
          '<circle cx="290" cy="790" r="5" fill="#FF9EC7"/>' +
          '<circle cx="310" cy="804" r="4" fill="#FFC93C"/>' +
          '<circle cx="1115" cy="780" r="5" fill="#FF9EC7"/>' +
          '<circle cx="1136" cy="798" r="4" fill="#FFC93C"/>' +
        '</g>' +
        // Twinkling sparkles & stars
        '<g class="pastel-twinkle">' +
          '<path d="M268 250 L272 260 L282 264 L272 268 L268 278 L264 268 L254 264 L264 260 Z" fill="#FFC93C" opacity="0.85"/>' +
          '<path d="M1140 285 L1143 293 L1151 296 L1143 299 L1140 307 L1137 299 L1129 296 L1137 293 Z" fill="#FF9EC7" opacity="0.8"/>' +
          '<path d="M405 142 L408 148 L414 151 L408 154 L405 160 L402 154 L396 151 L402 148 Z" fill="#FFFFFF" opacity="0.9"/>' +
          '<path d="M980 155 L983 161 L989 164 L983 167 L980 173 L977 167 L971 164 L977 161 Z" fill="#FFC93C" opacity="0.82"/>' +
          '<circle cx="145" cy="300" r="4" fill="#FFFFFF" opacity="0.85"/>' +
          '<circle cx="1310" cy="242" r="4.5" fill="#FFFFFF" opacity="0.85"/>' +
          '<circle cx="525" cy="196" r="3.5" fill="#B79DF7" opacity="0.65"/>' +
          '<circle cx="888" cy="190" r="3.5" fill="#FFC93C" opacity="0.72"/>' +
        '</g>' +
      '</svg>';
  }

  /**
   * Cheerful Illustrated Story Panels (5 comic panels)
   */
  function buildStoryIllustrationSvg(panelIdx) {
    var ink = '#2B2338';
    switch (panelIdx) {
      case 0:
        return '<svg width="100%" viewBox="0 0 360 230" aria-hidden="true">' +
          '<rect width="360" height="230" rx="22" fill="#FFF3DD" stroke="#FFD24C" stroke-width="4"/>' +
          '<circle cx="72" cy="58" r="26" fill="#FFD24C"/>' +
          '<rect x="44" y="130" width="84" height="72" rx="12" fill="#FF9EC7" stroke="' + ink + '" stroke-width="2.6"/>' +
          '<rect x="148" y="96" width="78" height="106" rx="12" fill="#39D996" stroke="' + ink + '" stroke-width="2.6"/>' +
          '<rect x="244" y="122" width="76" height="80" rx="12" fill="#C7B8FF" stroke="' + ink + '" stroke-width="2.6"/>' +
          '<text x="187" y="154" text-anchor="middle" font-family="monospace" font-weight="900" font-size="22" fill="' + ink + '">OK!</text>' +
          '<path d="M22 204 H338" stroke="#E5B97A" stroke-width="5" stroke-linecap="round"/>' +
          '</svg>';
      case 1:
        return '<svg width="100%" viewBox="0 0 360 230" aria-hidden="true">' +
          '<rect width="360" height="230" rx="22" fill="#FFF0F6" stroke="#FF9EC7" stroke-width="4"/>' +
          '<g transform="translate(130,45)">' + buildGlitchSvg(1, 100).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g>' +
          '<text x="58" y="84" font-family="monospace" font-weight="900" font-size="32" fill="#FF8A5B">;</text>' +
          '<text x="272" y="76" font-family="monospace" font-weight="900" font-size="28" fill="#9079E8">{ }</text>' +
          '<text x="40" y="182" font-family="monospace" font-weight="900" font-size="18" fill="#1BAE71">#include</text>' +
          '</svg>';
      case 2:
        return '<svg width="100%" viewBox="0 0 360 230" aria-hidden="true">' +
          '<rect width="360" height="230" rx="22" fill="#F3EEFF" stroke="#C7B8FF" stroke-width="4"/>' +
          '<rect x="65" y="48" width="230" height="134" rx="18" fill="#FFFFFF" stroke="' + ink + '" stroke-width="3"/>' +
          '<rect x="82" y="64" width="196" height="92" rx="10" fill="#FFE8D6" stroke="' + ink + '" stroke-width="2.4"/>' +
          '<text x="180" y="118" text-anchor="middle" font-family="monospace" font-weight="900" font-size="22" fill="#C22E78">SLEEPING...</text>' +
          '<circle cx="262" cy="170" r="5.5" fill="#FF8A5B"/>' +
          '</svg>';
      case 3:
        return '<svg width="100%" viewBox="0 0 360 230" aria-hidden="true">' +
          '<rect width="360" height="230" rx="22" fill="#E6FBF2" stroke="#39D996" stroke-width="4"/>' +
          '<polygon points="95,48 135,70 135,128 95,160 55,128 55,70" fill="#FFD24C" stroke="' + ink + '" stroke-width="3"/>' +
          '<text x="95" y="108" text-anchor="middle" font-family="monospace" font-weight="900" font-size="22" fill="' + ink + '">{C}</text>' +
          '<g transform="translate(182,48)">' + buildBitSvg({ expression: 'happy', size: 128 }).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g>' +
          '</svg>';
      default:
        return '<svg width="100%" viewBox="0 0 360 230" aria-hidden="true">' +
          '<rect width="360" height="230" rx="22" fill="#FFF3DD" stroke="#FF8A5B" stroke-width="4"/>' +
          '<rect x="200" y="65" width="105" height="120" rx="12" fill="#39D996" stroke="' + ink + '" stroke-width="2.8"/>' +
          '<polygon points="194,65 252,26 311,65" fill="#FF8A5B" stroke="' + ink + '" stroke-width="2.8"/>' +
          '<rect x="234" y="132" width="36" height="53" rx="16" fill="#FFD24C" stroke="' + ink + '" stroke-width="2.6"/>' +
          '<g transform="translate(46,65)">' + buildBitSvg({ expression: 'celebrating', size: 120 }).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g>' +
          '</svg>';
    }
  }

  /**
   * Bright Sunlit Storybook Adventure Map (10 colourful nodes + rainbow path + lock icon + stars)
   */
  function renderKingdomMapSvg(container, state, isPresenter, onNodeSelect) {
    if (!container) return;

    var ink = '#2B2338';
    var completedCount = 0;
    for (var c = 1; c <= 10; c++) {
      if (state.levels[String(c)] && state.levels[String(c)].completed) completedCount++;
    }

    var pathD = 'M 95 338 Q 145 268 202 262 T 316 315 T 430 215 T 540 288 T 646 186 T 756 264 T 866 168 T 970 244 T 1084 122';

    var currentMission = 10;
    for (var m = 1; m <= 10; m++) {
      if (!state.levels[String(m)].completed) {
        currentMission = m;
        break;
      }
    }

    var districtBuildings = DISTRICTS.map(function (d) {
      var done = Boolean(state.levels[String(d.id)] && state.levels[String(d.id)].completed);
      var bFill = done ? d.accent : '#EFE8DA';
      var roofFill = done ? '#FF8A5B' : '#DFD5C5';
      var winFill = done ? '#FFFFFF' : '#CFC3B0';
      var flagSvg = done
        ? '<line x1="' + (d.x + 18) + '" y1="' + (d.y - 52) + '" x2="' + (d.x + 18) + '" y2="' + (d.y - 70) + '" stroke="' + ink + '" stroke-width="2"/>' +
          '<polygon points="' + (d.x + 18) + ',' + (d.y - 70) + ' ' + (d.x + 31) + ',' + (d.y - 65) + ' ' + (d.x + 18) + ',' + (d.y - 60) + '" fill="#FF8A5B"/>'
        : '';

      if (d.id === 10) {
        return (
          '<g>' +
            '<rect x="' + (d.x - 36) + '" y="' + (d.y - 68) + '" width="72" height="50" rx="8" fill="' + (done ? '#FFD24C' : '#EFE8DA') + '" stroke="' + ink + '" stroke-width="2.6"/>' +
            '<polygon points="' + (d.x - 42) + ',' + (d.y - 68) + ' ' + d.x + ',' + (d.y - 104) + ' ' + (d.x + 42) + ',' + (d.y - 68) + '" fill="' + (done ? '#FF9EC7' : '#DFD5C5') + '" stroke="' + ink + '" stroke-width="2.6"/>' +
            '<rect x="' + (d.x - 10) + '" y="' + (d.y - 46) + '" width="20" height="28" rx="8" fill="' + (done ? '#39D996' : '#CFC3B0') + '" stroke="' + ink + '" stroke-width="2.2"/>' +
          '</g>'
        );
      }

      return (
        '<g>' +
          flagSvg +
          '<rect x="' + (d.x - 24) + '" y="' + (d.y - 52) + '" width="48" height="34" rx="8" fill="' + bFill + '" stroke="' + ink + '" stroke-width="2.2"/>' +
          '<polygon points="' + (d.x - 27) + ',' + (d.y - 51) + ' ' + d.x + ',' + (d.y - 66) + ' ' + (d.x + 27) + ',' + (d.y - 51) + '" fill="' + roofFill + '" stroke="' + ink + '" stroke-width="2"/>' +
          '<rect x="' + (d.x - 7) + '" y="' + (d.y - 42) + '" width="14" height="12" rx="3" fill="' + winFill + '" stroke="' + ink + '" stroke-width="1.8"/>' +
        '</g>'
      );
    }).join('');

    var nodesMarkup = DISTRICTS.map(function (d) {
      var lvlEntry = state.levels[String(d.id)] || { completed: false, bestStars: 0 };
      var unlocked = isPresenter || d.id === 1 || Boolean(state.levels[String(d.id - 1)] && state.levels[String(d.id - 1)].completed);
      var status = lvlEntry.completed ? 'completed' : (unlocked ? 'available' : 'locked');

      var fill = status === 'completed' ? '#39D996' : (status === 'available' ? d.accent : '#E7E0EE');
      var stroke = status === 'locked' ? '#BEB3CC' : ink;
      var textColor = status === 'locked' ? '#7D7191' : ink;

      var centerMark = status === 'locked'
        ? '<g transform="translate(' + (d.x - 8) + ',' + (d.y - 9) + ')">' +
            '<path d="M4 8 V5 A4 4 0 0 1 12 5 V8" fill="none" stroke="#7D7191" stroke-width="2.2" stroke-linecap="round"/>' +
            '<rect x="2" y="8" width="12" height="9" rx="3" fill="#B5A9C6" stroke="#7D7191" stroke-width="1.5"/>' +
          '</g>'
        : '<text x="' + d.x + '" y="' + (d.y + 6) + '" text-anchor="middle" font-family="Trebuchet MS, sans-serif" font-weight="900" font-size="18" fill="' + textColor + '">' + d.id + '</text>';

      var starsStr = '';
      for (var s = 0; s < 3; s++) {
        var sx = d.x - 16 + s * 16;
        var sy = d.y + 32;
        var sFill = s < lvlEntry.bestStars ? '#FFD24C' : '#EFE8DA';
        var sStroke = s < lvlEntry.bestStars ? '#D9A112' : '#D2C7B5';
        starsStr += '<polygon points="' + sx + ',' + (sy - 6) + ' ' + (sx + 2) + ',' + (sy - 2) + ' ' + (sx + 6) + ',' + (sy - 1) + ' ' + (sx + 3) + ',' + (sy + 2) + ' ' + (sx + 4) + ',' + (sy + 6) + ' ' + sx + ',' + (sy + 4) + ' ' + (sx - 4) + ',' + (sy + 6) + ' ' + (sx - 3) + ',' + (sy + 2) + ' ' + (sx - 6) + ',' + (sy - 1) + ' ' + (sx - 2) + ',' + (sy - 2) + '" fill="' + sFill + '" stroke="' + sStroke + '" stroke-width="1.4"/>';
      }

      var labelSuffix = status === 'completed' ? ('Completed, ' + lvlEntry.bestStars + ' of 3 stars') : (status === 'available' ? 'Available' : 'Locked');

      return (
        '<g class="map-node-btn" data-level-node="' + d.id + '" tabindex="0" role="button" aria-label="Level ' + d.id + ': ' + esc(d.name) + ' (' + labelSuffix + ')">' +
          '<circle cx="' + d.x + '" cy="' + (d.y + 4) + '" r="24" fill="rgba(43,35,56,0.16)"/>' +
          '<circle class="node-ring" cx="' + d.x + '" cy="' + d.y + '" r="24" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3"/>' +
          centerMark +
          '<rect x="' + (d.x - 54) + '" y="' + (d.y + 43) + '" width="108" height="21" rx="10" fill="#FFFFFF" stroke="rgba(43,35,56,0.2)" stroke-width="1.8"/>' +
          '<text x="' + d.x + '" y="' + (d.y + 57) + '" text-anchor="middle" font-family="Segoe UI, sans-serif" font-weight="800" font-size="10.5" fill="' + ink + '">' + esc(d.name) + '</text>' +
          starsStr +
        '</g>'
      );
    }).join('');

    var curDist = DISTRICTS[currentMission - 1] || DISTRICTS[0];
    var bitInner = buildBitSvg({ expression: completedCount === 10 ? 'celebrating' : 'happy', size: 54, cosmetics: state.equippedCosmetics })
      .replace(/<svg[^>]*>|<\/svg>/g, '');

    container.innerHTML =
      '<svg class="map-svg" viewBox="0 0 1180 430" role="group" aria-label="Code Kingdom Map with 10 districts">' +
        '<defs>' +
          '<linearGradient id="rainbowPath" x1="0%" y1="0%" x2="100%" y2="0%">' +
            '<stop offset="0%" stop-color="#FFD24C"/>' +
            '<stop offset="28%" stop-color="#FF8A5B"/>' +
            '<stop offset="55%" stop-color="#39D996"/>' +
            '<stop offset="78%" stop-color="#C7B8FF"/>' +
            '<stop offset="100%" stop-color="#FF9EC7"/>' +
          '</linearGradient>' +
        '</defs>' +
        // Warm bright storybook backdrop
        '<rect width="1180" height="430" rx="20" fill="#FFF7EB"/>' +
        // Cheerful warm sun + soft fluffy clouds
        '<circle cx="115" cy="70" r="36" fill="#FFD24C" opacity="0.88"/>' +
        '<g fill="#FFFFFF" opacity="0.92">' +
          '<ellipse cx="320" cy="68" rx="46" ry="18"/><ellipse cx="350" cy="60" rx="30" ry="18"/>' +
          '<ellipse cx="725" cy="62" rx="52" ry="18"/><ellipse cx="760" cy="54" rx="28" ry="18"/>' +
        '</g>' +
        // Rolling pastel peach & mint sunlit hills
        '<path d="M0 320 Q280 245 580 315 T1180 280 L1180 430 L0 430 Z" fill="#FFE6CC"/>' +
        '<path d="M0 365 Q420 310 820 365 T1180 345 L1180 430 L0 430 Z" fill="#D5F6E5"/>' +
        // Winding rainbow stepping-stone path
        '<path d="' + pathD + '" fill="none" stroke="#FFFFFF" stroke-width="22" stroke-linecap="round"/>' +
        '<path d="' + pathD + '" fill="none" stroke="url(#rainbowPath)" stroke-width="12" stroke-dasharray="18 12" stroke-linecap="round"/>' +
        districtBuildings +
        nodesMarkup +
        // Bit standing cheerfully beside the current mission
        '<g transform="translate(' + (curDist.x - 62) + ',' + (curDist.y - 36) + ') scale(0.47)">' +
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
   * Lightweight <canvas> Confetti Engine (joyful multi-colour palette)
   */
  function createConfettiEngine(canvas) {
    var ctx = canvas ? canvas.getContext('2d') : null;
    var particles = [];
    var rafId = null;
    var sustained = false;
    var COLORS = ['#FFD24C', '#FF8A5B', '#39D996', '#C7B8FF', '#FF9EC7', '#74D2F7'];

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
