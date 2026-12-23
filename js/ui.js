/**
 * Syntax Fixer — UI Renderers, Inline SVG Artwork (Bit, Glitch, Studio, Map, Badges) & Confetti
 * Bright, cheerful, Duolingo / Khan-Kids inspired visual theme.
 */
(function (root) {
  'use strict';

  var DISTRICTS = [
    { id: 1, name: 'Welcome Gate', region: 'Semicolon Forest', x: 95, y: 342, px: 11.8, py: 79, bx: 11.8, by: 87, bitSide: 'right', accent: '#FFE69A' },
    { id: 2, name: 'Printer Workshop', region: 'Semicolon Forest', x: 202, y: 266, px: 16.5, py: 54, bx: 16.5, by: 67, bitSide: 'right', accent: '#FFB399' },
    { id: 3, name: 'The Bridge', region: 'Bracket Castle', x: 316, y: 318, px: 29.8, py: 79, bx: 29.8, by: 88, bitSide: 'right', accent: '#B9E8C9' },
    { id: 4, name: 'The Library', region: 'Bracket Castle', x: 430, y: 218, px: 34.4, py: 40, bx: 34.4, by: 52, bitSide: 'right', accent: '#C9B7F5' },
    { id: 5, name: 'The Engine Room', region: 'Variable Village', x: 540, y: 292, px: 46.2, py: 64, bx: 46.2, by: 76, bitSide: 'right', accent: '#F5C6DE' },
    { id: 6, name: 'Variable Vault', region: 'Variable Village', x: 646, y: 190, px: 56.4, py: 40, bx: 56.4, by: 53, bitSide: 'left', accent: '#A9DDF5' },
    { id: 7, name: 'Clockwork Factory', region: 'Function Tower', x: 756, y: 268, px: 64.5, py: 68, bx: 64.5, by: 82, bitSide: 'left', accent: '#FFE69A' },
    { id: 8, name: 'Crossroads Tower', region: 'Function Tower', x: 866, y: 172, px: 72.8, py: 35, bx: 72.8, by: 50, bitSide: 'left', accent: '#FFB399' },
    { id: 9, name: 'Academy Tower', region: 'Debugging Dungeon', x: 970, y: 248, px: 86.2, py: 64, bx: 86.2, by: 78, bitSide: 'left', accent: '#C9B7F5' },
    { id: 10, name: 'Royal Castle', region: 'Debugging Dungeon', x: 1084, y: 128, px: 88.2, py: 25, bx: 88.2, by: 40, bitSide: 'left', accent: '#F5C6DE' }
  ];

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Build Bit the Detective Robot inline SVG (matching Code Kingdom reference images):
   * Cute futuristic white/blue/gold robot, glowing golden-ring round ears, detective hat
   * with golden star badge (swappable with Wardrobe Mint/Golden caps), dark rounded
   * visor with expressive glowing cyan-blue eyes, glowing "360" chest core, waving
   * gloved hand, and optional magnifying glass.
   * Expressions: neutral, thinking, happy, worried, celebrating
   */
  var bitSvgCounter = 0;

  function buildBitSvg(opts) {
    bitSvgCounter += 1;
    var uid = 'b' + bitSvgCounter;
    var bodyGradId = 'bitBody_' + uid;
    var hatGradId = 'bitHat_' + uid;
    var earGlowId = 'bitEar_' + uid;
    var visorGradId = 'bitVisor_' + uid;
    var coreGlowId = 'bitCoreGlow_' + uid;
    var coreBgId = 'bitCoreBg_' + uid;
    opts = opts || {};
    var expr = opts.expression || 'neutral';
    var size = opts.size || 108;
    var waving = Boolean(opts.waving);
    var showLens = opts.magnifyingGlass !== undefined ? Boolean(opts.magnifyingGlass) : (expr === 'neutral' || expr === 'thinking');
    var cosmetics = opts.cosmetics || (root.SyntaxState ? root.SyntaxState.getState().equippedCosmetics : {});

    var animClass = 'bit-anim--bob';
    if (expr === 'thinking') animClass = 'bit-anim--thinking';
    else if (expr === 'happy') animClass = 'bit-anim--jump';
    else if (expr === 'worried') animClass = 'bit-anim--wobble';
    else if (expr === 'celebrating') animClass = 'bit-anim--dance';

    var ink = '#332459';

    // Detective hat adapts seamlessly to Wardrobe cap cosmetics
    var hatTop = '#A97851';
    var hatBot = '#734B2D';
    var hatBand = '#4E311D';
    var brimFill = '#8B5D38';
    var earOuter = '#7A5438';
    var earRing = '#FFD257';
    if (cosmetics.cap === 'golden_cap') {
      hatTop = '#FFE074';
      hatBot = '#D98E10';
      hatBand = '#8F5604';
      brimFill = '#E8A524';
      earOuter = '#C47B0A';
      earRing = '#FFF3AE';
    } else if (cosmetics.cap === 'mint_cap') {
      hatTop = '#7BE0B2';
      hatBot = '#2A8F63';
      hatBand = '#185F40';
      brimFill = '#44B582';
      earOuter = '#1F7A52';
      earRing = '#FFE88A';
    }

    var hasRainbow = cosmetics.antenna === 'rainbow_antenna';
    var rainbowEarOverlay = hasRainbow
      ? '<circle cx="30" cy="34" r="22.5" fill="none" stroke="#8CE4B4" stroke-width="2.6" stroke-dasharray="6 3" opacity="0.92"/>' +
        '<circle cx="110" cy="34" r="22.5" fill="none" stroke="#A98BEF" stroke-width="2.6" stroke-dasharray="6 3" opacity="0.92"/>'
      : '';

    var eyesSvg = '';
    var mouthSvg = '';
    var sparklesSvg =
      '<g opacity="0.92">' +
        '<path d="M124 44 L126.2 50 L132 52.2 L126.2 54.4 L124 60 L121.8 54.4 L116 52.2 L121.8 50 Z" fill="#FFE066"/>' +
        '<path d="M119 72 L120.5 76 L124.5 77.5 L120.5 79 L119 83 L117.5 79 L113.5 77.5 L117.5 76 Z" fill="#FFFFFF"/>' +
        '<path d="M16 54 L17.8 58.6 L22.4 60.4 L17.8 62.2 L16 66.8 L14.2 62.2 L9.6 60.4 L14.2 58.6 Z" fill="#A9DDF5"/>' +
      '</g>';

    if (expr === 'celebrating') {
      eyesSvg =
        '<path d="M47 64 Q55 52 63 64" fill="none" stroke="#6CE0FF" stroke-width="4.5" stroke-linecap="round"/>' +
        '<path d="M77 64 Q85 52 93 64" fill="none" stroke="#6CE0FF" stroke-width="4.5" stroke-linecap="round"/>';
      mouthSvg = '<path d="M60 71 Q70 80 80 71" fill="none" stroke="#7AE8FF" stroke-width="3" stroke-linecap="round"/>';
      sparklesSvg += '<path d="M18 22 L20.5 28 L26.5 30 L20.5 32 L18 38 L15.5 32 L9.5 30 L15.5 28 Z" fill="#FFE066"/>';
    } else if (expr === 'happy') {
      eyesSvg =
        '<g class="bit-eyes-blink">' +
          '<path d="M48 63 Q56 54 64 63" fill="none" stroke="#6CE0FF" stroke-width="4.4" stroke-linecap="round"/>' +
          '<path d="M76 63 Q84 54 92 63" fill="none" stroke="#6CE0FF" stroke-width="4.4" stroke-linecap="round"/>' +
        '</g>';
      mouthSvg = '<path d="M61 70 Q70 78 79 70" fill="none" stroke="#6CE0FF" stroke-width="3" stroke-linecap="round"/>';
    } else if (expr === 'worried') {
      eyesSvg =
        '<g class="bit-eyes-blink">' +
          '<ellipse cx="56" cy="60" rx="6.6" ry="7.6" fill="#7CE4FF"/>' +
          '<circle cx="54" cy="57.5" r="2.2" fill="#FFFFFF"/>' +
          '<ellipse cx="84" cy="60" rx="6.6" ry="7.6" fill="#7CE4FF"/>' +
          '<circle cx="82" cy="57.5" r="2.2" fill="#FFFFFF"/>' +
        '</g>' +
        '<path d="M47 49 L62 46 M78 46 L93 49" fill="none" stroke="#FFD67A" stroke-width="2.4" stroke-linecap="round"/>';
      mouthSvg = '<ellipse cx="70" cy="73" rx="5.2" ry="3.8" fill="none" stroke="#FFA8B8" stroke-width="2.6"/>';
    } else if (expr === 'thinking') {
      eyesSvg =
        '<g class="bit-eyes-blink">' +
          '<ellipse cx="57" cy="59.5" rx="6.2" ry="7.2" fill="#6CE0FF"/>' +
          '<circle cx="55" cy="57" r="2.1" fill="#FFFFFF"/>' +
          '<ellipse cx="85" cy="59.5" rx="6.2" ry="7.2" fill="#6CE0FF"/>' +
          '<circle cx="83" cy="57" r="2.1" fill="#FFFFFF"/>' +
        '</g>' +
        '<path d="M48 49 Q56 46 63 48" fill="none" stroke="#9FE9FF" stroke-width="2.2" stroke-linecap="round"/>';
      mouthSvg = '<path d="M64 72 Q71 74 77 70" fill="none" stroke="#6CE0FF" stroke-width="2.6" stroke-linecap="round"/>';
    } else {
      eyesSvg =
        '<g class="bit-eyes-blink">' +
          '<ellipse cx="56" cy="60" rx="6.4" ry="7.4" fill="#6CE0FF"/>' +
          '<circle cx="53.8" cy="57.2" r="2.2" fill="#FFFFFF"/>' +
          '<ellipse cx="84" cy="60" rx="6.4" ry="7.4" fill="#6CE0FF"/>' +
          '<circle cx="81.8" cy="57.2" r="2.2" fill="#FFFFFF"/>' +
        '</g>';
      mouthSvg = '<path d="M61 70.5 Q70 76.5 79 70.5" fill="none" stroke="#6CE0FF" stroke-width="2.8" stroke-linecap="round"/>';
    }

    var cheeksSvg =
      '<ellipse cx="47" cy="69" rx="4.8" ry="2.6" fill="#FF9EC7" opacity="0.48"/>' +
      '<ellipse cx="93" cy="69" rx="4.8" ry="2.6" fill="#FF9EC7" opacity="0.48"/>';

    var glassesSvg = cosmetics.glasses === 'round_glasses'
      ? '<circle cx="56" cy="60" r="10.8" fill="none" stroke="#FFE066" stroke-width="2.6"/>' +
        '<circle cx="84" cy="60" r="10.8" fill="none" stroke="#FFE066" stroke-width="2.6"/>' +
        '<line x1="66.8" y1="60" x2="73.2" y2="60" stroke="#FFE066" stroke-width="2.6"/>'
      : '';

    var scarfSvg = cosmetics.scarf === 'star_scarf'
      ? '<path d="M47 85 Q70 93 93 85 L95 92 Q70 100 45 92 Z" fill="#F5A6CC" stroke="' + ink + '" stroke-width="2"/>' +
        '<path d="M78 90 L88 90 L91 108 L77 106 Z" fill="#F5A6CC" stroke="' + ink + '" stroke-width="2"/>' +
        '<polygon points="84,95 85.5,98 88.5,98 86,100 87,103 84,101 81,103 82,100 79.5,98 82.5,98" fill="#FFE066"/>'
      : '';

    var leftArmSvg = showLens
      ? '<path d="M49 95 Q36 98 31 88" fill="none" stroke="' + ink + '" stroke-width="13" stroke-linecap="round"/>' +
        '<path d="M49 95 Q36 98 31 88" fill="none" stroke="#6290DF" stroke-width="9" stroke-linecap="round"/>' +
        '<g transform="translate(27,83) rotate(-18)">' +
          '<rect x="-2.8" y="4" width="5.6" height="22" rx="2.8" fill="#5A4578" stroke="' + ink + '" stroke-width="1.8"/>' +
          '<circle cx="0" cy="-10" r="14.5" fill="#B8ECFF" fill-opacity="0.62" stroke="#85A5CC" stroke-width="4.2"/>' +
          '<circle cx="0" cy="-10" r="16.4" fill="none" stroke="' + ink + '" stroke-width="1.5"/>' +
          '<path d="M-8 -16 A11 11 0 0 1 2 -20" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" opacity="0.9"/>' +
          '<circle cx="0" cy="4" r="6.8" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.8"/>' +
        '</g>'
      : '<path d="M49 94 Q36 100 38 110" fill="none" stroke="' + ink + '" stroke-width="13" stroke-linecap="round"/>' +
        '<path d="M49 94 Q36 100 38 110" fill="none" stroke="#6290DF" stroke-width="9" stroke-linecap="round"/>' +
        '<circle cx="38" cy="111" r="6.6" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.8"/>';

    var armClass = waving ? 'bit-arm-wave' : '';
    var rightArmSvg =
      '<g class="' + armClass + '">' +
        '<path d="M91 95 Q105 88 114 76" fill="none" stroke="' + ink + '" stroke-width="13" stroke-linecap="round"/>' +
        '<path d="M91 95 Q105 88 114 76" fill="none" stroke="#6290DF" stroke-width="9" stroke-linecap="round"/>' +
        '<line x1="106" y1="78" x2="114" y2="83" stroke="#FFD257" stroke-width="3" stroke-linecap="round"/>' +
        '<g transform="translate(117,71) rotate(-18)">' +
          '<ellipse cx="-6.5" cy="-3" rx="3.4" ry="2.5" transform="rotate(-35 -6.5 -3)" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.6"/>' +
          '<ellipse cx="-3" cy="-8.5" rx="2.4" ry="4.4" transform="rotate(-14 -3 -8.5)" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.6"/>' +
          '<ellipse cx="1.2" cy="-9.5" rx="2.4" ry="4.8" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.6"/>' +
          '<ellipse cx="5.2" cy="-7.6" rx="2.3" ry="4.3" transform="rotate(18 5.2 -7.6)" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.6"/>' +
          '<ellipse cx="7.4" cy="-3.2" rx="2.2" ry="3.4" transform="rotate(38 7.4 -3.2)" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.6"/>' +
          '<circle cx="1" cy="-1" r="6.6" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.6"/>' +
          '<circle cx="1" cy="-1" r="5.5" fill="#FFFFFF"/>' +
        '</g>' +
      '</g>';

    return (
      '<svg class="bit-svg ' + animClass + '" width="' + size + '" height="' + size + '" viewBox="0 0 140 144" role="img" aria-label="Bit the Detective Robot looking ' + esc(expr) + '">' +
        '<defs>' +
          '<linearGradient id="' + bodyGradId + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
            '<stop offset="0%" stop-color="#FFFFFF"/>' +
            '<stop offset="68%" stop-color="#EBF2FF"/>' +
            '<stop offset="100%" stop-color="#CFDDF7"/>' +
          '</linearGradient>' +
          '<linearGradient id="' + hatGradId + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
            '<stop offset="0%" stop-color="' + hatTop + '"/>' +
            '<stop offset="100%" stop-color="' + hatBot + '"/>' +
          '</linearGradient>' +
          '<radialGradient id="' + earGlowId + '" cx="50%" cy="50%" r="50%">' +
            '<stop offset="35%" stop-color="#FFF9DC"/>' +
            '<stop offset="68%" stop-color="#FFD457"/>' +
            '<stop offset="100%" stop-color="#E89A20"/>' +
          '</radialGradient>' +
          '<linearGradient id="' + visorGradId + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
            '<stop offset="0%" stop-color="#22366E"/>' +
            '<stop offset="100%" stop-color="#0F1C42"/>' +
          '</linearGradient>' +
          '<radialGradient id="' + coreGlowId + '" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="#FFE87C" stop-opacity="0.95"/>' +
            '<stop offset="62%" stop-color="#FFB338" stop-opacity="0.45"/>' +
            '<stop offset="100%" stop-color="#FFB338" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + coreBgId + '" cx="50%" cy="42%" r="60%">' +
            '<stop offset="0%" stop-color="#FFFFFF"/>' +
            '<stop offset="60%" stop-color="#FFF2B8"/>' +
            '<stop offset="100%" stop-color="#FFBF40"/>' +
          '</radialGradient>' +
        '</defs>' +
        sparklesSvg +
        '<ellipse cx="70" cy="138" rx="34" ry="5" fill="rgba(51,36,89,0.16)"/>' +
        rainbowEarOverlay +
        '<g>' +
          '<circle cx="29" cy="34" r="17.5" fill="' + earOuter + '" stroke="' + ink + '" stroke-width="2.2"/>' +
          '<circle cx="29" cy="34" r="12.6" fill="url(#' + earGlowId + ')" stroke="' + earRing + '" stroke-width="1.6"/>' +
          '<path d="M21 28 Q26 22 34 25" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.8"/>' +
        '</g>' +
        '<g>' +
          '<circle cx="111" cy="34" r="17.5" fill="' + earOuter + '" stroke="' + ink + '" stroke-width="2.2"/>' +
          '<circle cx="111" cy="34" r="12.6" fill="url(#' + earGlowId + ')" stroke="' + earRing + '" stroke-width="1.6"/>' +
          '<path d="M103 28 Q108 22 116 25" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.8"/>' +
        '</g>' +
        '<rect x="52" y="110" width="14" height="15" rx="7" fill="#5A8AE0" stroke="' + ink + '" stroke-width="2"/>' +
        '<rect x="74" y="110" width="14" height="15" rx="7" fill="#5A8AE0" stroke="' + ink + '" stroke-width="2"/>' +
        '<g transform="translate(43,121)">' +
          '<rect x="0" y="5" width="25" height="10" rx="5" fill="#4672C9" stroke="' + ink + '" stroke-width="1.9"/>' +
          '<path d="M2 10 H23 V12.5 Q23 15 19 15 H6 Q2 15 2 12.5 Z" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.2"/>' +
          '<rect x="5" y="4" width="13" height="3.2" rx="1.6" fill="#FFD257"/>' +
        '</g>' +
        '<g transform="translate(72,121)">' +
          '<rect x="0" y="5" width="25" height="10" rx="5" fill="#4672C9" stroke="' + ink + '" stroke-width="1.9"/>' +
          '<path d="M2 10 H23 V12.5 Q23 15 19 15 H6 Q2 15 2 12.5 Z" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.2"/>' +
          '<rect x="7" y="4" width="13" height="3.2" rx="1.6" fill="#FFD257"/>' +
        '</g>' +
        leftArmSvg +
        rightArmSvg +
        '<rect x="46" y="84" width="48" height="32" rx="16" fill="url(#' + bodyGradId + ')" stroke="' + ink + '" stroke-width="2.2"/>' +
        '<path d="M48 89 Q70 96 92 89" fill="none" stroke="#6898EB" stroke-width="3.2" stroke-linecap="round"/>' +
        '<circle cx="70" cy="101" r="18" fill="url(#' + coreGlowId + ')"/>' +
        '<circle cx="70" cy="101" r="12.6" fill="#FFB838" stroke="#C97A0C" stroke-width="1.7"/>' +
        '<circle cx="70" cy="101" r="10" fill="url(#' + coreBgId + ')" stroke="#FFF2A8" stroke-width="1.2"/>' +
        '<text x="70" y="104.2" text-anchor="middle" font-family="Trebuchet MS, Segoe UI, sans-serif" font-weight="900" font-size="8.8" letter-spacing="-0.3" fill="#224591">3<tspan fill="#3B8AE0">6</tspan><tspan fill="#C96A04">0</tspan></text>' +
        '<rect x="35" y="38" width="70" height="47" rx="22" fill="url(#' + bodyGradId + ')" stroke="' + ink + '" stroke-width="2.3"/>' +
        '<rect x="42" y="45" width="56" height="33" rx="15" fill="url(#' + visorGradId + ')" stroke="#4866AD" stroke-width="1.6"/>' +
        '<path d="M49 50 Q70 46 89 50" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.28"/>' +
        cheeksSvg +
        eyesSvg +
        mouthSvg +
        glassesSvg +
        '<path d="M43 38 C42 15, 58 12, 70 15 C82 12, 98 15, 97 38 Z" fill="url(#' + hatGradId + ')" stroke="' + ink + '" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<rect x="44" y="30" width="52" height="7" rx="2.5" fill="' + hatBand + '" stroke="' + ink + '" stroke-width="1.5"/>' +
        '<ellipse cx="70" cy="39" rx="38" ry="6.5" fill="' + brimFill + '" stroke="' + ink + '" stroke-width="2.2"/>' +
        '<path d="M46 37 Q70 32 94 37" fill="none" stroke="#FFFFFF" stroke-width="1.6" opacity="0.32" stroke-linecap="round"/>' +
        '<polygon points="70,18 72.6,23.2 78.3,24 74.1,28 75.1,33.6 70,30.9 64.9,33.6 65.9,28 61.7,24 67.4,23.2" fill="#FFE066" stroke="#B86E05" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<circle cx="70" cy="26.5" r="2.2" fill="#FFF7CC"/>' +
        scarfSvg +
      '</svg>'
    );
  }

  /**
   * Build playful mischievous Glitch boss SVG (pastel Code Kingdom palette).
   */
  function buildGlitchSvg(phase, size) {
    var sz = size || 92;
    var p = phase || 1;
    var ink = '#332459';
    var shield = p === 1
      ? '<polygon points="50,4 92,24 92,74 50,96 8,74 8,24" fill="rgba(255,230,154,0.28)" stroke="#FF9478" stroke-width="3" stroke-dasharray="6 4"/>'
      : '';
    var bodyColor = p === 3 ? '#F29CC6' : (p === 2 ? '#FF9E82' : '#A98BEF');
    var eyeColor = p === 3 ? '#FFE69A' : '#80E5D9';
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
        '<rect x="26" y="34" width="7" height="7" rx="1.5" fill="#FFE69A"/>' +
        '<rect x="66" y="38" width="6" height="6" rx="1.5" fill="#A9DDF5"/>' +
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
      '<svg width="100%" height="100%" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="kbSky" x1="0%" y1="0%" x2="100%" y2="100%">' +
            '<stop offset="0%" stop-color="#DDD5F8"/>' +
            '<stop offset="30%" stop-color="#F6D8EB"/>' +
            '<stop offset="62%" stop-color="#FFF5EA"/>' +
            '<stop offset="100%" stop-color="#DCE8FB"/>' +
          '</linearGradient>' +
          '<radialGradient id="kbGlow" cx="50%" cy="46%" r="44%">' +
            '<stop offset="0%" stop-color="#FFFDF5" stop-opacity="0.92"/>' +
            '<stop offset="60%" stop-color="#FFEFF6" stop-opacity="0.45"/>' +
            '<stop offset="100%" stop-color="#E6DEFC" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<linearGradient id="kbCloud" x1="0%" y1="0%" x2="0%" y2="100%">' +
            '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92"/>' +
            '<stop offset="100%" stop-color="#F4E2F6" stop-opacity="0.62"/>' +
          '</linearGradient>' +
          '<linearGradient id="kbHillFar" x1="0%" y1="0%" x2="0%" y2="100%">' +
            '<stop offset="0%" stop-color="#D7D0F2" stop-opacity="0.72"/>' +
            '<stop offset="100%" stop-color="#CBECE0" stop-opacity="0.68"/>' +
          '</linearGradient>' +
          '<linearGradient id="kbHillMint" x1="0%" y1="0%" x2="0%" y2="100%">' +
            '<stop offset="0%" stop-color="#C8F0D8"/>' +
            '<stop offset="100%" stop-color="#B0E8C6"/>' +
          '</linearGradient>' +
          '<linearGradient id="kbHillCream" x1="0%" y1="0%" x2="0%" y2="100%">' +
            '<stop offset="0%" stop-color="#FFF0C4"/>' +
            '<stop offset="100%" stop-color="#FFE6B8"/>' +
          '</linearGradient>' +
          '<radialGradient id="kbBush" cx="38%" cy="32%" r="68%">' +
            '<stop offset="0%" stop-color="#D2F2A8"/>' +
            '<stop offset="65%" stop-color="#8DC988"/>' +
            '<stop offset="100%" stop-color="#65A872"/>' +
          '</radialGradient>' +
        '</defs>' +
        '<rect width="1600" height="900" fill="url(#kbSky)"/>' +
        '<rect width="1600" height="900" fill="url(#kbGlow)"/>' +
        '<g class="lab-float" fill="url(#kbCloud)">' +
          '<path d="M108 168 Q108 144 136 144 Q148 118 182 122 Q204 96 240 112 Q272 114 278 142 Q302 146 302 168 Q302 184 272 184 L132 184 Q108 184 108 168 Z"/>' +
          '<path d="M1262 152 Q1262 128 1296 128 Q1310 98 1352 104 Q1378 78 1418 96 Q1452 102 1456 132 Q1484 136 1484 156 Q1484 174 1454 174 L1288 174 Q1262 174 1262 156 Z"/>' +
          '<path d="M740 118 Q740 100 766 100 Q778 82 806 88 Q826 76 848 94 Q872 98 872 118 Q872 132 848 132 L762 132 Q740 132 740 118 Z" opacity="0.72"/>' +
        '</g>' +
        '<g stroke="#A98BEF" stroke-width="1.8" fill="none" opacity="0.24" stroke-linecap="round">' +
          '<path d="M40 240 H120 L148 268 H210"/><circle cx="210" cy="268" r="4" fill="#A98BEF"/>' +
          '<path d="M1560 270 H1480 L1452 242 H1390"/><circle cx="1390" cy="242" r="4" fill="#A98BEF"/>' +
          '<path d="M1240 820 L1278 782 H1326 M1278 782 L1278 746"/><circle cx="1326" cy="782" r="3.5" fill="#FFFFFF"/><circle cx="1278" cy="746" r="3.5" fill="#FFFFFF"/>' +
        '</g>' +
        '<g font-family="monospace" font-weight="900" opacity="0.26">' +
          '<text x="72" y="318" font-size="28" fill="#7D5CD0">{ }</text>' +
          '<text x="1484" y="346" font-size="26" fill="#D98007">;</text>' +
          '<text x="1410" y="294" font-size="22" fill="#347AB5">&lt;/&gt;</text>' +
          '<text x="58" y="422" font-size="16" fill="#C45683">#include</text>' +
        '</g>' +
        '<g class="pastel-twinkle">' +
          '<path d="M370 110 L373 118 L381 121 L373 124 L370 132 L367 124 L359 121 L367 118 Z" fill="#FFFFFF" opacity="0.92"/>' +
          '<path d="M1190 124 L1193 132 L1201 135 L1193 138 L1190 146 L1187 138 L1179 135 L1187 132 Z" fill="#FFE69A" opacity="0.9"/>' +
          '<path d="M292 260 L294.5 266.5 L301 269 L294.5 271.5 L292 278 L289.5 271.5 L283 269 L289.5 266.5 Z" fill="#FFE69A" opacity="0.8"/>' +
          '<path d="M1320 264 L1322.5 270.5 L1329 273 L1322.5 275.5 L1320 282 L1317.5 275.5 L1311 273 L1317.5 270.5 Z" fill="#FFFFFF" opacity="0.85"/>' +
          '<circle cx="520" cy="148" r="3" fill="#FFFFFF"/><circle cx="1060" cy="140" r="3.5" fill="#F5C6DE"/>' +
          '<circle cx="180" cy="240" r="3" fill="#A9DDF5"/><circle cx="1440" cy="210" r="3" fill="#FFE69A"/>' +
        '</g>' +
        '<g transform="translate(34,370)" opacity="0.54">' +
          '<rect x="18" y="138" width="132" height="190" fill="#D5C8F5"/>' +
          '<rect x="0" y="96" width="44" height="232" fill="#C9B7F2"/>' +
          '<polygon points="-6,96 22,40 50,96" fill="#B596E8"/>' +
          '<line x1="22" y1="40" x2="22" y2="18" stroke="#9A7CD6" stroke-width="2.6"/>' +
          '<polygon points="22,18 42,25 22,32" fill="#F5A6CC"/>' +
          '<rect x="52" y="54" width="52" height="274" fill="#DDD0F7"/>' +
          '<polygon points="44,54 78,-12 112,54" fill="#F2AACB"/>' +
          '<line x1="78" y1="-12" x2="78" y2="-36" stroke="#9A7CD6" stroke-width="2.8"/>' +
          '<polygon points="78,-36 102,-28 78,-20" fill="#8CC4F5"/>' +
          '<rect x="116" y="108" width="42" height="220" fill="#C9B7F2"/>' +
          '<polygon points="110,108 137,56 164,108" fill="#A98BEF"/>' +
          '<rect x="70" y="88" width="16" height="28" rx="8" fill="#FFFFFF" opacity="0.72"/>' +
          '<rect x="16" y="128" width="12" height="22" rx="6" fill="#FFFFFF" opacity="0.65"/>' +
          '<rect x="131" y="136" width="12" height="22" rx="6" fill="#FFFFFF" opacity="0.65"/>' +
        '</g>' +
        '<g transform="translate(1396,392)" opacity="0.5">' +
          '<rect x="26" y="120" width="96" height="190" fill="#D5C8F5"/>' +
          '<rect x="48" y="48" width="52" height="262" fill="#DDD0F7"/>' +
          '<polygon points="40,48 74,-16 108,48" fill="#A9C8F5"/>' +
          '<line x1="74" y1="-16" x2="74" y2="-38" stroke="#9A7CD6" stroke-width="2.6"/>' +
          '<polygon points="74,-38 96,-31 74,-24" fill="#FFE69A"/>' +
          '<rect x="0" y="148" width="40" height="162" fill="#C9B7F2"/>' +
          '<polygon points="-6,148 20,96 46,148" fill="#F2AACB"/>' +
          '<rect x="66" y="82" width="16" height="26" rx="8" fill="#FFFFFF" opacity="0.72"/>' +
        '</g>' +
        '<path d="M0 648 Q300 572 640 640 T1280 618 T1600 638 L1600 900 L0 900 Z" fill="url(#kbHillFar)"/>' +
        '<path d="M0 710 Q380 636 780 712 T1600 676 L1600 900 L0 900 Z" fill="url(#kbHillMint)"/>' +
        '<path d="M0 786 Q440 738 890 808 T1600 762 L1600 900 L0 900 Z" fill="url(#kbHillCream)"/>' +
        '<g opacity="0.92">' +
          '<circle cx="48" cy="744" r="40" fill="url(#kbBush)"/>' +
          '<circle cx="110" cy="768" r="24" fill="url(#kbBush)"/>' +
          '<circle cx="1518" cy="728" r="46" fill="url(#kbBush)"/>' +
          '<circle cx="1456" cy="758" r="30" fill="url(#kbBush)"/>' +
          '<circle cx="1410" cy="774" r="18" fill="url(#kbBush)"/>' +
          '<circle cx="318" cy="842" r="5" fill="#F5A6CC"/>' +
          '<circle cx="342" cy="858" r="4" fill="#FFE69A"/>' +
          '<circle cx="1220" cy="848" r="5" fill="#F5A6CC"/>' +
          '<circle cx="1248" cy="862" r="4" fill="#FFE69A"/>' +
        '</g>' +
        '<g font-family="monospace" font-weight="800" font-size="11" fill="#A98BEF" opacity="0.22">' +
          '<text x="208" y="838">0101 101</text><text x="220" y="854">1001 011</text>' +
        '</g>' +
      '</svg>';
  }

  /**
   * Full-bleed dreamy Pastel Code Kingdom Welcome Scenery (inline SVG, 100% offline).
   * Features: lavender-blush-cream sky, fluffy clouds, twinkling stars, binary trails,
   * central Code Kingdom castle with </> turret flag & stone path, rolling green hills,
   * circuit-node trees, soft left matrix hologram, ground code glyphs & wildflowers.
   */
  function renderWelcomeScenery(container) {
    if (!container) return;
    container.innerHTML =
      '<svg width="100%" height="100%" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="wlSky" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="#D7D0F5"/>' +
      '<stop offset="32%" stop-color="#E7D8F6"/>' +
      '<stop offset="62%" stop-color="#FBDCE8"/>' +
      '<stop offset="100%" stop-color="#D7CDF6"/>' +
      '</linearGradient>' +
      '<radialGradient id="wlHorizonGlow" cx="48%" cy="56%" r="36%">' +
      '<stop offset="0%" stop-color="#FFF4DA" stop-opacity="0.96"/>' +
      '<stop offset="48%" stop-color="#FFE6E0" stop-opacity="0.58"/>' +
      '<stop offset="100%" stop-color="#FFE6E0" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<linearGradient id="wlCloud" x1="0%" y1="0%" x2="0%" y2="100%">' +
      '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.96"/>' +
      '<stop offset="100%" stop-color="#F4DCF0" stop-opacity="0.72"/>' +
      '</linearGradient>' +
      '<linearGradient id="wlHillFar" x1="0%" y1="0%" x2="0%" y2="100%">' +
      '<stop offset="0%" stop-color="#DDF4C4"/>' +
      '<stop offset="100%" stop-color="#BBE6A6"/>' +
      '</linearGradient>' +
      '<linearGradient id="wlHillMid" x1="0%" y1="0%" x2="0%" y2="100%">' +
      '<stop offset="0%" stop-color="#B2E48C"/>' +
      '<stop offset="100%" stop-color="#87D281"/>' +
      '</linearGradient>' +
      '<linearGradient id="wlHillNearL" x1="0%" y1="0%" x2="0%" y2="100%">' +
      '<stop offset="0%" stop-color="#9BD980"/>' +
      '<stop offset="100%" stop-color="#6DBB7D"/>' +
      '</linearGradient>' +
      '<linearGradient id="wlHillNearR" x1="0%" y1="0%" x2="0%" y2="100%">' +
      '<stop offset="0%" stop-color="#95D783"/>' +
      '<stop offset="100%" stop-color="#61AE7A"/>' +
      '</linearGradient>' +
      '<linearGradient id="wlPath" x1="0%" y1="0%" x2="0%" y2="100%">' +
      '<stop offset="0%" stop-color="#FFF0D6"/>' +
      '<stop offset="100%" stop-color="#D7E6A8"/>' +
      '</linearGradient>' +
      '<linearGradient id="wlHolo" x1="0%" y1="100%" x2="0%" y2="0%">' +
      '<stop offset="0%" stop-color="#93F2FF" stop-opacity="0.85"/>' +
      '<stop offset="55%" stop-color="#B5F7FF" stop-opacity="0.28"/>' +
      '<stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>' +
      '</linearGradient>' +
      '</defs>' +

      // Dreamy lavender-pink sky + warm golden castle horizon glow
      '<rect width="1600" height="900" fill="url(#wlSky)"/>' +
      '<rect width="1600" height="900" fill="url(#wlHorizonGlow)"/>' +

      // Fluffy layered clouds
      '<g class="lab-float" fill="url(#wlCloud)">' +
      '<path d="M116 146 Q116 122 146 122 Q156 96 188 100 Q204 72 242 84 Q276 80 286 112 Q316 114 316 138 Q316 156 286 156 L138 156 Q116 156 116 146 Z"/>' +
      '<path d="M430 198 Q430 180 454 180 Q464 162 490 166 Q510 154 532 174 Q556 176 556 196 Q556 210 532 210 L448 210 Q430 210 430 198 Z" opacity="0.88"/>' +
      '<path d="M718 68 Q718 44 748 44 Q762 18 796 24 Q818 0 854 16 Q886 18 892 48 Q918 50 918 72 Q918 88 890 88 L740 88 Q718 88 718 72 Z" opacity="0.92"/>' +
      '<path d="M1050 202 Q1050 182 1076 182 Q1086 164 1114 168 Q1132 156 1152 174 Q1176 178 1176 196 Q1176 210 1152 210 L1072 210 Q1050 210 1050 202 Z" opacity="0.88"/>' +
      '<path d="M1238 142 Q1238 116 1272 116 Q1286 84 1326 88 Q1352 56 1396 72 Q1432 76 1440 110 Q1470 114 1470 140 Q1470 158 1440 158 L1264 158 Q1238 158 1238 142 Z"/>' +
      '</g>' +

      // Distant faint tower silhouette on far right (behind glass card)
      '<g transform="translate(1418,370)" opacity="0.34">' +
      '<rect x="18" y="88" width="68" height="230" fill="#B59AD8"/>' +
      '<polygon points="8,88 52,18 96,88" fill="#A085CB"/>' +
      '<rect x="44" y="128" width="16" height="32" rx="8" fill="#FFFFFF" opacity="0.7"/>' +
      '<rect x="86" y="148" width="46" height="170" fill="#C4ACE3"/>' +
      '<polygon points="80,148 109,98 138,148" fill="#B296D8"/>' +
      '<line x1="52" y1="18" x2="52" y2="-4" stroke="#8E72BA" stroke-width="3"/>' +
      '<polygon points="52,-4 72,3 52,10" fill="#E89CB8"/>' +
      '</g>' +

      // Faint falling binary digits + cute sky code braces
      '<g font-family="monospace" font-weight="800" fill="#8C74B8" opacity="0.36" font-size="14">' +
      '<text x="932" y="152">1</text><text x="944" y="170">1</text><text x="932" y="186">0</text><text x="954" y="192">0</text><text x="942" y="210">1</text>' +
      '<text x="1282" y="168">0</text><text x="1282" y="186">1</text><text x="1282" y="204">1</text>' +
      '<text x="1352" y="170">0</text><text x="1352" y="188">1</text><text x="1352" y="206">1</text>' +
      '<text x="72" y="220">1</text><text x="86" y="240">0</text><text x="58" y="248">1</text>' +
      '</g>' +
      '<g transform="translate(1310,208)">' +
      '<g class="lab-float">' +
      '<text x="0" y="0" font-family="monospace" font-weight="900" font-size="38" fill="#FFAE4A" stroke="#5B3F8C" stroke-width="2.2" paint-order="stroke fill">{</text>' +
      '<text x="21" y="0" font-family="monospace" font-weight="900" font-size="38" fill="#B592F2" stroke="#5B3F8C" stroke-width="2.2" paint-order="stroke fill">}</text>' +
      '</g>' +
      '</g>' +

      // Soft glowing 4-point sparkles across sky
      '<g class="pastel-twinkle">' +
      '<path d="M442 68 L446 79 L457 83 L446 87 L442 98 L438 87 L427 83 L438 79 Z" fill="#FFFFFF" opacity="0.95"/>' +
      '<path d="M1132 76 L1136 86 L1146 90 L1136 94 L1132 104 L1128 94 L1118 90 L1128 86 Z" fill="#FFF0A8" opacity="0.92"/>' +
      '<path d="M238 228 L241 236 L249 239 L241 242 L238 250 L235 242 L227 239 L235 236 Z" fill="#FFF4BF" opacity="0.88"/>' +
      '<path d="M1448 206 L1451 214 L1459 217 L1451 220 L1448 228 L1445 220 L1437 217 L1445 214 Z" fill="#FFFFFF" opacity="0.9"/>' +
      '<path d="M622 252 L624 258 L630 260 L624 262 L622 268 L620 262 L614 260 L620 258 Z" fill="#FFE6A8" opacity="0.85"/>' +
      '<circle cx="348" cy="128" r="3" fill="#FFFFFF"/><circle cx="670" cy="144" r="3.5" fill="#FFF4C2"/>' +
      '<circle cx="994" cy="108" r="3" fill="#FFFFFF"/><circle cx="1212" cy="84" r="3.2" fill="#FFF0B8"/>' +
      '<circle cx="1518" cy="122" r="2.8" fill="#FFFFFF"/><circle cx="88" cy="94" r="3" fill="#FFF4C2"/>' +
      '<circle cx="586" cy="402" r="2.5" fill="#FFFFFF"/><circle cx="716" cy="296" r="2.8" fill="#FFE6B8"/>' +
      '</g>' +

      // Distant soft pastel hills behind the castle
      '<path d="M0 572 Q260 510 540 562 T1060 540 T1600 578 L1600 900 L0 900 Z" fill="url(#wlHillFar)" opacity="0.9"/>' +

      // Fairy-Tale Code Kingdom Castle (centered between left hero & right glass card)
      '<g transform="translate(658,312) scale(0.92)">' +
      // Outer back spires
      '<rect x="36" y="138" width="38" height="156" fill="#C9C0EC" stroke="#8C7CB5" stroke-width="1.6"/>' +
      '<polygon points="30,138 55,66 80,138" fill="#B59AD8" stroke="#8C7CB5" stroke-width="1.6"/>' +
      '<line x1="55" y1="66" x2="55" y2="42" stroke="#7E67AD" stroke-width="2.4"/>' +
      '<polygon points="55,42 74,48 55,54" fill="#F29FBC"/>' +
      // Left </> turret flag
      '<line x1="48" y1="126" x2="48" y2="104" stroke="#5B3F8C" stroke-width="2"/>' +
      '<rect x="48" y="102" width="30" height="16" rx="3" fill="#70A8EC" stroke="#4D78B8" stroke-width="1.2"/>' +
      '<text x="63" y="114" text-anchor="middle" font-family="monospace" font-weight="900" font-size="9.5" fill="#FFFFFF">&lt;/&gt;</text>' +

      '<rect x="172" y="142" width="38" height="152" fill="#C9C0EC" stroke="#8C7CB5" stroke-width="1.6"/>' +
      '<polygon points="166,142 191,72 216,142" fill="#F2B4CC" stroke="#9F78A8" stroke-width="1.6"/>' +
      '<line x1="191" y1="72" x2="191" y2="48" stroke="#7E67AD" stroke-width="2.4"/>' +
      '<polygon points="191,48 210,54 191,60" fill="#82B4F2"/>' +

      // Main grand castle keep
      '<rect x="64" y="168" width="122" height="132" fill="#EFE4F8" stroke="#9280BC" stroke-width="1.8"/>' +
      '<rect x="102" y="112" width="46" height="188" fill="#F7EEFC" stroke="#9280BC" stroke-width="1.8"/>' +
      '<polygon points="96,112 125,22 154,112" fill="#9E82DC" stroke="#6E54AD" stroke-width="1.8"/>' +
      '<line x1="125" y1="22" x2="125" y2="-4" stroke="#6E54AD" stroke-width="2.8"/>' +
      '<polygon points="125,-4 150,4 125,12" fill="#82C2F6" stroke="#4F85C8" stroke-width="1.1"/>' +

      // Lower flanking gatehouse turrets
      '<rect x="20" y="196" width="36" height="104" fill="#E3D7F4" stroke="#9280BC" stroke-width="1.6"/>' +
      '<polygon points="14,196 38,144 62,196" fill="#E99EC0" stroke="#9E6E9A" stroke-width="1.6"/>' +
      '<rect x="194" y="196" width="36" height="104" fill="#E3D7F4" stroke="#9280BC" stroke-width="1.6"/>' +
      '<polygon points="188,196 212,144 236,196" fill="#86B6ED" stroke="#5D84BD" stroke-width="1.6"/>' +

      // Side wing walls & battlements
      '<rect x="56" y="218" width="138" height="82" fill="#F8EFFA" stroke="#9280BC" stroke-width="1.6"/>' +
      '<rect x="56" y="208" width="14" height="12" fill="#E5D8F5" stroke="#9280BC" stroke-width="1.2"/>' +
      '<rect x="78" y="208" width="14" height="12" fill="#E5D8F5" stroke="#9280BC" stroke-width="1.2"/>' +
      '<rect x="158" y="208" width="14" height="12" fill="#E5D8F5" stroke="#9280BC" stroke-width="1.2"/>' +
      '<rect x="180" y="208" width="14" height="12" fill="#E5D8F5" stroke="#9280BC" stroke-width="1.2"/>' +

      // Small glowing arched windows
      '<rect x="117" y="128" width="16" height="26" rx="8" fill="#B5E5FF" stroke="#7E69B0" stroke-width="1.3"/>' +
      '<rect x="117" y="168" width="16" height="26" rx="8" fill="#FFF1BD" stroke="#7E69B0" stroke-width="1.3"/>' +
      '<rect x="49" y="156" width="12" height="20" rx="6" fill="#FFF0C4" stroke="#7E69B0" stroke-width="1.2"/>' +
      '<rect x="185" y="158" width="12" height="20" rx="6" fill="#B5E5FF" stroke="#7E69B0" stroke-width="1.2"/>' +
      '<rect x="33" y="216" width="10" height="18" rx="5" fill="#B5E5FF" stroke="#7E69B0" stroke-width="1.2"/>' +
      '<rect x="207" y="216" width="10" height="18" rx="5" fill="#FFF0C4" stroke="#7E69B0" stroke-width="1.2"/>' +
      '<rect x="74" y="236" width="12" height="20" rx="6" fill="#B5E5FF" stroke="#7E69B0" stroke-width="1.2"/>' +
      '<rect x="164" y="236" width="12" height="20" rx="6" fill="#B5E5FF" stroke="#7E69B0" stroke-width="1.2"/>' +

      // Grand arched gate + glowing crest badge
      '<path d="M104 300 L104 256 A21 21 0 0 1 146 256 L146 300 Z" fill="#8C7BB8" stroke="#6B549C" stroke-width="1.8"/>' +
      '<path d="M111 300 L111 262 A14 14 0 0 1 139 262 L139 300 Z" fill="#C9E9FF"/>' +
      '<circle cx="125" cy="222" r="14" fill="#9EE8D0" stroke="#5B3F8C" stroke-width="1.6"/>' +
      '<text x="125" y="226" text-anchor="middle" font-family="monospace" font-weight="900" font-size="11" fill="#3B2A63">&lt;/&gt;</text>' +
      // Little pastel shrubs hugging the base
      '<circle cx="24" cy="296" r="14" fill="#9AD988"/><circle cx="42" cy="299" r="11" fill="#B8E99A"/>' +
      '<circle cx="222" cy="297" r="14" fill="#9AD988"/><circle cx="204" cy="300" r="10" fill="#B8E99A"/>' +
      '</g>' +

      // Midground rolling meadow + sunny winding stone path from castle gate
      '<path d="M0 608 Q360 552 750 584 T1600 562 L1600 900 L0 900 Z" fill="url(#wlHillMid)"/>' +
      '<path d="M744 580 Q714 612 738 648 Q776 686 720 718 L668 712 Q718 680 688 646 Q664 616 704 580 Z" fill="url(#wlPath)" opacity="0.92"/>' +
      // Tiny castle hill pond shimmer
      '<ellipse cx="868" cy="648" rx="34" ry="8" fill="#A9DEF7" opacity="0.72"/>' +

      // Lower-left rolling hill & lower-right rolling hill (smooth edge-to-edge curves, zero vertical seams)
      '<path d="M0 684 Q240 618 590 704 T1220 742 L1600 726 L1600 900 L0 900 Z" fill="url(#wlHillNearL)"/>' +
      '<path d="M0 842 Q400 792 840 716 T1600 664 L1600 900 L0 900 Z" fill="url(#wlHillNearR)"/>' +
      // Soft sunlit ridge highlight ribbon
      '<path d="M0 686 Q240 622 590 706" fill="none" stroke="#E8F9C2" stroke-width="5" opacity="0.68"/>' +
      '<path d="M720 732 Q1060 676 1600 666" fill="none" stroke="#DDF7BA" stroke-width="4.5" opacity="0.55"/>' +

      // Circuit-branch stylized trees (left & right clusters)
      '<g opacity="0.95">' +
      // Far-left tree
      '<rect x="44" y="688" width="9" height="44" rx="4" fill="#6D5E68"/>' +
      '<circle cx="48" cy="656" r="42" fill="#60A88A"/>' +
      '<circle cx="38" cy="644" r="24" fill="#82C79B" opacity="0.72"/>' +
      '<path d="M48 688 L48 648 M48 666 L32 652 M48 662 L64 648" stroke="#E9FFF2" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<circle cx="32" cy="652" r="3.2" fill="#FFF9DC"/><circle cx="64" cy="648" r="3.2" fill="#FFF9DC"/><circle cx="48" cy="644" r="3.5" fill="#FFF9DC"/>' +
      // Second left tree
      '<rect x="136" y="708" width="7" height="32" rx="3" fill="#6D5E68"/>' +
      '<circle cx="140" cy="684" r="28" fill="#5D9EA0"/>' +
      '<path d="M140 708 L140 678 M140 694 L128 684 M140 690 L152 680" stroke="#E4FFF6" stroke-width="1.6" fill="none"/>' +
      '<circle cx="128" cy="684" r="2.6" fill="#FFFFFF"/><circle cx="152" cy="680" r="2.6" fill="#FFFFFF"/>' +
      // Midground tiny left & center trees
      '<rect x="526" y="600" width="5" height="22" rx="2" fill="#7D6868"/>' +
      '<circle cx="528" cy="590" r="18" fill="#89C98A"/>' +
      '<rect x="556" y="616" width="5" height="20" rx="2" fill="#7D6868"/>' +
      '<circle cx="558" cy="607" r="15" fill="#9DD692"/>' +
      // Right midground trees
      '<rect x="1294" y="716" width="7" height="34" rx="3" fill="#6D5E68"/>' +
      '<circle cx="1298" cy="692" r="28" fill="#67AB8E"/>' +
      '<path d="M1298 716 L1298 686 M1298 700 L1286 690 M1298 696 L1310 688" stroke="#E9FFF2" stroke-width="1.6" fill="none"/>' +
      '<circle cx="1286" cy="690" r="2.5" fill="#FFFFFF"/><circle cx="1310" cy="688" r="2.5" fill="#FFFFFF"/>' +
      // Far-right tall circuit tree
      '<rect x="1508" y="684" width="10" height="58" rx="4" fill="#5D505E"/>' +
      '<circle cx="1513" cy="648" r="46" fill="#5D9FA2"/>' +
      '<circle cx="1500" cy="634" r="26" fill="#83C6BA" opacity="0.65"/>' +
      '<path d="M1513 684 L1513 638 M1513 662 L1494 646 M1513 656 L1532 642" stroke="#E6FFF8" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<circle cx="1494" cy="646" r="3.4" fill="#FFF9DC"/><circle cx="1532" cy="642" r="3.4" fill="#FFF9DC"/><circle cx="1513" cy="636" r="3.6" fill="#FFF9DC"/>' +
      // Right-most companion tree
      '<rect x="1450" y="720" width="7" height="36" rx="3" fill="#6D5E68"/>' +
      '<circle cx="1454" cy="696" r="26" fill="#61A38E"/>' +
      '</g>' +

      // Soft glowing digital hologram on the lower-left hill
      '<g opacity="0.72">' +
      '<polygon points="246,798 318,798 342,684 222,684" fill="url(#wlHolo)"/>' +
      '<ellipse cx="282" cy="798" rx="44" ry="8" fill="#B5F6FF" opacity="0.88"/>' +
      '<g font-family="monospace" font-weight="800" font-size="11" fill="#FFFFFF" opacity="0.82">' +
      '<text x="256" y="732">010110</text><text x="248" y="748">100101</text><text x="258" y="764">11001</text><text x="266" y="780">0110</text>' +
      '</g>' +
      '</g>' +

      // Subtle glowing code glyphs embedded in hills
      '<g font-family="monospace" font-weight="900" fill="#5D4A8C" opacity="0.68">' +
      '<text x="410" y="838" font-size="28" fill="#E89B42" stroke="#5B3F8C" stroke-width="1.2" paint-order="stroke fill">&lt;/&gt;</text>' +
      '<text x="908" y="772" font-size="20" fill="#7D5CD0" opacity="0.78">&lt;&gt;</text>' +
      '<text x="1220" y="834" font-size="18" fill="#E9FFF2" opacity="0.76">&lt;/&gt;</text>' +
      '<circle cx="950" cy="756" r="4" fill="none" stroke="#8C74C4" stroke-width="2" opacity="0.65"/>' +
      '<circle cx="950" cy="756" r="1.4" fill="#8C74C4" opacity="0.7"/>' +
      '</g>' +

      // Foreground bottom-left & bottom-right leafy bushes + wildflowers
      '<g>' +
      '<ellipse cx="42" cy="872" rx="72" ry="44" fill="#4C9A7A"/>' +
      '<ellipse cx="148" cy="892" rx="64" ry="34" fill="#5EB183"/>' +
      '<ellipse cx="1552" cy="868" rx="84" ry="48" fill="#4C9A7A"/>' +
      '<ellipse cx="1442" cy="894" rx="68" ry="32" fill="#5EB183"/>' +
      // Delicate fern leaves left
      '<path d="M128 874 Q142 820 176 798" fill="none" stroke="#3E7C6B" stroke-width="3.5" stroke-linecap="round"/>' +
      '<ellipse cx="148" cy="836" rx="14" ry="6" transform="rotate(-38 148 836)" fill="#4D9B86"/>' +
      '<ellipse cx="164" cy="816" rx="12" ry="5" transform="rotate(-30 164 816)" fill="#58AC8C"/>' +
      // Cute pastel blossoms along bottom edge
      '<g>' +
      '<circle cx="238" cy="856" r="6" fill="#FF9EC7"/><circle cx="238" cy="856" r="2.2" fill="#FFF0A8"/>' +
      '<circle cx="264" cy="872" r="5" fill="#FFE066"/><circle cx="264" cy="872" r="2" fill="#FFFFFF"/>' +
      '<circle cx="316" cy="860" r="6" fill="#FFFFFF"/><circle cx="316" cy="860" r="2.2" fill="#FFC93C"/>' +
      '<circle cx="1162" cy="868" r="5" fill="#FF9EC7"/><circle cx="1162" cy="868" r="2" fill="#FFF0A8"/>' +
      '<circle cx="1296" cy="864" r="6" fill="#FFE066"/><circle cx="1296" cy="864" r="2" fill="#FFFFFF"/>' +
      '<circle cx="1364" cy="854" r="6" fill="#FF9EC7"/><circle cx="1364" cy="854" r="2.2" fill="#FFF0A8"/>' +
      '</g>' +
      '</g>' +
      '</svg>';
  }

  /**
   * Cheerful Illustrated Story Panels (5 comic panels)
   */
  /**
   * Rich Illustrated Story Panels matching the Code Kingdom Intro Briefing reference.
   */
  function buildStoryIllustrationSvg(panelIdx) {
    var ink = '#3B2A63';
    var skyDefs =
      '<defs>' +
        '<linearGradient id="stWarmSky_' + panelIdx + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
          '<stop offset="0%" stop-color="#FFE7A6"/>' +
          '<stop offset="55%" stop-color="#FFF5D9"/>' +
          '<stop offset="100%" stop-color="#FFEED4"/>' +
        '</linearGradient>' +
        '<radialGradient id="stSunGlow_' + panelIdx + '" cx="50%" cy="50%" r="50%">' +
          '<stop offset="0%" stop-color="#FFE97D"/>' +
          '<stop offset="70%" stop-color="#FFC93C"/>' +
          '<stop offset="100%" stop-color="#FFA928"/>' +
        '</radialGradient>' +
        '<linearGradient id="stPinkMon_' + panelIdx + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
          '<stop offset="0%" stop-color="#F8C8DD"/>' +
          '<stop offset="100%" stop-color="#EDA1C4"/>' +
        '</linearGradient>' +
        '<linearGradient id="stMintMon_' + panelIdx + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
          '<stop offset="0%" stop-color="#9BE3BA"/>' +
          '<stop offset="100%" stop-color="#60C592"/>' +
        '</linearGradient>' +
        '<linearGradient id="stLavMon_' + panelIdx + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
          '<stop offset="0%" stop-color="#C9B7F5"/>' +
          '<stop offset="100%" stop-color="#A187E6"/>' +
        '</linearGradient>' +
      '</defs>';

    switch (panelIdx) {
      case 0:
        return '<svg width="100%" viewBox="0 0 420 270" aria-hidden="true">' + skyDefs +
          '<rect width="420" height="270" rx="22" fill="url(#stWarmSky_0)"/>' +
          '<g opacity="0.5" stroke="#FFF2B8" stroke-width="5" stroke-linecap="round">' +
            '<line x1="78" y1="68" x2="78" y2="20"/><line x1="78" y1="68" x2="30" y2="34"/><line x1="78" y1="68" x2="20" y2="78"/>' +
            '<line x1="78" y1="68" x2="128" y2="34"/><line x1="78" y1="68" x2="140" y2="78"/><line x1="78" y1="68" x2="118" y2="114"/>' +
          '</g>' +
          '<circle cx="78" cy="68" r="32" fill="url(#stSunGlow_0)"/>' +
          '<g stroke="#C9A86A" stroke-width="1.6" fill="none" opacity="0.38">' +
            '<path d="M250 18 V44 H300 L316 60 H356"/><circle cx="356" cy="60" r="3" fill="#C9A86A"/>' +
            '<path d="M366 18 V92 H396"/><circle cx="396" cy="92" r="3" fill="#C9A86A"/>' +
          '</g>' +
          '<path d="M168 62 Q168 48 186 48 Q194 34 212 38 Q226 32 238 46 Q252 48 252 62 Z" fill="#FFFFFF" opacity="0.88"/>' +
          '<path d="M294 82 Q294 64 316 64 Q328 46 352 52 Q368 46 382 64 Q398 66 398 82 Z" fill="#FFFFFF" opacity="0.88"/>' +
          '<path d="M0 198 Q85 152 175 186 T340 168 T420 190 L420 270 L0 270 Z" fill="#F2D7E8" opacity="0.78"/>' +
          '<path d="M0 218 Q130 188 260 216 T420 202 L420 270 L0 270 Z" fill="#D5E8B8" opacity="0.85"/>' +
          '<rect x="0" y="216" width="420" height="54" fill="#EAC18A"/>' +
          '<line x1="0" y1="216" x2="420" y2="216" stroke="#C79253" stroke-width="3"/>' +
          '<line x1="0" y1="238" x2="420" y2="238" stroke="#D9A86B" stroke-width="2" opacity="0.5"/>' +
          '<g transform="translate(50,126)">' +
            '<rect width="98" height="90" rx="18" fill="url(#stPinkMon_0)" stroke="#B86B8C" stroke-width="2.6"/>' +
            '<rect x="13" y="13" width="72" height="58" rx="11" fill="#FDE6F0" stroke="#C97D9E" stroke-width="2"/>' +
            '<circle cx="36" cy="38" r="4.5" fill="' + ink + '"/><circle cx="62" cy="38" r="4.5" fill="' + ink + '"/>' +
            '<circle cx="34.5" cy="36.5" r="1.4" fill="#FFFFFF"/><circle cx="60.5" cy="36.5" r="1.4" fill="#FFFFFF"/>' +
            '<ellipse cx="28" cy="48" rx="5.5" ry="3" fill="#F79EC2" opacity="0.7"/><ellipse cx="70" cy="48" rx="5.5" ry="3" fill="#F79EC2" opacity="0.7"/>' +
            '<path d="M40 48 Q49 56 58 48" fill="none" stroke="' + ink + '" stroke-width="2.6" stroke-linecap="round"/>' +
            '<circle cx="76" cy="80" r="3" fill="#FFFFFF" opacity="0.85"/><circle cx="85" cy="80" r="3" fill="#FFE69A"/>' +
          '</g>' +
          '<g transform="translate(162,92)">' +
            '<rect width="96" height="126" rx="18" fill="url(#stMintMon_0)" stroke="#2F8E62" stroke-width="2.8"/>' +
            '<rect x="12" y="12" width="72" height="92" rx="11" fill="#DDF8E8" stroke="#3FA374" stroke-width="2"/>' +
            '<text x="48" y="54" text-anchor="middle" font-family="Trebuchet MS, sans-serif" font-weight="900" font-size="25" fill="#1F6D48">OK !</text>' +
            '<path d="M36 76 L46 86 L62 66" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<circle cx="73" cy="112" r="3.4" fill="#FFE69A"/><circle cx="83" cy="112" r="3.4" fill="#FFFFFF"/>' +
          '</g>' +
          '<g transform="translate(274,122)">' +
            '<rect width="96" height="94" rx="18" fill="url(#stLavMon_0)" stroke="#6C4EC4" stroke-width="2.6"/>' +
            '<rect x="12" y="12" width="72" height="60" rx="11" fill="#EFE9FF" stroke="#8568D9" stroke-width="2"/>' +
            '<path d="M29 40 Q36 33 43 40" fill="none" stroke="' + ink + '" stroke-width="3" stroke-linecap="round"/>' +
            '<path d="M53 40 Q60 33 67 40" fill="none" stroke="' + ink + '" stroke-width="3" stroke-linecap="round"/>' +
            '<path d="M39 48 Q48 58 57 48 Z" fill="#B84B78" stroke="' + ink + '" stroke-width="1.4"/>' +
            '<circle cx="74" cy="82" r="3" fill="#FFE69A"/><circle cx="83" cy="82" r="3" fill="#FFFFFF"/>' +
          '</g>' +
          '<g>' +
            '<circle cx="26" cy="240" r="28" fill="#78BA82"/><circle cx="62" cy="252" r="18" fill="#9BD18E"/>' +
            '<circle cx="396" cy="242" r="26" fill="#78BA82"/><circle cx="364" cy="254" r="16" fill="#9BD18E"/>' +
            '<path d="M276 116 L282 100" stroke="#4F9A6E" stroke-width="2.4"/>' +
            '<circle cx="282" cy="96" r="7" fill="#FF8EB8"/><circle cx="282" cy="96" r="2.6" fill="#FFE69A"/>' +
            '<circle cx="146" cy="112" r="4" fill="#FFC93C"/><circle cx="266" cy="84" r="3.5" fill="#FFFFFF"/>' +
          '</g>' +
        '</svg>';
      case 1:
        return '<svg width="100%" viewBox="0 0 420 270" aria-hidden="true">' + skyDefs +
          '<rect width="420" height="270" rx="22" fill="#FBE5F1"/>' +
          '<path d="M0 198 Q120 158 240 196 T420 176 L420 270 L0 270 Z" fill="#E3D4F6" opacity="0.82"/>' +
          '<g transform="translate(154,60)">' + buildGlitchSvg(1, 114).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g>' +
          '<text x="64" y="102" font-family="monospace" font-weight="900" font-size="38" fill="#FF9478" stroke="' + ink + '" stroke-width="2" paint-order="stroke fill">;</text>' +
          '<text x="314" y="88" font-family="monospace" font-weight="900" font-size="32" fill="#784EE6" stroke="#FFFFFF" stroke-width="1.6" paint-order="stroke fill">{ }</text>' +
          '<text x="48" y="210" font-family="monospace" font-weight="900" font-size="22" fill="#248854">#include</text>' +
          '<text x="302" y="212" font-family="monospace" font-weight="900" font-size="24" fill="#C97A0C">&lt;/&gt;</text>' +
          '<circle cx="122" cy="70" r="4" fill="#FFE69A"/><circle cx="342" cy="148" r="4" fill="#FFFFFF"/>' +
        '</svg>';
      case 2:
        return '<svg width="100%" viewBox="0 0 420 270" aria-hidden="true">' + skyDefs +
          '<rect width="420" height="270" rx="22" fill="#E9E2FA"/>' +
          '<path d="M0 202 Q140 170 280 202 T420 184 L420 270 L0 270 Z" fill="#D5C8F2"/>' +
          '<rect x="92" y="64" width="236" height="142" rx="24" fill="#FFFFFF" stroke="#8C74C4" stroke-width="3.2"/>' +
          '<rect x="112" y="82" width="196" height="92" rx="14" fill="#F6ECF4" stroke="#B69FD9" stroke-width="2.2"/>' +
          '<path d="M160 120 Q170 128 180 120 M240 120 Q250 128 260 120" fill="none" stroke="#6E5A91" stroke-width="3" stroke-linecap="round"/>' +
          '<text x="210" y="154" text-anchor="middle" font-family="monospace" font-weight="900" font-size="18" fill="#8E4E7E">SLEEPING...</text>' +
          '<circle cx="298" cy="191" r="5" fill="#FF9478"/>' +
          '<text x="332" y="76" font-family="Trebuchet MS, sans-serif" font-weight="900" font-size="22" fill="#784EE6">Z</text>' +
          '<text x="352" y="56" font-family="Trebuchet MS, sans-serif" font-weight="900" font-size="16" fill="#A98BEF">z</text>' +
        '</svg>';
      case 3:
        return '<svg width="100%" viewBox="0 0 420 270" aria-hidden="true">' + skyDefs +
          '<rect width="420" height="270" rx="22" fill="#E3F6EC"/>' +
          '<path d="M0 206 Q160 166 320 204 T420 186 L420 270 L0 270 Z" fill="#B9E8C9"/>' +
          '<g transform="translate(56,64)">' +
            '<polygon points="56,0 108,28 108,94 56,132 4,94 4,28" fill="#FFE69A" stroke="#C97A0C" stroke-width="4" stroke-linejoin="round"/>' +
            '<polygon points="56,14 96,36 96,86 56,118 16,86 16,36" fill="#FFFFFF" opacity="0.65"/>' +
            '<text x="56" y="72" text-anchor="middle" font-family="monospace" font-weight="900" font-size="26" fill="' + ink + '">{C}</text>' +
          '</g>' +
          '<g transform="translate(212,56)">' + buildBitSvg({ expression: 'happy', size: 152, magnifyingGlass: true }).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g>' +
          '<circle cx="192" cy="54" r="4" fill="#FFE69A"/><circle cx="378" cy="70" r="4.5" fill="#A9DDF5"/>' +
        '</svg>';
      default:
        return '<svg width="100%" viewBox="0 0 420 270" aria-hidden="true">' + skyDefs +
          '<rect width="420" height="270" rx="22" fill="url(#stWarmSky_4)"/>' +
          '<path d="M0 200 Q120 166 240 198 T420 180 L420 270 L0 270 Z" fill="#B9E8C9"/>' +
          '<g transform="translate(226,64)">' +
            '<rect x="28" y="64" width="94" height="90" rx="8" fill="#EFE4F8" stroke="#7858B8" stroke-width="2.4"/>' +
            '<polygon points="20,64 75,14 130,64" fill="#A98BEF" stroke="#5A39A3" stroke-width="2.4"/>' +
            '<rect x="58" y="106" width="34" height="48" rx="14" fill="#B9E8C9" stroke="#248854" stroke-width="2.2"/>' +
            '<circle cx="75" cy="84" r="11" fill="#FFE69A" stroke="#C97A0C" stroke-width="2"/>' +
          '</g>' +
          '<g transform="translate(52,66)">' + buildBitSvg({ expression: 'celebrating', size: 148, waving: true, magnifyingGlass: true }).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g>' +
          '<path d="M214 48 L217 56 L225 59 L217 62 L214 70 L211 62 L203 59 L211 56 Z" fill="#FFC93C"/>' +
        '</svg>';
    }
  }

  /**
   * Illustrated Cartoon Code Kingdom Adventure Map
   * Layers interactive 3D badges, live ambient animations, Bit companion,
   * and glassmorphic Location Cards over assets/code-kingdom-map.jpg.
   */
  function buildMapStarsHtml(bestStars) {
    var out = '';
    for (var s = 0; s < 3; s++) {
      out += '<span class="cm-star' + (s < bestStars ? ' is-earned' : '') + '" aria-hidden="true">★</span>';
    }
    return out;
  }

  function buildMapTrailSvg(state) {
    var pts = DISTRICTS.map(function (d) {
      return {
        id: d.id,
        x: d.px * 10,
        y: (d.by - 2) * 5.625,
        done: Boolean(state.levels[String(d.id)] && state.levels[String(d.id)].completed)
      };
    });
    var segs = '';
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i];
      var b = pts[i + 1];
      var mx = (a.x + b.x) / 2;
      var curveY = a.y + (b.y - a.y) * 0.5 + (i % 2 === 0 ? -24 : 26);
      var dStr = 'M ' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) +
        ' Q ' + mx.toFixed(1) + ' ' + curveY.toFixed(1) + ', ' + b.x.toFixed(1) + ' ' + b.y.toFixed(1);
      var cls = a.done ? 'cm-trail-seg is-done' : 'cm-trail-seg';
      segs += '<path class="' + cls + '" d="' + dStr + '"/>';
    }
    return '<svg class="cm-trail-svg" viewBox="0 0 1000 562.5" preserveAspectRatio="none" aria-hidden="true">' +
      segs +
    '</svg>';
  }

  function buildMapAmbientHtml() {
    return (
      '<div class="cm-ambient" aria-hidden="true">' +
        // Glowing golden sun aura (matches painted upper-left sun)
        '<div class="cm-sun-glow"></div>' +
        // Subtle drifting sky cloud wisps
        '<span class="cm-cloud cm-cloud--1"></span>' +
        '<span class="cm-cloud cm-cloud--2"></span>' +
        // Crossing tiny birds
        '<svg class="cm-bird cm-bird--1" width="32" height="14" viewBox="0 0 32 14"><path d="M2 10 Q9 2 16 8 Q23 2 30 10" fill="none" stroke="#6B5A94" stroke-width="2" stroke-linecap="round"/></svg>' +
        '<svg class="cm-bird cm-bird--2" width="24" height="12" viewBox="0 0 32 14"><path d="M2 10 Q9 2 16 8 Q23 2 30 10" fill="none" stroke="#7E6AA8" stroke-width="2" stroke-linecap="round"/></svg>' +
        // Fluttering butterflies
        '<svg class="cm-butterfly cm-butterfly--1" width="22" height="18" viewBox="0 0 24 20"><ellipse cx="8" cy="8" rx="6" ry="5" fill="#F5C6DE" stroke="#6E4E8E" stroke-width="1"/><ellipse cx="16" cy="8" rx="6" ry="5" fill="#FFE69A" stroke="#6E4E8E" stroke-width="1"/><ellipse cx="8" cy="14" rx="4" ry="3.5" fill="#A9DDF5"/><ellipse cx="16" cy="14" rx="4" ry="3.5" fill="#F5C6DE"/><line x1="12" y1="5" x2="12" y2="17" stroke="#5B3F8C" stroke-width="1.6" stroke-linecap="round"/></svg>' +
        '<svg class="cm-butterfly cm-butterfly--2" width="18" height="15" viewBox="0 0 24 20"><ellipse cx="8" cy="8" rx="6" ry="5" fill="#B9E8C9" stroke="#3E7A60" stroke-width="1"/><ellipse cx="16" cy="8" rx="6" ry="5" fill="#C9B7F5" stroke="#5B3F8C" stroke-width="1"/><ellipse cx="8" cy="14" rx="4" ry="3.5" fill="#FFE69A"/><ellipse cx="16" cy="14" rx="4" ry="3.5" fill="#B9E8C9"/><line x1="12" y1="5" x2="12" y2="17" stroke="#3E7A60" stroke-width="1.6" stroke-linecap="round"/></svg>' +
        // Rising soft smoke puffs from Printer Workshop & Clockwork Factory chimneys
        '<span class="cm-smoke cm-smoke--p1"></span><span class="cm-smoke cm-smoke--p2"></span>' +
        '<span class="cm-smoke cm-smoke--c1"></span><span class="cm-smoke cm-smoke--c2"></span>' +
        // Shimmering flowing brook ripples under The Bridge
        '<span class="cm-water cm-water--1"></span><span class="cm-water cm-water--2"></span><span class="cm-water cm-water--3"></span>' +
        // Magical sparkles over Library, Variable Vault, Function Tower & Royal Castle
        '<span class="cm-sparkle cm-sparkle--lib">✦</span>' +
        '<span class="cm-sparkle cm-sparkle--vault">✧</span>' +
        '<span class="cm-sparkle cm-sparkle--tower">✦</span>' +
        '<span class="cm-sparkle cm-sparkle--castle1">★</span>' +
        '<span class="cm-sparkle cm-sparkle--castle2">✦</span>' +
        '<span class="cm-sparkle cm-sparkle--castle3">✧</span>' +
      '</div>'
    );
  }

  function pickBitReaction(dist, isDone, isCurrent, isLocked) {
    if (isLocked) return 'Finish the mission before this one to unlock ' + dist.name + '!';
    if (dist.id === 10 && !isDone) return 'The final showdown! Ready for the Royal Castle?';
    if (isDone) return 'Great work, detective! Want to replay ' + dist.name + '?';
    if (isCurrent) return 'Your next mystery awaits at ' + dist.name + '!';
    return 'Let\'s explore ' + dist.name + '!';
  }

  function renderKingdomMapSvg(container, state, isPresenter, onNodeSelect) {
    if (!container) return;

    var completedCount = 0;
    for (var c = 1; c <= 10; c++) {
      if (state.levels[String(c)] && state.levels[String(c)].completed) completedCount++;
    }

    var currentMission = 10;
    for (var m = 1; m <= 10; m++) {
      if (!state.levels[String(m)] || !state.levels[String(m)].completed) {
        currentMission = m;
        break;
      }
    }

    var levelsMod = root.SyntaxLevels;
    var stateMod = root.SyntaxState;

    var landmarksHtml = DISTRICTS.map(function (d) {
      var lvlEntry = state.levels[String(d.id)] || { completed: false, bestStars: 0 };
      var isUnlocked = (stateMod && typeof stateMod.isLevelUnlocked === 'function')
        ? stateMod.isLevelUnlocked(d.id)
        : true;
      var isDone = Boolean(lvlEntry.completed);
      var isCurrent = isUnlocked && !isDone && d.id === currentMission;
      var stateCls = !isUnlocked ? 'is-locked' : (isDone ? 'is-completed' : (isCurrent ? 'is-current' : 'is-open'));
      if (d.id === 10) stateCls += ' is-boss-castle';

      var badgeInner = !isUnlocked
        ? '<span class="cm-lock-ico" aria-hidden="true">🔒</span>'
        : (isDone
          ? '<span class="cm-num">' + d.id + '</span><span class="cm-done-tick" aria-hidden="true">✓</span>'
          : '<span class="cm-num">' + d.id + '</span>');

      var ariaStatus = !isUnlocked
        ? 'Locked'
        : (isDone ? ('Completed, ' + lvlEntry.bestStars + ' of 3 stars') : (isCurrent ? 'Current mission' : 'Available'));

      var labelPlacement = (d.id === 1 || d.id === 3 || d.id === 7) ? ' is-label-top' : '';

      return (
        '<button type="button" class="cm-landmark ' + stateCls + labelPlacement + '"' +
          ' data-level-node="' + d.id + '"' +
          ' style="left:' + d.px + '%; top:' + d.py + '%;"' +
          ' aria-label="Level ' + d.id + ': ' + esc(d.name) + ' (' + esc(d.region) + ', ' + ariaStatus + '). Click to inspect mission.">' +
          '<span class="cm-hover-halo" aria-hidden="true"></span>' +
          (isCurrent ? '<span class="cm-current-arrow" aria-hidden="true">▼</span>' : '') +
          (d.id === 10 ? '<span class="cm-royal-crown" aria-hidden="true">♛</span>' : '') +
          '<span class="cm-badge">' + badgeInner + '</span>' +
          '<span class="cm-stars">' + buildMapStarsHtml(lvlEntry.bestStars || 0) + '</span>' +
          '<span class="cm-nameplate">' + esc(d.name) + '</span>' +
        '</button>'
      );
    }).join('');

    var curDist = DISTRICTS[currentMission - 1] || DISTRICTS[0];
    var defaultBitText = completedCount === 10
      ? 'All 10 locations restored! Replay any mission!'
      : (completedCount === 9
        ? 'One more adventure to go — the Royal Castle!'
        : 'Your next mystery awaits at ' + curDist.name + '!');

    var bitLeft = curDist.bitSide === 'left' ? Math.max(8, curDist.px - 9.8) : Math.min(91, curDist.px + 8.6);
    var bitTop = Math.min(84, Math.max(20, curDist.py + 0.5));
    var bitAlignCls = curDist.bitSide === 'left' ? ' is-bubble-left' : ' is-bubble-right';

    var bitSvg = buildBitSvg({
      expression: completedCount === 10 ? 'celebrating' : 'happy',
      size: 68,
      magnifyingGlass: true,
      cosmetics: state.equippedCosmetics
    });

    var regionTagsHtml =
      '<div class="cm-regions-bar" aria-hidden="true">' +
        '<span class="cm-region-pill cm-region-pill--forest">Semicolon Forest</span>' +
        '<span class="cm-region-pill cm-region-pill--castle">Bracket Castle</span>' +
        '<span class="cm-region-pill cm-region-pill--village">Variable Village</span>' +
        '<span class="cm-region-pill cm-region-pill--tower">Function Tower</span>' +
        '<span class="cm-region-pill cm-region-pill--boss">Debugging Dungeon</span>' +
      '</div>';

    container.innerHTML =
      '<div class="kingdom-map-stage" role="group" aria-label="Illustrated Code Kingdom Map with 10 interactive landmarks">' +
        '<img class="kingdom-map-art" src="assets/code-kingdom-map.jpg" alt="Code Kingdom painted cartoon map" draggable="false">' +
        buildMapAmbientHtml() +
        buildMapTrailSvg(state) +
        regionTagsHtml +
        '<div class="cm-landmarks-layer">' + landmarksHtml + '</div>' +
        '<div class="cm-bit-companion' + bitAlignCls + '" id="cm-bit-companion" style="left:' + bitLeft + '%; top:' + bitTop + '%;" aria-hidden="true">' +
          '<div class="cm-bit-bubble" id="cm-bit-bubble">' + esc(defaultBitText) + '</div>' +
          '<div class="cm-bit-avatar">' + bitSvg + '</div>' +
        '</div>' +
        '<div class="cm-location-backdrop" id="cm-location-backdrop"></div>' +
        '<div class="cm-location-card" id="cm-location-card" role="dialog" aria-modal="false" aria-hidden="true" aria-labelledby="cm-card-title"></div>' +
      '</div>';

    var stageEl = container.querySelector('.kingdom-map-stage');
    var bitEl = container.querySelector('#cm-bit-companion');
    var bitBubble = container.querySelector('#cm-bit-bubble');
    var cardEl = container.querySelector('#cm-location-card');
    var cardBackdrop = container.querySelector('#cm-location-backdrop');

    function closeLocationCard() {
      if (!cardEl) return;
      cardEl.classList.remove('is-open');
      cardEl.setAttribute('aria-hidden', 'true');
      if (cardBackdrop) cardBackdrop.classList.remove('is-open');
    }

    function openLocationCard(lvlId) {
      var dist = DISTRICTS.filter(function (x) { return x.id === lvlId; })[0];
      if (!dist || !cardEl) return;
      var lvlData = (levelsMod && levelsMod.getLevelById) ? levelsMod.getLevelById(lvlId) : null;
      var entry = state.levels[String(lvlId)] || { completed: false, bestStars: 0 };
      var unlocked = (stateMod && typeof stateMod.isLevelUnlocked === 'function') ? stateMod.isLevelUnlocked(lvlId) : true;
      var isDone = Boolean(entry.completed);
      var statusText = !unlocked ? 'Locked' : (isDone ? 'Completed' : 'Ready to Investigate');
      var statusCls = !unlocked ? 'pill--navy' : (isDone ? 'pill--mint' : 'pill--yellow');
      var puzzleBadge = (lvlData && lvlData.puzzle && lvlData.puzzle.badge) ? lvlData.puzzle.badge : 'Coding Puzzle';
      var missionTitle = lvlData ? lvlData.title : dist.name;
      var storyText = lvlData ? lvlData.story : 'Repair the broken C program to restore this district!';

      // Compute clamped zoomed-in crop framing so painted landmark sits centered with ZERO empty edges
      var scale = 2.5;
      var maxShift = (scale - 1) * 50;
      var tx = Math.max(0, Math.min(100, dist.px));
      var ty = Math.max(0, Math.min(100, dist.py));
      var offsetX = Math.max(-maxShift, Math.min(maxShift, (50 - tx) * scale));
      var offsetY = Math.max(-maxShift, Math.min(maxShift, (50 - ty) * scale));

      cardEl.innerHTML =
        '<div class="cm-card-thumb">' +
          '<img class="cm-card-thumb-img" src="assets/code-kingdom-map.jpg" alt="' + esc(dist.name) + ' preview" draggable="false"' +
            ' style="transform: translate(' + offsetX.toFixed(1) + '%, ' + offsetY.toFixed(1) + '%) scale(' + scale + ');">' +
          '<span class="cm-card-lvl-tag">LEVEL ' + dist.id + '</span>' +
          '<button type="button" class="cm-card-close" id="cm-card-close-btn" aria-label="Close location card">✕</button>' +
        '</div>' +
        '<div class="cm-card-body">' +
          '<div class="cm-card-pills">' +
            '<span class="pill pill--sky">' + esc(dist.region) + '</span>' +
            '<span class="pill ' + statusCls + '">' + esc(statusText) + '</span>' +
          '</div>' +
          '<h3 id="cm-card-title" class="cm-card-title">' + esc(dist.name) + '</h3>' +
          '<div class="cm-card-mission">' + esc(missionTitle) + ' • <span>' + esc(puzzleBadge) + '</span></div>' +
          '<p class="cm-card-desc">' + esc(storyText) + '</p>' +
          '<div class="cm-card-footer">' +
            '<div class="cm-card-stars">' + buildMapStarsHtml(entry.bestStars || 0) + ' <span>' + (entry.bestStars || 0) + ' / 3</span></div>' +
            '<button type="button" id="cm-card-play-btn" class="btn btn--primary cm-card-play"' + (!unlocked ? ' disabled' : '') + '>' +
              (!unlocked ? '🔒 Locked' : (isDone ? '↺ Replay Mission' : '▶ Play Mission')) +
            '</button>' +
          '</div>' +
        '</div>';

      cardEl.classList.add('is-open');
      cardEl.setAttribute('aria-hidden', 'false');
      if (cardBackdrop) cardBackdrop.classList.add('is-open');

      var closeBtn = cardEl.querySelector('#cm-card-close-btn');
      if (closeBtn) closeBtn.addEventListener('click', closeLocationCard);

      var playBtn = cardEl.querySelector('#cm-card-play-btn');
      if (playBtn) {
        playBtn.addEventListener('click', function () {
          closeLocationCard();
          if (typeof onNodeSelect === 'function') onNodeSelect(lvlId);
        });
        playBtn.focus();
      }
    }

    if (cardBackdrop) cardBackdrop.addEventListener('click', closeLocationCard);
    if (stageEl) {
      stageEl.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && cardEl && cardEl.classList.contains('is-open')) {
          ev.stopPropagation();
          closeLocationCard();
        }
      });
    }

    container.querySelectorAll('[data-level-node]').forEach(function (el) {
      var lvlId = Number(el.getAttribute('data-level-node'));
      var dist = DISTRICTS.filter(function (x) { return x.id === lvlId; })[0];
      var entry = state.levels[String(lvlId)] || { completed: false };
      var unlocked = (stateMod && typeof stateMod.isLevelUnlocked === 'function') ? stateMod.isLevelUnlocked(lvlId) : true;
      var isCurrent = unlocked && !entry.completed && lvlId === currentMission;

      function reactHover() {
        if (!bitBubble || !dist) return;
        bitBubble.textContent = pickBitReaction(dist, Boolean(entry.completed), isCurrent, !unlocked);
        if (bitEl) {
          var bl = dist.bitSide === 'left' ? Math.max(8, dist.px - 9.8) : Math.min(91, dist.px + 8.6);
          var bt = Math.min(84, Math.max(20, dist.py + 0.5));
          bitEl.classList.toggle('is-bubble-left', dist.bitSide === 'left');
          bitEl.classList.toggle('is-bubble-right', dist.bitSide !== 'left');
          bitEl.style.left = bl + '%';
          bitEl.style.top = bt + '%';
          bitEl.classList.remove('is-hop');
          void bitEl.offsetWidth;
          bitEl.classList.add('is-hop');
        }
      }

      el.addEventListener('mouseenter', reactHover);
      el.addEventListener('focus', reactHover);
      el.addEventListener('click', function (ev) {
        ev.preventDefault();
        if (root.SyntaxAudio) root.SyntaxAudio.playSfx('click');
        reactHover();
        openLocationCard(lvlId);
      });
    });

    if (stageEl) {
      stageEl.addEventListener('mouseleave', function () {
        if (bitBubble) bitBubble.textContent = defaultBitText;
        if (bitEl) {
          bitEl.classList.toggle('is-bubble-left', curDist.bitSide === 'left');
          bitEl.classList.toggle('is-bubble-right', curDist.bitSide !== 'left');
          bitEl.style.left = bitLeft + '%';
          bitEl.style.top = bitTop + '%';
        }
      });
    }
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
    renderWelcomeScenery: renderWelcomeScenery,
    buildStoryIllustrationSvg: buildStoryIllustrationSvg,
    renderKingdomMapSvg: renderKingdomMapSvg,
    createConfettiEngine: createConfettiEngine
  };
})(typeof window !== 'undefined' ? window : globalThis);
