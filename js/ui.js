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
   * Build the Intelli 360 mascot inline SVG (matching uploaded character reference):
   * Glowing amber-ring round ears, white/navy "intellia 360" cap, cream rounded face
   * with big glossy blue eyes, navy jumpsuit with orange trim, glowing "360" chest core,
   * white gloved waving hand, and chunky navy/orange/white sneakers.
   * Expressions: neutral, thinking, happy, worried, celebrating
   */
  var bitSvgCounter = 0;

  function buildBitSvg(opts) {
    bitSvgCounter += 1;
    var uid = 'i' + bitSvgCounter;
    var faceGradId = 'intFace_' + uid;
    var suitGradId = 'intSuit_' + uid;
    var capGradId = 'intCap_' + uid;
    var earGlowId = 'intEarGlow_' + uid;
    var coreGlowId = 'intCoreGlow_' + uid;
    var coreBgId = 'intCoreBg_' + uid;
    var irisGradId = 'intIris_' + uid;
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

    var ink = '#14254A';

    // Cap color stops adapt cleanly to Wardrobe cap cosmetics while keeping white "intellia 360" front crown!
    var capTop = '#254C92';
    var capBot = '#0F234A';
    var brimFill = '#132D60';
    var earOuter = '#163164';
    if (cosmetics.cap === 'golden_cap') {
      capTop = '#FFD55C';
      capBot = '#E8920C';
      brimFill = '#D98007';
      earOuter = '#C97208';
    } else if (cosmetics.cap === 'mint_cap') {
      capTop = '#6ADCA4';
      capBot = '#1E8D5E';
      brimFill = '#18754D';
      earOuter = '#166B46';
    }

    // Glowing ear rings (enhanced with rainbow halo when Rainbow cosmetic is equipped)
    var hasRainbow = cosmetics.antenna === 'rainbow_antenna';
    var rainbowEarOverlay = hasRainbow
      ? '<circle cx="30" cy="30" r="22" fill="none" stroke="#7ED6A5" stroke-width="2.4" stroke-dasharray="5 3" opacity="0.9"/>' +
        '<circle cx="110" cy="30" r="22" fill="none" stroke="#C7B8FF" stroke-width="2.4" stroke-dasharray="5 3" opacity="0.9"/>'
      : '';

    // Glossy eyes helper (matching Intelli's big blue-black anime eyes on the reference sheet)
    function glossyEye(cx, cy, ryScale) {
      var ry = (10.2 * (ryScale || 1)).toFixed(1);
      var irY = (cy + 2.4 * (ryScale || 1)).toFixed(1);
      var pRy = (6.2 * (ryScale || 1)).toFixed(1);
      return (
        '<ellipse cx="' + cx + '" cy="' + cy + '" rx="8.8" ry="' + ry + '" fill="#0E1D3D"/>' +
        '<ellipse cx="' + cx + '" cy="' + irY + '" rx="6.6" ry="' + (6.6 * (ryScale || 1)).toFixed(1) + '" fill="url(#' + irisGradId + ')"/>' +
        '<ellipse cx="' + cx + '" cy="' + (cy - 0.6) + '" rx="5.1" ry="' + pRy + '" fill="#0B1328"/>' +
        '<circle cx="' + (cx - 3.1) + '" cy="' + (cy - 4.0 * (ryScale || 1)) + '" r="2.7" fill="#FFFFFF"/>' +
        '<circle cx="' + (cx + 2.6) + '" cy="' + (cy + 3.4 * (ryScale || 1)) + '" r="1.25" fill="#E8F6FF"/>'
      );
    }

    var eyesSvg = '';
    var browsSvg = '';
    var mouthSvg = '';
    var cheeksSvg = '<ellipse cx="48" cy="70.5" rx="6.2" ry="3.6" fill="#FF9EB2" opacity="0.52"/>' +
                    '<ellipse cx="92" cy="70.5" rx="6.2" ry="3.6" fill="#FF9EB2" opacity="0.52"/>';
    var sparklesSvg = '<g opacity="0.9">' +
      '<path d="M12 64 L14 69 L19 71 L14 73 L12 78 L10 73 L5 71 L10 69 Z" fill="#4BA8F0"/>' +
      '<path d="M126 56 L128 60 L132 62 L128 64 L126 68 L124 64 L120 62 L124 60 Z" fill="#FFC93C"/>' +
      '<circle cx="19" cy="84" r="2.2" fill="#63BDF8"/>' +
      '<circle cx="129" cy="48" r="2" fill="#FFAE34"/>' +
      '</g>';

    if (expr === 'celebrating') {
      // Cheering winking pose from Intelli expression sheet + extra golden sparkles
      eyesSvg =
        glossyEye(57, 60, 0.98) +
        '<path d="M75 61 Q83 51 91 61" fill="none" stroke="' + ink + '" stroke-width="3.6" stroke-linecap="round"/>' +
        '<path d="M89 59 L93 56" stroke="' + ink + '" stroke-width="2" stroke-linecap="round"/>';
      browsSvg =
        '<path d="M49 46 Q57 42 64 46" fill="none" stroke="' + ink + '" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M75 46 Q83 41 91 45" fill="none" stroke="' + ink + '" stroke-width="2.6" stroke-linecap="round"/>';
      mouthSvg =
        '<path d="M59 73 Q70 84 81 73 Q70 76 59 73 Z" fill="#7D2433" stroke="' + ink + '" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<ellipse cx="70" cy="78.8" rx="6.2" ry="3.2" fill="#FF8496"/>';
      sparklesSvg += '<path d="M119 22 L121.5 28 L127.5 30 L121.5 32 L119 38 L116.5 32 L110.5 30 L116.5 28 Z" fill="#FFC93C"/>';
    } else if (expr === 'happy') {
      // Excited joyful expression from sheet
      eyesSvg = '<g class="bit-eyes-blink">' + glossyEye(57, 59.5, 1.04) + glossyEye(83, 59.5, 1.04) + '</g>';
      browsSvg =
        '<path d="M48 45 Q56 41 64 45" fill="none" stroke="' + ink + '" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M76 45 Q84 41 92 45" fill="none" stroke="' + ink + '" stroke-width="2.6" stroke-linecap="round"/>';
      mouthSvg =
        '<path d="M60 72 Q70 85 80 72 Q70 74.5 60 72 Z" fill="#7D2433" stroke="' + ink + '" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<ellipse cx="70" cy="78.5" rx="6.2" ry="3.4" fill="#FF8496"/>';
    } else if (expr === 'worried') {
      // Surprised / concerned expression from sheet
      eyesSvg = '<g class="bit-eyes-blink">' + glossyEye(57, 60, 1.06) + glossyEye(83, 60, 1.06) + '</g>';
      browsSvg =
        '<path d="M48 46 Q56 41 64 44" fill="none" stroke="' + ink + '" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M76 44 Q84 41 92 46" fill="none" stroke="' + ink + '" stroke-width="2.6" stroke-linecap="round"/>';
      mouthSvg =
        '<ellipse cx="70" cy="76.5" rx="4.4" ry="5" fill="#7D2433" stroke="' + ink + '" stroke-width="1.6"/>' +
        '<ellipse cx="70" cy="78.6" rx="2.6" ry="1.8" fill="#FF8496"/>';
    } else if (expr === 'thinking') {
      // Curious thinking expression from sheet (slightly glancing eyes + cute smile)
      eyesSvg = '<g class="bit-eyes-blink">' + glossyEye(58, 59, 0.96) + glossyEye(84, 59, 0.96) + '</g>';
      browsSvg =
        '<path d="M49 48 Q56 46 64 47" fill="none" stroke="' + ink + '" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M76 45 Q84 41 91 45" fill="none" stroke="' + ink + '" stroke-width="2.6" stroke-linecap="round"/>';
      mouthSvg = '<path d="M64 76 Q71 78.5 76 74" fill="none" stroke="' + ink + '" stroke-width="2.5" stroke-linecap="round"/>';
    } else {
      // Neutral / Friendly default matching main Intelli hero pose
      eyesSvg = '<g class="bit-eyes-blink">' + glossyEye(57, 60, 1.0) + glossyEye(83, 60, 1.0) + '</g>';
      browsSvg =
        '<path d="M49 47 Q57 43 64 47" fill="none" stroke="' + ink + '" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M76 47 Q83 43 91 47" fill="none" stroke="' + ink + '" stroke-width="2.6" stroke-linecap="round"/>';
      mouthSvg =
        '<path d="M61 73.5 Q70 83 79 73.5 Q70 76 61 73.5 Z" fill="#7D2433" stroke="' + ink + '" stroke-width="1.5" stroke-linejoin="round"/>' +
        '<ellipse cx="70" cy="78" rx="5.2" ry="2.6" fill="#FF8496"/>';
    }

    var glassesSvg = cosmetics.glasses === 'round_glasses'
      ? '<circle cx="57" cy="60" r="11.5" fill="none" stroke="#FFC93C" stroke-width="2.6"/>' +
        '<circle cx="83" cy="60" r="11.5" fill="none" stroke="#FFC93C" stroke-width="2.6"/>' +
        '<line x1="68.5" y1="60" x2="71.5" y2="60" stroke="#FFC93C" stroke-width="2.6"/>'
      : '';

    var scarfSvg = cosmetics.scarf === 'star_scarf'
      ? '<path d="M48 83 Q70 92 92 83 L94 90 Q70 98 46 90 Z" fill="#FF8AA8" stroke="' + ink + '" stroke-width="2"/>' +
        '<path d="M79 88 L88 88 L91 106 L78 104 Z" fill="#FF8AA8" stroke="' + ink + '" stroke-width="2"/>' +
        '<polygon points="84.5,93 86,96 89,96 86.5,98 87.5,101 84.5,99 81.5,101 82.5,98 80,96 83,96" fill="#FFC93C"/>'
      : '';

    // Arms: left resting arm (or chin-think hand when thinking), right waving/pointing white gloved hand
    var leftArmSvg = expr === 'thinking'
      ? '<path d="M51 94 Q38 89 48 79" fill="none" stroke="' + ink + '" stroke-width="13" stroke-linecap="round"/>' +
        '<path d="M51 94 Q38 89 48 79" fill="none" stroke="url(#' + suitGradId + ')" stroke-width="9.5" stroke-linecap="round"/>' +
        '<circle cx="53" cy="79" r="7" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.8"/>'
      : '<path d="M50 93 Q37 98 39 109" fill="none" stroke="' + ink + '" stroke-width="13" stroke-linecap="round"/>' +
        '<path d="M50 93 Q37 98 39 109" fill="none" stroke="url(#' + suitGradId + ')" stroke-width="9.5" stroke-linecap="round"/>' +
        '<line x1="34" y1="104" x2="43" y2="105" stroke="#FF8C1A" stroke-width="3" stroke-linecap="round"/>' +
        '<g transform="translate(39,110)">' +
          '<circle cx="0" cy="0" r="6.8" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.8"/>' +
          '<ellipse cx="-4.5" cy="-2" rx="3" ry="2.4" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.4"/>' +
        '</g>';

    var armClass = waving ? 'bit-arm-wave' : '';
    var rightArmSvg =
      '<g class="' + armClass + '">' +
        '<path d="M90 93 Q104 86 114 75" fill="none" stroke="' + ink + '" stroke-width="13" stroke-linecap="round"/>' +
        '<path d="M90 93 Q104 86 114 75" fill="none" stroke="url(#' + suitGradId + ')" stroke-width="9.5" stroke-linecap="round"/>' +
        '<line x1="107" y1="77" x2="115" y2="83" stroke="#FF8C1A" stroke-width="3" stroke-linecap="round"/>' +
        // Cute chubby white gloved waving hand (matching reference!)
        '<g transform="translate(118,70) rotate(-18)">' +
          '<ellipse cx="-6.5" cy="-3" rx="3.4" ry="2.5" transform="rotate(-35 -6.5 -3)" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.6"/>' +
          '<ellipse cx="-3" cy="-8.5" rx="2.4" ry="4.4" transform="rotate(-14 -3 -8.5)" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.6"/>' +
          '<ellipse cx="1.2" cy="-9.5" rx="2.4" ry="4.8" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.6"/>' +
          '<ellipse cx="5.2" cy="-7.6" rx="2.3" ry="4.3" transform="rotate(18 5.2 -7.6)" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.6"/>' +
          '<ellipse cx="7.4" cy="-3.2" rx="2.2" ry="3.4" transform="rotate(38 7.4 -3.2)" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.6"/>' +
          '<circle cx="1" cy="-1" r="6.8" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.6"/>' +
          '<circle cx="1" cy="-1" r="5.6" fill="#FFFFFF"/>' +
        '</g>' +
      '</g>';

    return (
      '<svg class="bit-svg ' + animClass + '" width="' + size + '" height="' + size + '" viewBox="0 0 140 144" role="img" aria-label="Intelli 360 mascot looking ' + esc(expr) + '">' +
        '<defs>' +
          '<radialGradient id="' + faceGradId + '" cx="50%" cy="40%" r="58%">' +
            '<stop offset="0%" stop-color="#FFFFFF"/>' +
            '<stop offset="78%" stop-color="#F7F1EB"/>' +
            '<stop offset="100%" stop-color="#E5DDF0"/>' +
          '</radialGradient>' +
          '<linearGradient id="' + suitGradId + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
            '<stop offset="0%" stop-color="#244C91"/>' +
            '<stop offset="100%" stop-color="#0E2247"/>' +
          '</linearGradient>' +
          '<linearGradient id="' + capGradId + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
            '<stop offset="0%" stop-color="' + capTop + '"/>' +
            '<stop offset="100%" stop-color="' + capBot + '"/>' +
          '</linearGradient>' +
          '<radialGradient id="' + earGlowId + '" cx="50%" cy="50%" r="50%">' +
            '<stop offset="52%" stop-color="#112652"/>' +
            '<stop offset="74%" stop-color="#FF9E1C"/>' +
            '<stop offset="88%" stop-color="#FFE477"/>' +
            '<stop offset="100%" stop-color="#FF8C1A" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + coreGlowId + '" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="#FFE87C" stop-opacity="0.95"/>' +
            '<stop offset="62%" stop-color="#FF9E1C" stop-opacity="0.48"/>' +
            '<stop offset="100%" stop-color="#FF9E1C" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + coreBgId + '" cx="50%" cy="42%" r="60%">' +
            '<stop offset="0%" stop-color="#FFFFFF"/>' +
            '<stop offset="55%" stop-color="#FFF0AE"/>' +
            '<stop offset="100%" stop-color="#FFAE2B"/>' +
          '</radialGradient>' +
          '<linearGradient id="' + irisGradId + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
            '<stop offset="0%" stop-color="#1852A8"/>' +
            '<stop offset="100%" stop-color="#5AC3FF"/>' +
          '</linearGradient>' +
        '</defs>' +
        // Floating blue & gold sparkles
        sparklesSvg +
        // Ground contact shadow
        '<ellipse cx="70" cy="138" rx="34" ry="5" fill="rgba(20,37,74,0.16)"/>' +
        // Glowing round ears (navy outer shell + glowing amber ring)
        rainbowEarOverlay +
        '<g>' +
          '<circle cx="30" cy="30" r="19" fill="' + earOuter + '" stroke="' + ink + '" stroke-width="2.2"/>' +
          '<circle cx="30" cy="30" r="16.5" fill="url(#' + earGlowId + ')"/>' +
          '<circle cx="30" cy="30" r="12.2" fill="none" stroke="#FFC93C" stroke-width="3.2"/>' +
          '<circle cx="30" cy="30" r="9.2" fill="#132B5C"/>' +
          '<path d="M22 25 Q27 19 35 22" fill="none" stroke="#FFF4BE" stroke-width="2" stroke-linecap="round" opacity="0.8"/>' +
        '</g>' +
        '<g>' +
          '<circle cx="110" cy="30" r="19" fill="' + earOuter + '" stroke="' + ink + '" stroke-width="2.2"/>' +
          '<circle cx="110" cy="30" r="16.5" fill="url(#' + earGlowId + ')"/>' +
          '<circle cx="110" cy="30" r="12.2" fill="none" stroke="#FFC93C" stroke-width="3.2"/>' +
          '<circle cx="110" cy="30" r="9.2" fill="#132B5C"/>' +
          '<path d="M102 25 Q107 19 115 22" fill="none" stroke="#FFF4BE" stroke-width="2" stroke-linecap="round" opacity="0.8"/>' +
        '</g>' +
        // Legs & Chunky Navy/Orange/White Sneakers
        '<rect x="51" y="109" width="15" height="17" rx="7" fill="url(#' + suitGradId + ')" stroke="' + ink + '" stroke-width="2"/>' +
        '<rect x="74" y="109" width="15" height="17" rx="7" fill="url(#' + suitGradId + ')" stroke="' + ink + '" stroke-width="2"/>' +
        // Left sneaker
        '<g transform="translate(42,122)">' +
          '<rect x="0" y="6" width="26" height="9" rx="4.5" fill="#183873" stroke="' + ink + '" stroke-width="1.8"/>' +
          '<path d="M1 11 H25 V13.5 Q25 16 21 16 H5 Q1 16 1 13.5 Z" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.4"/>' +
          '<path d="M6 6 L16 3 L22 9 L10 11 Z" fill="#FF8C1A"/>' +
          '<line x1="9" y1="6.5" x2="14" y2="5" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>' +
          '<line x1="12" y1="8.8" x2="17" y2="7.3" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>' +
        '</g>' +
        // Right sneaker
        '<g transform="translate(72,122)">' +
          '<rect x="0" y="6" width="26" height="9" rx="4.5" fill="#183873" stroke="' + ink + '" stroke-width="1.8"/>' +
          '<path d="M1 11 H25 V13.5 Q25 16 21 16 H5 Q1 16 1 13.5 Z" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.4"/>' +
          '<path d="M4 9 L10 3 L20 6 L16 11 Z" fill="#FF8C1A"/>' +
          '<line x1="12" y1="5" x2="17" y2="6.5" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>' +
          '<line x1="9" y1="7.3" x2="14" y2="8.8" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>' +
        '</g>' +
        // Arms behind/beside torso
        leftArmSvg +
        rightArmSvg +
        // Navy jumpsuit torso with orange shoulder stripes
        '<rect x="46" y="83" width="48" height="33" rx="16" fill="url(#' + suitGradId + ')" stroke="' + ink + '" stroke-width="2.2"/>' +
        '<path d="M49 87 Q70 95 91 87" fill="none" stroke="#FF8C1A" stroke-width="2.8" stroke-linecap="round"/>' +
        // Glowing "360" Discovery Core on chest!
        '<circle cx="70" cy="101" r="20" fill="url(#' + coreGlowId + ')"/>' +
        '<circle cx="70" cy="101" r="13.8" fill="#FF9814" stroke="#E06A00" stroke-width="1.8"/>' +
        '<circle cx="70" cy="101" r="11" fill="url(#' + coreBgId + ')" stroke="#FFE885" stroke-width="1.4"/>' +
        '<text x="70" y="104.2" text-anchor="middle" font-family="Trebuchet MS, Segoe UI, sans-serif" font-weight="900" font-size="9.4" letter-spacing="-0.4" fill="#132B5C">3<tspan fill="#1E7BD6">6</tspan><tspan fill="#D96B00">0</tspan></text>' +
        // Chubby cream-white head/face
        '<path d="M41 44 C38 56, 36 72, 46 80 C56 87, 84 87, 94 80 C104 72, 102 56, 99 44 Z" fill="url(#' + faceGradId + ')" stroke="' + ink + '" stroke-width="2.2"/>' +
        // Face details
        cheeksSvg +
        browsSvg +
        eyesSvg +
        '<ellipse cx="70" cy="68.5" rx="3.5" ry="2.4" fill="#0F1C3A"/>' +
        '<ellipse cx="68.8" cy="67.7" rx="1.2" ry="0.7" fill="#FFFFFF" opacity="0.8"/>' +
        mouthSvg +
        glassesSvg +
        // Baseball Cap ("intellia 360" white crown panel + navy sides & curved brim)
        '<path d="M37 43 C36 12, 104 12, 103 43 Z" fill="url(#' + capGradId + ')" stroke="' + ink + '" stroke-width="2.2"/>' +
        '<path d="M51 40 C51 16, 89 16, 89 40 Z" fill="#FFFFFF" stroke="#D5DFEE" stroke-width="1.2"/>' +
        // Cap front logo text
        '<text x="70" y="29" text-anchor="middle" font-family="Trebuchet MS, Segoe UI, sans-serif" font-weight="900" font-size="6.8" letter-spacing="-0.2" fill="#132B5C">intellia</text>' +
        '<text x="70" y="36.2" text-anchor="middle" font-family="Trebuchet MS, Segoe UI, sans-serif" font-weight="900" font-size="7.8" letter-spacing="-0.2" fill="#132B5C">3<tspan fill="#1E7BD6">6</tspan><tspan fill="#FF8C1A">0</tspan></text>' +
        // Curved cap brim with glossy rim highlight
        '<path d="M34 43 Q70 32 110 43 Q106 50 70 44 Q37 49 34 43 Z" fill="' + brimFill + '" stroke="' + ink + '" stroke-width="2.1"/>' +
        '<path d="M40 42 Q70 35 103 42" fill="none" stroke="#4D7ED1" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>' +
        // Optional Wardrobe Star Scarf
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
      var unlocked = true;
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
          '<rect x="' + (d.x - 59) + '" y="' + (d.y + 43) + '" width="118" height="21" rx="10" fill="#FFFFFF" stroke="rgba(43,35,56,0.22)" stroke-width="1.8"/>' +
          '<text x="' + d.x + '" y="' + (d.y + 57) + '" text-anchor="middle" font-family="Segoe UI, sans-serif" font-weight="800" font-size="10.2" fill="' + ink + '">' + esc(d.name) + '</text>' +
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
