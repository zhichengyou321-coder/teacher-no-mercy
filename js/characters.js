(function (global) {
  'use strict';

  const Game = (global.Game = global.Game || {});

  // ==================== TITLE SCREEN BADASS TEACHER ====================
  function getTitleTeacherSVG() {
    return `
    <svg viewBox="0 0 260 230" xmlns="http://www.w3.org/2000/svg">
      <!-- Comic Aura Starburst -->
      <polygon points="130,8 152,58 206,36 188,88 248,108 196,142 224,196 164,186 130,224 96,186 36,196 64,142 12,108 72,88 54,36 108,58"
        fill="#FFD93D" stroke="#1A1A2E" stroke-width="5" stroke-linejoin="round"/>
      <!-- Teacher Body -->
      <path d="M68,218 C72,162 92,148 130,148 C168,148 188,162 192,218 Z" fill="#2B2D42" stroke="#1A1A2E" stroke-width="5"/>
      <!-- White Shirt & Tie -->
      <polygon points="112,148 130,188 148,148" fill="#FFFDF5" stroke="#1A1A2E" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="124,158 136,158 138,196 130,206 122,196" fill="#FF4757" stroke="#1A1A2E" stroke-width="4" stroke-linejoin="round"/>
      <!-- Neck -->
      <rect x="118" y="130" width="24" height="24" rx="8" fill="#FFD1A9" stroke="#1A1A2E" stroke-width="4"/>
      <!-- Head -->
      <ellipse cx="130" cy="96" rx="46" ry="48" fill="#FFD1A9" stroke="#1A1A2E" stroke-width="5"/>
      <!-- Hair -->
      <path d="M82,92 C78,46 112,32 140,36 C172,40 182,66 176,94 C166,72 150,64 130,66 C108,68 94,76 82,92 Z"
        fill="#1A1A2E" stroke="#1A1A2E" stroke-width="4" stroke-linejoin="round"/>
      <path d="M126,38 L138,22 L144,40" fill="#1A1A2E" stroke="#1A1A2E" stroke-width="3" stroke-linejoin="round"/>
      <!-- Manga Shiny Glasses (Anime Glint!) -->
      <g>
        <rect x="92" y="82" width="32" height="20" rx="5" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="4"/>
        <rect x="136" y="82" width="32" height="20" rx="5" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="4"/>
        <line x1="124" y1="91" x2="136" y2="91" stroke="#1A1A2E" stroke-width="4"/>
        <!-- Diagonal Anime Light Glint -->
        <polygon points="96,100 112,84 120,84 104,100" fill="#72EFDD"/>
        <polygon points="140,100 156,84 164,84 148,100" fill="#72EFDD"/>
        <!-- Sparkle Star on Glasses -->
        <path d="M162,74 L165,83 L174,86 L165,89 L162,98 L159,89 L150,86 L159,83 Z" fill="#FFD93D" stroke="#1A1A2E" stroke-width="2"/>
      </g>
      <!-- Fierce Grin -->
      <path d="M108,118 Q130,136 154,114" fill="none" stroke="#1A1A2E" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M113,121 Q130,132 149,117 Q130,124 113,121 Z" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="2.5"/>
      <!-- Anger Vein -->
      <path d="M160,56 L154,64 L162,68 M168,62 L162,68 L170,74" fill="none" stroke="#FF4757" stroke-width="4" stroke-linecap="round"/>
      <!-- Left Hand Holding Glowing Chalk -->
      <g transform="translate(52 148) rotate(-25)">
        <rect x="-26" y="-8" width="52" height="16" rx="4" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="4"/>
        <circle cx="-16" cy="0" r="14" fill="#FFD1A9" stroke="#1A1A2E" stroke-width="4"/>
      </g>
      <!-- Right Giant Slap Hand Ready! -->
      <g transform="translate(208 134) rotate(14)">
        <path d="M-18,16 C-26,4 -24,-18 -14,-22 C-8,-24 -4,-14 -3,-4 L-3,-36 C-3,-44 7,-44 8,-36 L10,-10 L14,-40 C16,-48 26,-46 25,-38 L22,-8 L30,-30 C32,-37 42,-34 39,-26 L28,12 C25,28 12,38 -4,38 C-16,38 -17,24 -18,16 Z"
          fill="#FF4757" stroke="#1A1A2E" stroke-width="4" stroke-linejoin="round"/>
      </g>
    </svg>`;
  }

  // ==================== STUDENT HAIR STYLES ====================
  function getStudentHair(style, hairColor) {
    switch (style) {
      case 'spiky':
        return `<path d="M62,102 L50,64 L78,72 L84,36 L112,58 L136,28 L150,60 L182,42 L176,78 L198,74 L178,106 C166,78 148,68 120,68 C94,68 74,78 62,102 Z"
          fill="${hairColor}" stroke="#1A1A2E" stroke-width="5" stroke-linejoin="round"/>`;
      case 'pigtails':
        return `
          <circle cx="54" cy="84" r="24" fill="${hairColor}" stroke="#1A1A2E" stroke-width="5"/>
          <circle cx="186" cy="84" r="24" fill="${hairColor}" stroke="#1A1A2E" stroke-width="5"/>
          <circle cx="68" cy="82" r="7" fill="#FF4757" stroke="#1A1A2E" stroke-width="3.5"/>
          <circle cx="172" cy="82" r="7" fill="#FF4757" stroke="#1A1A2E" stroke-width="3.5"/>
          <path d="M62,102 C60,52 92,38 120,38 C148,38 180,52 178,102 C164,76 146,72 120,72 C94,72 76,76 62,102 Z"
            fill="${hairColor}" stroke="#1A1A2E" stroke-width="5" stroke-linejoin="round"/>`;
      case 'bowl':
        return `<path d="M58,98 C56,46 86,36 120,36 C154,36 184,46 182,98 L168,86 L154,94 L138,84 L120,94 L102,84 L86,94 L72,86 Z"
          fill="${hairColor}" stroke="#1A1A2E" stroke-width="5" stroke-linejoin="round"/>`;
      case 'curly':
        return `<path d="M60,104 C44,86 52,58 72,54 C74,34 102,28 118,40 C134,26 164,34 166,54 C188,58 194,86 178,104 C166,80 144,72 120,72 C96,72 74,80 60,104 Z"
          fill="${hairColor}" stroke="#1A1A2E" stroke-width="5" stroke-linejoin="round"/>`;
      case 'bob':
      default:
        return `<path d="M58,128 C52,66 78,38 120,38 C162,38 188,66 182,128 L170,126 C172,94 164,76 120,74 C76,76 68,94 70,126 Z"
          fill="${hairColor}" stroke="#1A1A2E" stroke-width="5" stroke-linejoin="round"/>`;
    }
  }

  // ==================== STUDENT EXPRESSIONS ====================
  function getStudentFace(mood, variant) {
    if (mood === 'rude') {
      // 超欠揍白目顏藝：翻白眼／歪嘴大吼／吐舌嘲諷
      if (variant % 2 === 0) {
        return `
          <!-- Smug mocking eye-roll -->
          <path d="M80,96 L108,103" stroke="#1A1A2E" stroke-width="5.5" stroke-linecap="round"/>
          <path d="M160,96 L132,103" stroke="#1A1A2E" stroke-width="5.5" stroke-linecap="round"/>
          <ellipse cx="96" cy="112" rx="13" ry="10" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="4"/>
          <ellipse cx="144" cy="112" rx="13" ry="10" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="4"/>
          <circle cx="96" cy="107" r="4.5" fill="#1A1A2E"/>
          <circle cx="144" cy="107" r="4.5" fill="#1A1A2E"/>
          <!-- Huge annoying shouting mouth -->
          <path d="M92,134 C106,126 136,126 150,136 C154,154 140,166 120,166 C98,166 86,152 92,134 Z"
            fill="#C1121F" stroke="#1A1A2E" stroke-width="4.5"/>
          <path d="M98,135 L106,143 L114,134 L122,143 L130,134 L138,143 L145,136" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="2.5"/>
          <ellipse cx="121" cy="158" rx="14" ry="7" fill="#FF758F"/>
          <!-- Flying spit drops -->
          <circle cx="174" cy="144" r="4" fill="#72EFDD" stroke="#1A1A2E" stroke-width="2"/>
          <circle cx="184" cy="154" r="3" fill="#72EFDD" stroke="#1A1A2E" stroke-width="2"/>
        `;
      } else {
        return `
          <!-- Taunting smug smirk + sticking tongue out -->
          <path d="M82,99 Q96,90 110,101" fill="none" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round"/>
          <path d="M130,101 Q144,90 158,99" fill="none" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round"/>
          <path d="M84,113 L108,113" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round"/>
          <circle cx="96" cy="116" r="4" fill="#1A1A2E"/>
          <path d="M132,113 L156,113" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round"/>
          <circle cx="144" cy="116" r="4" fill="#1A1A2E"/>
          <!-- Smug Mouth + Tongue -->
          <path d="M94,138 Q122,150 150,134" fill="none" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round"/>
          <path d="M114,143 C114,164 138,166 138,140 Z" fill="#FF5D8F" stroke="#1A1A2E" stroke-width="4"/>
          <line x1="126" y1="143" x2="126" y2="156" stroke="#1A1A2E" stroke-width="3"/>
          <!-- Flared nostril dots -->
          <circle cx="115" cy="126" r="2.5" fill="#1A1A2E"/>
          <circle cx="125" cy="126" r="2.5" fill="#1A1A2E"/>
        `;
      }
    }

    if (mood === 'angel') {
      return `
        <!-- Angel Halo -->
        <ellipse cx="120" cy="22" rx="34" ry="9" fill="none" stroke="#FFD93D" stroke-width="6"/>
        <ellipse cx="120" cy="22" rx="34" ry="9" fill="none" stroke="#1A1A2E" stroke-width="2"/>
        <!-- Sparkling Starry Eyes -->
        <circle cx="95" cy="112" r="12" fill="#1A1A2E"/>
        <circle cx="145" cy="112" r="12" fill="#1A1A2E"/>
        <circle cx="91" cy="108" r="5" fill="#FFFFFF"/>
        <circle cx="99" cy="116" r="2.5" fill="#FFFFFF"/>
        <circle cx="141" cy="108" r="5" fill="#FFFFFF"/>
        <circle cx="149" cy="116" r="2.5" fill="#FFFFFF"/>
        <!-- Rosy Blush -->
        <ellipse cx="78" cy="126" rx="11" ry="6" fill="#FF9EBB" opacity="0.8"/>
        <ellipse cx="162" cy="126" rx="11" ry="6" fill="#FF9EBB" opacity="0.8"/>
        <!-- Sweet Smile -->
        <path d="M106,136 Q120,152 134,136" fill="#FF758F" stroke="#1A1A2E" stroke-width="4" stroke-linecap="round"/>
      `;
    }

    if (mood === 'bonked') {
      // 粉筆砸爆額頭巨大紅腫包 + 暈眩螺旋眼
      return `
        <!-- Giant Steaming Bump! -->
        <path d="M104,70 C104,34 138,34 138,70 Z" fill="#FF4757" stroke="#1A1A2E" stroke-width="4.5"/>
        <path d="M113,56 Q121,46 129,56" fill="none" stroke="#FFCCD5" stroke-width="3.5" stroke-linecap="round"/>
        <!-- Steam puffs -->
        <circle cx="121" cy="26" r="7" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="3"/>
        <circle cx="136" cy="18" r="5" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="2.5"/>
        <!-- Spiral dizzy eyes -->
        <g stroke="#1A1A2E" stroke-width="3.5" fill="none">
          <circle cx="95" cy="113" r="11"/>
          <path d="M95,113 m-5,0 a5,5 0 1,0 10,0 a3,3 0 1,0 -6,0"/>
          <circle cx="145" cy="113" r="11"/>
          <path d="M145,113 m-5,0 a5,5 0 1,0 10,0 a3,3 0 1,0 -6,0"/>
        </g>
        <!-- Wavy KO mouth -->
        <path d="M96,144 Q108,134 120,144 Q132,154 144,142" fill="none" stroke="#1A1A2E" stroke-width="4.5" stroke-linecap="round"/>
        <!-- Broken chalk bits -->
        <rect x="164" y="72" width="16" height="8" rx="2" transform="rotate(28 164 72)" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="3"/>
        <rect x="58" y="64" width="14" height="8" rx="2" transform="rotate(-35 58 64)" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="3"/>
      `;
    }

    if (mood === 'trashsquat') {
      // 垃圾桶旁半蹲罰站：崩潰爆汗哭臉＋雙手平舉抖爆！
      return `
        <!-- Shivering Outstretched Half-Squat Arms -->
        <path d="M74,180 L38,162" fill="none" stroke="#FFD1A9" stroke-width="14" stroke-linecap="round"/>
        <path d="M74,180 L38,162" fill="none" stroke="#1A1A2E" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M166,180 L198,162" fill="none" stroke="#FFD1A9" stroke-width="14" stroke-linecap="round"/>
        <path d="M166,180 L198,162" fill="none" stroke="#1A1A2E" stroke-width="4.5" stroke-linecap="round"/>
        <!-- Crying > < eyes -->
        <path d="M82,106 L106,115 L82,122" fill="none" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M158,106 L134,115 L158,122" fill="none" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Waterfall Tears & Sweat -->
        <path d="M90,122 L84,160 M150,122 L156,160" stroke="#4CC9F0" stroke-width="6.5" stroke-linecap="round"/>
        <!-- Wobbly trembling mouth -->
        <path d="M100,145 Q110,136 120,145 Q130,154 140,145" fill="none" stroke="#1A1A2E" stroke-width="4.5" stroke-linecap="round"/>
        <!-- Green stink nausea tint -->
        <ellipse cx="120" cy="126" rx="16" ry="8" fill="#80ED99" opacity="0.45"/>
      `;
    }

    if (mood === 'zapped_xray') {
      // 自然課觸電瞬間：卡通 X 光骷髏頭閃爍！
      return `
        <ellipse cx="120" cy="110" rx="56" ry="54" fill="#1A1A2E" stroke="#72EFDD" stroke-width="5"/>
        <!-- Cartoon Glowing Skull -->
        <ellipse cx="120" cy="106" rx="34" ry="30" fill="#E0FBFC" stroke="#1A1A2E" stroke-width="3"/>
        <rect x="104" y="128" width="32" height="16" rx="5" fill="#E0FBFC" stroke="#1A1A2E" stroke-width="3"/>
        <circle cx="106" cy="106" r="10" fill="#1A1A2E"/>
        <circle cx="134" cy="106" r="10" fill="#1A1A2E"/>
        <polygon points="120,114 115,123 125,123" fill="#1A1A2E"/>
        <line x1="112" y1="130" x2="112" y2="143" stroke="#1A1A2E" stroke-width="2.5"/>
        <line x1="120" y1="130" x2="120" y2="143" stroke="#1A1A2E" stroke-width="2.5"/>
        <line x1="128" y1="130" x2="128" y2="143" stroke="#1A1A2E" stroke-width="2.5"/>
        <!-- Jagged Lightning Bolts -->
        <polyline points="42,40 68,78 52,82 80,118" fill="none" stroke="#FFD93D" stroke-width="6" stroke-linejoin="round"/>
        <polyline points="198,38 170,76 186,82 158,118" fill="none" stroke="#FFD93D" stroke-width="6" stroke-linejoin="round"/>
      `;
    }

    if (mood === 'zapped') {
      // 自然課觸電後：焦黑臉＋巨大冒煙爆炸頭＋白眼吐煙！
      return `
        <!-- Charred Sooty Face Overlay -->
        <ellipse cx="120" cy="114" rx="54" ry="50" fill="#2B2D42" opacity="0.88"/>
        <!-- Giant Smoking Afro Puff -->
        <g fill="#1A1A2E" stroke="#1A1A2E" stroke-width="4">
          <circle cx="66" cy="70" r="24"/><circle cx="94" cy="44" r="28"/>
          <circle cx="124" cy="36" r="30"/><circle cx="154" cy="46" r="28"/>
          <circle cx="176" cy="72" r="24"/>
        </g>
        <!-- Smoke Puffs -->
        <circle cx="98" cy="16" r="8" fill="#E9ECEF" stroke="#1A1A2E" stroke-width="2.5"/>
        <circle cx="142" cy="12" r="10" fill="#E9ECEF" stroke="#1A1A2E" stroke-width="2.5"/>
        <!-- Wide Shocked White Eyes -->
        <circle cx="96" cy="112" r="13" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="3.5"/>
        <circle cx="96" cy="112" r="4" fill="#1A1A2E"/>
        <circle cx="144" cy="112" r="13" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="3.5"/>
        <circle cx="144" cy="112" r="4" fill="#1A1A2E"/>
        <!-- Smoking O-Mouth -->
        <circle cx="120" cy="144" r="11" fill="#FF758F" stroke="#FFFFFF" stroke-width="3"/>
        <text x="166" y="132" font-size="22">⚡</text>
      `;
    }

    if (mood === 'recorderbonk') {
      // 音樂課：直笛狠敲頭頂大腫包＋飛舞破音音符！
      return `
        <!-- Giant Forehead Bump -->
        <path d="M104,70 C104,36 136,36 136,70 Z" fill="#FF4757" stroke="#1A1A2E" stroke-width="4.5"/>
        <!-- Soprano Recorder Bonking Head -->
        <g transform="translate(154 46) rotate(28)">
          <rect x="-56" y="-9" width="112" height="18" rx="6" fill="#FFFDF5" stroke="#1A1A2E" stroke-width="4"/>
          <circle cx="-20" cy="0" r="3" fill="#1A1A2E"/><circle cx="-6" cy="0" r="3" fill="#1A1A2E"/>
          <circle cx="8" cy="0" r="3" fill="#1A1A2E"/><circle cx="22" cy="0" r="3" fill="#1A1A2E"/>
          <rect x="40" y="-11" width="18" height="22" rx="4" fill="#E9ECEF" stroke="#1A1A2E" stroke-width="3.5"/>
        </g>
        <!-- Dizzy Eyes & Crying Mouth -->
        <path d="M84,106 L106,115 L84,124" fill="none" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round"/>
        <path d="M156,106 L134,115 L156,124" fill="none" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round"/>
        <path d="M98,146 Q120,132 142,146" fill="none" stroke="#1A1A2E" stroke-width="4.5" stroke-linecap="round"/>
        <text x="48" y="68" font-size="24">🎵</text>
        <text x="182" y="102" font-size="22">💫</text>
      `;
    }

    if (mood === 'setsquare') {
      // 數學課：巨型木製大三角板鎮壓頭頂！
      return `
        <!-- Oversized Classroom Wooden Set Square Slamming Down -->
        <polygon points="56,18 192,68 74,78" fill="#FFD166" stroke="#1A1A2E" stroke-width="5" stroke-linejoin="round"/>
        <polygon points="84,42 140,62 90,66" fill="#FFFDF5" stroke="#1A1A2E" stroke-width="3.5"/>
        <text x="150" y="54" font-size="16" font-weight="900" fill="#C1121F">90°</text>
        <!-- Squished Dizzy Eyes -->
        <circle cx="95" cy="116" r="11" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="4"/>
        <path d="M90,116 L100,116" stroke="#1A1A2E" stroke-width="4"/>
        <circle cx="145" cy="116" r="11" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="4"/>
        <path d="M140,116 L150,116" stroke="#1A1A2E" stroke-width="4"/>
        <ellipse cx="120" cy="146" rx="18" ry="10" fill="#C1121F" stroke="#1A1A2E" stroke-width="4"/>
      `;
    }

    if (mood === 'globespin') {
      // 社會課：巨型地球儀轉到臉發綠眼冒螺旋！
      return `
        <!-- Nauseated Green Dizzy Tint -->
        <ellipse cx="120" cy="116" rx="54" ry="48" fill="#95D5B2" opacity="0.55"/>
        <!-- Giant Spiral Eyes -->
        <g stroke="#1A1A2E" stroke-width="3.5" fill="none">
          <circle cx="95" cy="113" r="13"/><path d="M95,113 m-6,0 a6,6 0 1,0 12,0 a3,3 0 1,0 -6,0"/>
          <circle cx="145" cy="113" r="13"/><path d="M145,113 m-6,0 a6,6 0 1,0 12,0 a3,3 0 1,0 -6,0"/>
        </g>
        <!-- Spinning Mini Globe Above Head -->
        <circle cx="120" cy="34" r="20" fill="#4CC9F0" stroke="#1A1A2E" stroke-width="4"/>
        <path d="M110,24 Q124,26 122,40 Q112,44 108,34 Z" fill="#52B788"/>
        <path d="M128,28 Q138,32 134,44 Q126,42 128,28 Z" fill="#52B788"/>
        <path d="M96,144 Q108,134 120,144 Q132,154 144,142" fill="none" stroke="#1A1A2E" stroke-width="4.5" stroke-linecap="round"/>
      `;
    }

    if (mood === 'shoeslap') {
      // 下課偷藏鞋：被學生自己的運動鞋反搧出清晰鞋底印！
      return `
        <!-- Bright Swollen Cheek + Sneaker Sole Tread Imprint! -->
        <ellipse cx="144" cy="128" rx="28" ry="22" fill="#FF4757" opacity="0.65"/>
        <g transform="translate(144 128) rotate(-22)">
          <rect x="-24" y="-12" width="48" height="24" rx="11" fill="#3A86FF" stroke="#1A1A2E" stroke-width="3.5" opacity="0.88"/>
          <line x1="-12" y1="-10" x2="-12" y2="10" stroke="#FFFFFF" stroke-width="3"/>
          <line x1="0" y1="-11" x2="0" y2="11" stroke="#FFFFFF" stroke-width="3"/>
          <line x1="12" y1="-10" x2="12" y2="10" stroke="#FFFFFF" stroke-width="3"/>
        </g>
        <path d="M84,104 L106,122 M106,104 L84,122" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round"/>
        <path d="M134,104 L156,122 M156,104 L134,122" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round"/>
        <path d="M98,148 C114,136 138,142 148,156 C134,166 108,164 98,148 Z" fill="#9B2226" stroke="#1A1A2E" stroke-width="4"/>
        <text x="52" y="54" font-size="24">👟</text>
      `;
    }

    if (mood === 'flagpole') {
      // 導護旗桿打頭：三層腫包＋黃色導護旗揮下！
      return `
        <!-- Towering Bump -->
        <path d="M102,70 C102,28 138,28 138,70 Z" fill="#FF4757" stroke="#1A1A2E" stroke-width="4.5"/>
        <!-- Yellow Crossing Guard Flag -->
        <g transform="translate(154 44) rotate(22)">
          <line x1="-66" y1="6" x2="54" y2="6" stroke="#8C5A32" stroke-width="7" stroke-linecap="round"/>
          <polygon points="10,6 54,-18 54,6" fill="#FFD93D" stroke="#1A1A2E" stroke-width="4" stroke-linejoin="round"/>
        </g>
        <path d="M82,106 L106,115 L82,124" fill="none" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round"/>
        <path d="M158,106 L134,115 L158,124" fill="none" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="120" cy="146" rx="14" ry="12" fill="#C1121F" stroke="#1A1A2E" stroke-width="4"/>
      `;
    }

    if (mood === 'ecopond') {
      // 踢下生態池：渾身濕透＋頭頂荷葉與綠青蛙！
      return `
        <!-- Giant Green Lily Pad on Head -->
        <ellipse cx="120" cy="54" rx="52" ry="14" fill="#52B788" stroke="#1A1A2E" stroke-width="4.5"/>
        <polygon points="120,54 154,44 166,56" fill="#1E4D3B"/>
        <!-- Cute Blinking Green Frog on Top! -->
        <g transform="translate(120 32)">
          <ellipse cx="0" cy="8" rx="18" ry="13" fill="#70E000" stroke="#1A1A2E" stroke-width="4"/>
          <circle cx="-10" cy="-3" r="7" fill="#70E000" stroke="#1A1A2E" stroke-width="3.5"/>
          <circle cx="10" cy="-3" r="7" fill="#70E000" stroke="#1A1A2E" stroke-width="3.5"/>
          <circle cx="-10" cy="-3" r="3" fill="#1A1A2E"/>
          <circle cx="10" cy="-3" r="3" fill="#1A1A2E"/>
          <path d="M-8,11 Q0,16 8,11" fill="none" stroke="#1A1A2E" stroke-width="3" stroke-linecap="round"/>
        </g>
        <!-- Water Drips All Over -->
        <path d="M74,88 L74,132 M166,88 L166,134 M120,68 L120,94" stroke="#4CC9F0" stroke-width="5" stroke-linecap="round"/>
        <!-- Shivering Wet Face -->
        <path d="M84,112 L106,112 M134,112 L156,112" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round"/>
        <path d="M98,144 Q108,136 120,144 Q132,152 142,144" fill="none" stroke="#3A86FF" stroke-width="5" stroke-linecap="round"/>
      `;
    }

    if (mood === 'kicked') {
      // 用腳踹：臉上印著巨大老師鞋印＋慘叫飛歪！
      return `
        <ellipse cx="118" cy="126" rx="34" ry="24" fill="#FF4757" opacity="0.58"/>
        <g transform="translate(118 126) rotate(14)">
          <ellipse cx="0" cy="0" rx="28" ry="14" fill="#1A1A2E" opacity="0.82"/>
          <line x1="-14" y1="-10" x2="-14" y2="10" stroke="#FFD93D" stroke-width="3"/>
          <line x1="0" y1="-12" x2="0" y2="12" stroke="#FFD93D" stroke-width="3"/>
          <line x1="14" y1="-10" x2="14" y2="10" stroke="#FFD93D" stroke-width="3"/>
        </g>
        <path d="M82,102 L106,116 M106,102 L82,116" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round"/>
        <path d="M134,102 L158,116 M158,102 L134,116" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round"/>
        <circle cx="120" cy="152" r="12" fill="#9B2226" stroke="#1A1A2E" stroke-width="4"/>
      `;
    }

    if (mood === 'slapped') {
      // 直接搧學生耳光：腫脹大紅臉＋鮮明小巴掌印＋暈眩X眼＋噴牙齒！
      return `
        <!-- Swollen Bright Red Cheek -->
        <ellipse cx="148" cy="130" rx="26" ry="20" fill="#FF4757" opacity="0.72"/>
        <!-- Mini 5-Finger Palm Imprint on Cheek -->
        <g transform="translate(132 114) scale(0.32) rotate(-15)">
          <path d="M32,74 C22,60 22,38 34,32 C40,30 46,38 48,48 L48,14 C48,6 58,6 60,14 L62,44 L66,8 C68,0 78,2 78,10 L76,44 L84,16 C86,8 96,12 94,20 L88,52 L98,32 C102,24 112,30 108,38 L94,76 C90,96 76,112 54,112 C36,112 36,88 32,74 Z"
            fill="#C1121F" stroke="#590D22" stroke-width="6"/>
        </g>
        <!-- Stunned X Eyes -->
        <path d="M84,104 L106,122 M106,104 L84,122" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round"/>
        <path d="M134,104 L156,122 M156,104 L134,122" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round"/>
        <!-- Crooked shocked mouth -->
        <path d="M98,146 C114,134 138,140 148,154 C136,166 108,164 98,146 Z"
          fill="#9B2226" stroke="#1A1A2E" stroke-width="4"/>
        <!-- Flying Tooth & Spinning Stars -->
        <rect x="182" y="130" width="12" height="12" rx="3" transform="rotate(30 182 130)" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="3"/>
        <text x="58" y="42" font-size="22">💫</text>
        <text x="166" y="44" font-size="22">⭐</text>
      `;
    }

    if (mood === 'roasted') {
      // 以牙還牙／嗆到靈魂出竅！
      return `
        <!-- Doom Shadow Lines -->
        <g stroke="#1A1A2E" stroke-width="3" opacity="0.55">
          <line x1="84" y1="68" x2="84" y2="96"/>
          <line x1="98" y1="64" x2="98" y2="96"/>
          <line x1="112" y1="62" x2="112" y2="94"/>
          <line x1="128" y1="62" x2="128" y2="94"/>
          <line x1="142" y1="64" x2="142" y2="96"/>
          <line x1="156" y1="68" x2="156" y2="96"/>
        </g>
        <!-- Shocked Blank White Eyes -->
        <circle cx="95" cy="112" r="13" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="4"/>
        <circle cx="95" cy="112" r="2.5" fill="#1A1A2E"/>
        <circle cx="145" cy="112" r="13" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="4"/>
        <circle cx="145" cy="112" r="2.5" fill="#1A1A2E"/>
        <!-- Dropped Jaw -->
        <ellipse cx="120" cy="146" rx="16" ry="15" fill="#1A1A2E"/>
        <!-- Soul Ghost Floating Out! -->
        <path d="M126,138 C148,118 172,96 176,66 C188,66 198,48 184,38 C170,28 156,42 158,58 C154,84 138,114 126,138 Z"
          fill="#E0FBFC" stroke="#1A1A2E" stroke-width="3.5" opacity="0.92"/>
        <circle cx="172" cy="50" r="2.5" fill="#1A1A2E"/>
        <circle cx="182" cy="50" r="2.5" fill="#1A1A2E"/>
      `;
    }

    if (mood === 'eraser') {
      // 板擦核彈：整張臉白粉筆灰猛咳！
      return `
        <!-- White Chalk Dust Covering Face -->
        <ellipse cx="120" cy="118" rx="52" ry="48" fill="#FFFFFF" opacity="0.88"/>
        <!-- Coughing > < eyes -->
        <path d="M84,104 L104,113 L84,122" fill="none" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M156,104 L136,113 L156,122" fill="none" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Coughing mouth -->
        <circle cx="120" cy="142" r="11" fill="#4A4E69" stroke="#1A1A2E" stroke-width="4"/>
        <text x="164" y="138" font-size="18" font-weight="900" fill="#1A1A2E">咳咳!</text>
      `;
    }

    // mood === 'blessed' (獲得獎勵超開心發光！)
    return `
      <!-- Golden Halo & Sparkles -->
      <ellipse cx="120" cy="20" rx="38" ry="10" fill="none" stroke="#FFD93D" stroke-width="7"/>
      <text x="40" y="68" font-size="24">✨</text>
      <text x="176" y="64" font-size="24">⭐</text>
      <text x="174" y="148" font-size="22">💖</text>
      <!-- Super Happy Curved Eyes -->
      <path d="M82,115 Q95,98 108,115" fill="none" stroke="#1A1A2E" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M132,115 Q145,98 158,115" fill="none" stroke="#1A1A2E" stroke-width="5.5" stroke-linecap="round"/>
      <!-- Glowing Cheeks -->
      <ellipse cx="78" cy="126" rx="12" ry="7" fill="#FF5D8F" opacity="0.8"/>
      <ellipse cx="162" cy="126" rx="12" ry="7" fill="#FF5D8F" opacity="0.8"/>
      <!-- Big Joyful Smile -->
      <path d="M98,132 Q120,162 142,132 Z" fill="#FF4757" stroke="#1A1A2E" stroke-width="4" stroke-linejoin="round"/>
      <path d="M104,134 L136,134" stroke="#FFFFFF" stroke-width="4"/>
    `;
  }

  function getStudentSVG(config, mood = 'rude') {
    const {
      hairStyle = 'spiky',
      hairColor = '#1A1A2E',
      shirtColor = '#4CC9F0',
      skinColor = '#FFD6B0',
      glasses = false,
      variant = 0
    } = config;

    const glassesSVG = glasses
      ? `<g>
          <circle cx="95" cy="112" r="16" fill="rgba(255,255,255,0.28)" stroke="#1A1A2E" stroke-width="4"/>
          <circle cx="145" cy="112" r="16" fill="rgba(255,255,255,0.28)" stroke="#1A1A2E" stroke-width="4"/>
          <line x1="111" y1="112" x2="129" y2="112" stroke="#1A1A2E" stroke-width="4"/>
        </g>`
      : '';

    const isTrashSquat = mood === 'trashsquat';

    // Classroom Overflowing Stinky Trash Can Prop (shown when half-squatting beside trash!)
    const trashCanSVG = isTrashSquat
      ? `<g transform="translate(152 108)">
          <!-- Wavy Green Stink Fumes -->
          <path d="M18,-6 Q8,-22 20,-34 Q30,-46 18,-58" fill="none" stroke="#52B788" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M44,-2 Q36,-18 48,-28 Q58,-38 46,-50" fill="none" stroke="#52B788" stroke-width="4" stroke-linecap="round"/>
          <!-- Crumpled Paper & Banana Peel Overflowing -->
          <circle cx="20" cy="14" r="12" fill="#FFFDF5" stroke="#1A1A2E" stroke-width="3.5"/>
          <circle cx="44" cy="16" r="11" fill="#FFE5EC" stroke="#1A1A2E" stroke-width="3.5"/>
          <path d="M26,12 Q36,-8 52,6 Q40,10 34,18 Z" fill="#FFD93D" stroke="#1A1A2E" stroke-width="3.5" stroke-linejoin="round"/>
          <!-- Classroom Metal/Plastic Trash Bin -->
          <polygon points="4,20 66,20 58,118 12,118" fill="#6C757D" stroke="#1A1A2E" stroke-width="5" stroke-linejoin="round"/>
          <rect x="0" y="14" width="70" height="12" rx="4" fill="#ADB5BD" stroke="#1A1A2E" stroke-width="4"/>
          <line x1="22" y1="34" x2="25" y2="108" stroke="#343A40" stroke-width="4" stroke-linecap="round"/>
          <line x1="35" y1="34" x2="35" y2="108" stroke="#343A40" stroke-width="4" stroke-linecap="round"/>
          <line x1="48" y1="34" x2="45" y2="108" stroke="#343A40" stroke-width="4" stroke-linecap="round"/>
          <!-- Buzzing Fly -->
          <circle cx="64" cy="-14" r="3.5" fill="#1A1A2E"/>
          <path d="M56,-22 Q64,-28 70,-18" fill="none" stroke="#1A1A2E" stroke-width="2" stroke-dasharray="3 2"/>
        </g>`
      : '';

    const studentGroupTransform = isTrashSquat ? 'transform="translate(-26 26) scale(0.84)"' : '';

    return `
    <svg viewBox="0 0 240 230" xmlns="http://www.w3.org/2000/svg">
      <g ${studentGroupTransform}>
        <!-- School Uniform Body -->
        <path d="M58,230 C62,174 84,160 120,160 C156,160 178,174 182,230 Z"
          fill="${shirtColor}" stroke="#1A1A2E" stroke-width="5"/>
        <!-- Collar -->
        <polygon points="100,160 120,184 140,160" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="4" stroke-linejoin="round"/>
        <!-- Elementary School Yellow Name Tag -->
        <rect x="136" y="186" width="26" height="12" rx="3" fill="#FFD93D" stroke="#1A1A2E" stroke-width="3"/>
        <!-- Neck -->
        <rect x="108" y="144" width="24" height="22" rx="8" fill="${skinColor}" stroke="#1A1A2E" stroke-width="4"/>
        <!-- Ears -->
        <circle cx="64" cy="114" r="13" fill="${skinColor}" stroke="#1A1A2E" stroke-width="4.5"/>
        <circle cx="176" cy="114" r="13" fill="${skinColor}" stroke="#1A1A2E" stroke-width="4.5"/>
        <!-- Head -->
        <ellipse cx="120" cy="110" rx="56" ry="54" fill="${skinColor}" stroke="#1A1A2E" stroke-width="5"/>
        <!-- Hair -->
        ${getStudentHair(hairStyle, hairColor)}
        <!-- Face Expression -->
        ${getStudentFace(mood, variant)}
        ${glassesSVG}
      </g>
      ${trashCanSVG}
    </svg>`;
  }

  // ==================== FEMALE TEACHER FLAT SHOE KICK SVG ====================
  function getTeacherKickSVG() {
    return `
    <svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg">
      <!-- Speed Impact Lines -->
      <line x1="8" y1="36" x2="54" y2="50" stroke="#FF4757" stroke-width="6" stroke-linecap="round"/>
      <line x1="4" y1="68" x2="48" y2="72" stroke="#FFD93D" stroke-width="6" stroke-linecap="round"/>
      <line x1="12" y1="102" x2="58" y2="94" stroke="#FF4757" stroke-width="5" stroke-linecap="round"/>
      <!-- Female Teacher Skirt Hem + Slender Calf + Flat Ballet Shoe -->
      <g transform="rotate(-14 110 70)">
        <!-- Pleated Skirt Hem -->
        <path d="M4,22 L54,36 L48,104 L4,108 Z" fill="#2B2D42" stroke="#1A1A2E" stroke-width="4.5" stroke-linejoin="round"/>
        <line x1="18" y1="28" x2="18" y2="104" stroke="#4A4E69" stroke-width="3"/>
        <line x1="34" y1="32" x2="34" y2="103" stroke="#4A4E69" stroke-width="3"/>
        <!-- Slender Female Calf & Ankle -->
        <path d="M52,44 Q90,46 132,58 L128,88 Q88,92 48,94 Z" fill="#FFD6B0" stroke="#1A1A2E" stroke-width="4.5" stroke-linejoin="round"/>
        <!-- Stylish Women's Flat Shoe (Mary Jane / Ballet Flat) -->
        <path d="M122,86 C126,68 136,64 148,68 C164,74 176,66 188,68 C206,72 214,82 210,94 C206,104 184,106 152,104 L122,100 Z"
          fill="#9B2226" stroke="#1A1A2E" stroke-width="4.5" stroke-linejoin="round"/>
        <!-- Flat Thin Sole -->
        <path d="M122,96 L210,95 C206,104 184,106 152,104 L122,100 Z" fill="#1A1A2E"/>
        <!-- Cute Strap & Little Bow on Flat Shoe -->
        <path d="M142,67 Q148,80 144,96" fill="none" stroke="#9B2226" stroke-width="6" stroke-linecap="round"/>
        <path d="M142,67 Q148,80 144,96" fill="none" stroke="#1A1A2E" stroke-width="2"/>
        <circle cx="182" cy="72" r="5" fill="#FFD93D" stroke="#1A1A2E" stroke-width="2.5"/>
        <ellipse cx="196" cy="84" rx="8" ry="3" transform="rotate(14 196 84)" fill="#FFFFFF" opacity="0.55"/>
      </g>
    </svg>`;
  }

  // ==================== 8 DISTINCT ENTITLED PARENT BOSSES ====================
  function getBossOutfitAndHair(bossId, isSlapped, isShocked, isApology) {
    let hairBack = '';
    let hairFront = '';
    let outfit = '';
    let accessory = '';
    const rot = isSlapped ? 'rotate(14 140 100) translate(10 -8)' : isApology ? 'rotate(6 140 90)' : '';

    switch (bossId) {
      case 'auntie':
        hairBack = `<g transform="${rot}">
          <circle cx="68" cy="94" r="34" fill="#5A2A27" stroke="#1A1A2E" stroke-width="5"/>
          <circle cx="212" cy="94" r="34" fill="#5A2A27" stroke="#1A1A2E" stroke-width="5"/>
          <circle cx="96" cy="56" r="32" fill="#5A2A27" stroke="#1A1A2E" stroke-width="5"/>
          <circle cx="184" cy="56" r="32" fill="#5A2A27" stroke="#1A1A2E" stroke-width="5"/>
          <circle cx="140" cy="48" r="36" fill="#5A2A27" stroke="#1A1A2E" stroke-width="5"/>
        </g>`;
        hairFront = `<path d="M80,96 C94,66 132,64 148,74 C168,62 192,72 200,96 C178,80 156,80 140,86 C120,78 96,82 80,96 Z" fill="#5A2A27" stroke="#1A1A2E" stroke-width="4.5"/>`;
        outfit = `<path d="M56,265 C62,196 92,182 140,182 C188,182 218,196 224,265 Z" fill="#F4A261" stroke="#1A1A2E" stroke-width="5"/>
          <circle cx="96" cy="218" r="8" fill="#6C3B1F"/><circle cx="122" cy="240" r="7" fill="#6C3B1F"/>
          <circle cx="176" cy="214" r="9" fill="#6C3B1F"/><circle cx="192" cy="242" r="7" fill="#6C3B1F"/>
          <g fill="#FFFFFF" stroke="#1A1A2E" stroke-width="2.5">
            <circle cx="114" cy="192" r="6"/><circle cx="127" cy="197" r="6"/><circle cx="140" cy="199" r="6"/><circle cx="153" cy="197" r="6"/><circle cx="166" cy="192" r="6"/>
          </g>`;
        accessory = isApology ? '' : `<g transform="${isSlapped ? 'translate(42 -26) rotate(36 140 112)' : isShocked ? 'translate(0 12) rotate(-5 140 112)' : ''}">
          <rect x="86" y="100" width="44" height="22" rx="8" fill="#1A1A2E" stroke="#FFD93D" stroke-width="3.5"/>
          <rect x="150" y="100" width="44" height="22" rx="8" fill="#1A1A2E" stroke="#FFD93D" stroke-width="3.5"/>
          <line x1="130" y1="110" x2="150" y2="110" stroke="#FFD93D" stroke-width="4"/>
        </g>`;
        break;

      case 'tycoon':
        hairFront = `<g transform="${isSlapped ? 'rotate(-24 140 70) translate(-12 -14)' : ''}">
          <path d="M78,100 C74,60 100,48 112,68 C100,72 90,82 86,102 Z" fill="#1A1A2E" stroke="#1A1A2E" stroke-width="4"/>
          <path d="M202,100 C206,60 180,48 168,68 C180,72 190,82 194,102 Z" fill="#1A1A2E" stroke="#1A1A2E" stroke-width="4"/>
          <path d="M108,58 Q142,40 176,62" fill="none" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round"/>
          <path d="M114,66 Q142,50 170,68" fill="none" stroke="#1A1A2E" stroke-width="4" stroke-linecap="round"/>
        </g>`;
        outfit = `<path d="M46,265 C52,194 86,180 140,180 C194,180 228,194 234,265 Z" fill="#D62828" stroke="#1A1A2E" stroke-width="5"/>
          <polygon points="116,180 140,214 164,180" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="4"/>
          <path d="M104,186 Q140,234 176,186" fill="none" stroke="#FFD93D" stroke-width="11" stroke-linecap="round"/>
          <path d="M104,186 Q140,234 176,186" fill="none" stroke="#1A1A2E" stroke-width="3" stroke-dasharray="6 6"/>`;
        accessory = isApology ? '' : `<path d="M114,136 Q140,126 166,136" fill="none" stroke="#1A1A2E" stroke-width="7" stroke-linecap="round"/>`;
        break;

      case 'karen':
        hairBack = `<circle cx="140" cy="38" r="24" fill="#2B2D42" stroke="#1A1A2E" stroke-width="5"/>
          <line x1="106" y1="34" x2="174" y2="40" stroke="#FF4757" stroke-width="5" stroke-linecap="round"/>`;
        hairFront = `<path d="M76,104 C76,52 108,44 140,44 C172,44 204,52 204,104 L140,72 Z" fill="#2B2D42" stroke="#1A1A2E" stroke-width="5" stroke-linejoin="round"/>`;
        outfit = `<path d="M56,265 C62,196 92,182 140,182 C188,182 218,196 224,265 Z" fill="#6D597A" stroke="#1A1A2E" stroke-width="5"/>
          <polygon points="112,182 140,218 168,182" fill="#FFFDF5" stroke="#1A1A2E" stroke-width="4"/>`;
        accessory = isApology ? '' : `<g transform="${isSlapped ? 'translate(-34 -20) rotate(-32 140 112)' : isShocked ? 'translate(0 8)' : ''}">
          <polygon points="84,102 130,108 122,124 92,122" fill="rgba(255,255,255,0.55)" stroke="#1A1A2E" stroke-width="4"/>
          <polygon points="196,102 150,108 158,124 188,122" fill="rgba(255,255,255,0.55)" stroke="#1A1A2E" stroke-width="4"/>
          <line x1="130" y1="112" x2="150" y2="112" stroke="#1A1A2E" stroke-width="4"/>
        </g>`;
        break;

      case 'grandma':
        hairBack = `<g fill="#CED4DA" stroke="#1A1A2E" stroke-width="4.5">
          <circle cx="72" cy="88" r="24"/><circle cx="208" cy="88" r="24"/>
          <circle cx="90" cy="58" r="24"/><circle cx="190" cy="58" r="24"/>
          <circle cx="122" cy="48" r="24"/><circle cx="158" cy="48" r="24"/>
        </g>`;
        hairFront = `<path d="M84,96 Q112,72 140,84 Q168,72 196,96 Q172,62 140,64 Q108,62 84,96 Z" fill="#DEE2E6" stroke="#1A1A2E" stroke-width="4"/>`;
        outfit = `<path d="M56,265 C62,196 92,182 140,182 C188,182 218,196 224,265 Z" fill="#B56576" stroke="#1A1A2E" stroke-width="5"/>
          <circle cx="98" cy="218" r="7" fill="#FFD166"/><circle cx="178" cy="214" r="7" fill="#FFD166"/>
          <circle cx="140" cy="236" r="8" fill="#FFE5EC"/>
          <g fill="#2EC4B6" stroke="#1A1A2E" stroke-width="2.5">
            <circle cx="116" cy="194" r="6"/><circle cx="132" cy="199" r="6"/><circle cx="148" cy="199" r="6"/><circle cx="164" cy="194" r="6"/>
          </g>`;
        accessory = isApology ? '' : `<g transform="${isSlapped ? 'translate(26 -18) rotate(24 140 112)' : ''}">
          <circle cx="110" cy="116" r="16" fill="rgba(255,255,255,0.4)" stroke="#8C5A32" stroke-width="3.5"/>
          <circle cx="170" cy="116" r="16" fill="rgba(255,255,255,0.4)" stroke="#8C5A32" stroke-width="3.5"/>
          <line x1="126" y1="116" x2="154" y2="116" stroke="#8C5A32" stroke-width="3.5"/>
        </g>`;
        break;

      case 'influencer':
        hairBack = `<path d="M54,230 C44,132 62,48 140,44 C218,48 236,132 226,230 Z" fill="#FFD166" stroke="#1A1A2E" stroke-width="5"/>`;
        hairFront = `<path d="M74,108 C82,56 126,52 142,76 C160,52 198,58 206,108 C184,78 160,76 142,88 C122,74 96,80 74,108 Z" fill="#FFD166" stroke="#1A1A2E" stroke-width="4.5"/>`;
        outfit = `<path d="M62,265 C68,200 94,186 140,186 C186,186 212,200 218,265 Z" fill="#FF5D8F" stroke="#1A1A2E" stroke-width="5"/>
          <path d="M98,194 Q140,216 182,194" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>`;
        accessory = `<circle cx="72" cy="144" r="14" fill="none" stroke="#FFD93D" stroke-width="5"/>
          <circle cx="208" cy="144" r="14" fill="none" stroke="#FFD93D" stroke-width="5"/>`;
        break;

      case 'lawyer':
        hairFront = `<path d="M76,106 C72,56 108,42 156,48 C194,54 208,74 202,106 C184,78 158,70 112,78 C94,82 84,92 76,106 Z" fill="#1D3557" stroke="#1A1A2E" stroke-width="4.5"/>`;
        outfit = `<path d="M48,265 C54,194 86,180 140,180 C194,180 226,194 232,265 Z" fill="#1D3557" stroke="#1A1A2E" stroke-width="5"/>
          <polygon points="116,180 140,224 164,180" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="4"/>
          <polygon points="134,190 146,190 148,236 140,248 132,236" fill="#E63946" stroke="#1A1A2E" stroke-width="3.5"/>`;
        accessory = isApology ? '' : `<g transform="${isSlapped ? 'translate(-28 -18) rotate(-25 140 112)' : ''}">
          <rect x="88" y="102" width="42" height="20" rx="3" fill="rgba(255,255,255,0.45)" stroke="#FFD93D" stroke-width="3.5"/>
          <rect x="150" y="102" width="42" height="20" rx="3" fill="rgba(255,255,255,0.45)" stroke="#FFD93D" stroke-width="3.5"/>
          <line x1="130" y1="112" x2="150" y2="112" stroke="#FFD93D" stroke-width="3.5"/>
        </g>`;
        break;

      case 'gangster':
        hairFront = `<path d="M80,96 C80,54 108,46 140,46 C172,46 200,54 200,96 L188,76 L92,76 Z" fill="#1A1A2E" stroke="#1A1A2E" stroke-width="4.5"/>`;
        outfit = `<path d="M46,265 C52,192 86,180 140,180 C194,180 228,192 234,265 Z" fill="#2A9D8F" stroke="#1A1A2E" stroke-width="5"/>
          <polygon points="110,180 140,236 170,180" fill="#FFD1A9" stroke="#1A1A2E" stroke-width="4"/>
          <path d="M124,200 L140,214 L156,200 M132,216 L148,224" fill="none" stroke="#1A1A2E" stroke-width="3.5"/>
          <circle cx="84" cy="222" r="10" fill="#E9C46A"/><circle cx="196" cy="220" r="10" fill="#E76F51"/>`;
        accessory = isApology ? '' : `<g transform="${isSlapped ? 'translate(36 -24) rotate(32 140 112)' : ''}">
          <polygon points="82,102 132,106 126,124 88,122" fill="#1A1A2E" stroke="#FFFFFF" stroke-width="3"/>
          <polygon points="198,102 148,106 154,124 192,122" fill="#1A1A2E" stroke="#FFFFFF" stroke-width="3"/>
          <line x1="132" y1="110" x2="148" y2="110" stroke="#1A1A2E" stroke-width="4"/>
        </g>`;
        break;

      case 'tigerdad':
      default:
        hairFront = `<path d="M76,104 C74,56 106,42 140,44 C174,42 206,56 204,104 L188,82 L166,90 L140,76 L114,90 L92,82 Z" fill="#343A40" stroke="#1A1A2E" stroke-width="4.5" stroke-linejoin="round"/>`;
        outfit = `<path d="M52,265 C58,194 90,180 140,180 C190,180 222,194 228,265 Z" fill="#4EA8DE" stroke="#1A1A2E" stroke-width="5"/>
          <line x1="90" y1="190" x2="90" y2="262" stroke="#1D3557" stroke-width="3"/>
          <line x1="190" y1="190" x2="190" y2="262" stroke="#1D3557" stroke-width="3"/>
          <line x1="60" y1="226" x2="220" y2="226" stroke="#1D3557" stroke-width="3"/>
          <path d="M116,182 L140,224 L164,182" fill="none" stroke="#FF4757" stroke-width="5"/>
          <rect x="126" y="220" width="28" height="32" rx="4" fill="#FFFDF5" stroke="#1A1A2E" stroke-width="3"/>`;
        accessory = isApology ? '' : `<g transform="${isSlapped ? 'translate(22 -22) rotate(28 140 112)' : ''}">
          <rect x="86" y="100" width="44" height="24" rx="5" fill="rgba(255,255,255,0.45)" stroke="#1A1A2E" stroke-width="5.5"/>
          <rect x="150" y="100" width="44" height="24" rx="5" fill="rgba(255,255,255,0.45)" stroke="#1A1A2E" stroke-width="5.5"/>
          <line x1="130" y1="112" x2="150" y2="112" stroke="#1A1A2E" stroke-width="5"/>
        </g>`;
        break;
    }

    return { hairBack, hairFront, outfit, accessory };
  }

  function getBossSVG(bossId, mood = 'arrogant', slapCount = 0) {
    const isSlapped = mood === 'slapped';
    const isShocked = mood === 'shocked';
    const swellScale = Math.min(1.5, 1 + slapCount * 0.06);
    const { hairBack, hairFront, outfit, accessory } = getBossOutfitAndHair(bossId, isSlapped, isShocked, false);

    // Facial Expressions
    let faceExpr = '';
    if (mood === 'arrogant') {
      faceExpr = `
        <path d="M90,94 L128,104" stroke="#1A1A2E" stroke-width="6" stroke-linecap="round"/>
        <path d="M190,94 L152,104" stroke="#1A1A2E" stroke-width="6" stroke-linecap="round"/>
        <circle cx="110" cy="113" r="6" fill="#1A1A2E"/>
        <circle cx="170" cy="113" r="6" fill="#1A1A2E"/>
        <!-- Giant Roaring Mouth -->
        <path d="M104,142 C122,130 158,130 176,142 C180,166 164,178 140,178 C116,178 100,166 104,142 Z"
          fill="#9B2226" stroke="#1A1A2E" stroke-width="5"/>
        <rect x="114" y="140" width="52" height="10" rx="2" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="2.5"/>
        <ellipse cx="140" cy="170" rx="18" ry="8" fill="#FF758F"/>
        <!-- Anger Vein -->
        <path d="M180,76 L174,84 L182,88 M188,82 L182,88 L190,94" fill="none" stroke="#FF4757" stroke-width="4" stroke-linecap="round"/>
      `;
    } else if (mood === 'shocked') {
      faceExpr = `
        <path d="M90,94 Q110,82 126,96" fill="none" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round"/>
        <path d="M190,94 Q170,82 154,96" fill="none" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round"/>
        <circle cx="110" cy="113" r="14" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="4"/>
        <circle cx="110" cy="113" r="3.5" fill="#1A1A2E"/>
        <circle cx="170" cy="113" r="14" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="4"/>
        <circle cx="170" cy="113" r="3.5" fill="#1A1A2E"/>
        <!-- Trembling Shocked Mouth -->
        <path d="M110,152 Q120,142 130,152 Q140,162 150,152 Q160,142 170,152" fill="none" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round"/>
        <!-- Cold Sweat Drops -->
        <path d="M196,86 Q204,104 196,112 Q188,104 196,86 Z" fill="#4CC9F0" stroke="#1A1A2E" stroke-width="3"/>
        <path d="M82,92 Q89,108 82,115 Q75,108 82,92 Z" fill="#4CC9F0" stroke="#1A1A2E" stroke-width="3"/>
      `;
    } else {
      // SLAPPED!! Swollen cheeks, spiral eyes, crooked mouth, flying tooth!
      faceExpr = `
        <!-- Bright Swollen Cheeks -->
        <ellipse cx="96" cy="138" rx="${18 * swellScale}" ry="${14 * swellScale}" fill="#FF4757" opacity="0.65"/>
        <ellipse cx="184" cy="138" rx="${18 * swellScale}" ry="${14 * swellScale}" fill="#FF4757" opacity="0.65"/>
        <!-- Dizzy X / Spiral Eyes -->
        <path d="M98,104 L122,122 M122,104 L98,122" stroke="#1A1A2E" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M158,104 L182,122 M182,104 L158,122" stroke="#1A1A2E" stroke-width="5.5" stroke-linecap="round"/>
        <!-- Crooked Slapped Mouth -->
        <path d="M114,154 C132,140 164,148 176,162 C164,178 128,176 114,154 Z"
          fill="#9B2226" stroke="#1A1A2E" stroke-width="4.5"/>
        <!-- Flying Tooth! -->
        <rect x="208" y="138" width="14" height="14" rx="3" transform="rotate(34 208 138)" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="3"/>
        <!-- Stars Spinning Above Head -->
        <text x="66" y="42" font-size="24">💫</text>
        <text x="192" y="42" font-size="24">⭐</text>
      `;
    }

    return `
    <svg viewBox="0 0 280 265" xmlns="http://www.w3.org/2000/svg">
      ${hairBack}
      ${outfit}
      <!-- Neck -->
      <rect x="124" y="164" width="32" height="24" rx="8" fill="#FFD1A9" stroke="#1A1A2E" stroke-width="4.5"/>
      <!-- Ears -->
      <circle cx="74" cy="122" r="14" fill="#FFD1A9" stroke="#1A1A2E" stroke-width="4.5"/>
      <circle cx="206" cy="122" r="14" fill="#FFD1A9" stroke="#1A1A2E" stroke-width="4.5"/>
      <!-- Face Base -->
      <ellipse cx="140" cy="118" rx="66" ry="64" fill="#FFD1A9" stroke="#1A1A2E" stroke-width="5"/>
      ${hairFront}
      ${faceExpr}
      ${accessory}
    </svg>`;
  }

  // ==================== RED COMIC SLAP HANDPRINT ====================
  function getPalmMarkSVG() {
    return `
    <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <path d="M32,74 C22,60 22,38 34,32 C40,30 46,38 48,48 L48,14 C48,6 58,6 60,14 L62,44 L66,8 C68,0 78,2 78,10 L76,44 L84,16 C86,8 96,12 94,20 L88,52 L98,32 C102,24 112,30 108,38 L94,76 C90,96 76,112 54,112 C36,112 36,88 32,74 Z"
        fill="#FF2A4B" stroke="#800F2F" stroke-width="4" stroke-linejoin="round"/>
    </svg>`;
  }

  // ==================== HILARIOUS BATTERED DYNAMIC-INJURY APOLOGY SVGs ====================
  function getApologizingStudentSVG(config = {}, injuryType = 'default') {
    const {
      hairStyle = 'spiky',
      hairColor = '#1A1A2E',
      shirtColor = '#FF6B6B',
      skinColor = '#FFD6B0'
    } = config;

    // Injury-Specific Hilarious Props (Clean! ZERO poop-shaped stacked bumps!)
    let topProp = `
      <!-- Clean Forehead Bandage & Comic Dizzy Stars (NO stacked poop bumps!) -->
      <g transform="translate(120 74) rotate(-6)">
        <rect x="-20" y="-7" width="40" height="14" rx="4" fill="#FFFDF5" stroke="#1A1A2E" stroke-width="3"/>
        <rect x="-7" y="-7" width="14" height="14" fill="#FFE5EC" stroke="#1A1A2E" stroke-width="2"/>
      </g>
      <text x="58" y="42" font-size="20">💫</text>
      <text x="164" y="44" font-size="18">💧</text>`;

    let cheekExtra = '';

    if (injuryType === 'electroshock') {
      // 被電：焦黑巨大冒煙爆炸頭！
      topProp = `
        <g fill="#1A1A2E" stroke="#1A1A2E" stroke-width="4">
          <circle cx="64" cy="64" r="24"/><circle cx="94" cy="40" r="28"/>
          <circle cx="124" cy="34" r="30"/><circle cx="154" cy="42" r="28"/><circle cx="178" cy="66" r="24"/>
        </g>
        <circle cx="102" cy="12" r="7" fill="#E9ECEF" stroke="#1A1A2E" stroke-width="2.5"/>
        <circle cx="146" cy="10" r="9" fill="#E9ECEF" stroke="#1A1A2E" stroke-width="2.5"/>
        <text x="176" y="42" font-size="20">⚡</text>`;
    } else if (injuryType === 'ecopond') {
      // 踢下生態池：頭頂大荷葉＋呆萌綠青蛙＋滴水！
      topProp = `
        <ellipse cx="120" cy="52" rx="54" ry="14" fill="#52B788" stroke="#1A1A2E" stroke-width="4"/>
        <g transform="translate(120 30)">
          <ellipse cx="0" cy="8" rx="17" ry="12" fill="#70E000" stroke="#1A1A2E" stroke-width="3.5"/>
          <circle cx="-9" cy="-2" r="6" fill="#70E000" stroke="#1A1A2E" stroke-width="3"/>
          <circle cx="9" cy="-2" r="6" fill="#70E000" stroke="#1A1A2E" stroke-width="3"/>
          <circle cx="-9" cy="-2" r="2.5" fill="#1A1A2E"/><circle cx="9" cy="-2" r="2.5" fill="#1A1A2E"/>
        </g>`;
      cheekExtra = `<path d="M70,96 L70,136 M172,96 L172,136" stroke="#4CC9F0" stroke-width="5" stroke-linecap="round"/>`;
    } else if (injuryType === 'shoeslap') {
      // 被鞋搧：臉上印著清晰運動鞋鞋底印！
      cheekExtra = `
        <g transform="translate(88 130) rotate(18) scale(0.75)">
          <rect x="-24" y="-12" width="48" height="24" rx="10" fill="#3A86FF" stroke="#1A1A2E" stroke-width="3.5" opacity="0.85"/>
          <line x1="-10" y1="-10" x2="-10" y2="10" stroke="#FFFFFF" stroke-width="3"/>
          <line x1="2" y1="-10" x2="2" y2="10" stroke="#FFFFFF" stroke-width="3"/>
          <line x1="12" y1="-10" x2="12" y2="10" stroke="#FFFFFF" stroke-width="3"/>
        </g>`;
    } else if (injuryType === 'chairlaunch') {
      // 彈射撞黑板：頭上沾滿白粉筆灰與黑板碎屑＋額頭紗布！
      topProp = `
        <g transform="translate(120 74) rotate(5)">
          <rect x="-20" y="-7" width="40" height="14" rx="4" fill="#FFFDF5" stroke="#1A1A2E" stroke-width="3"/>
        </g>
        <rect x="74" y="34" width="16" height="8" rx="2" transform="rotate(-24 74 34)" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="2.5"/>
        <rect x="154" y="32" width="16" height="8" rx="2" transform="rotate(28 154 32)" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="2.5"/>`;
    } else if (injuryType === 'maprun') {
      // 畫地圖罰跑：背後插終點旗＋喘到吐舌頭！
      topProp = `
        <line x1="176" y1="22" x2="176" y2="112" stroke="#1A1A2E" stroke-width="5"/>
        <polygon points="176,22 212,34 176,48" fill="#FF4757" stroke="#1A1A2E" stroke-width="3.5"/>`;
      cheekExtra = `<path d="M126,154 C126,174 146,174 146,152 Z" fill="#FF5D8F" stroke="#1A1A2E" stroke-width="3.5"/>`;
    } else if (injuryType === 'globespin') {
      topProp = `
        <circle cx="120" cy="30" r="18" fill="#4CC9F0" stroke="#1A1A2E" stroke-width="4"/>
        <path d="M112,22 Q124,24 120,38 Z" fill="#52B788"/>`;
    } else if (injuryType === 'eraser') {
      cheekExtra = `<ellipse cx="120" cy="120" rx="48" ry="42" fill="#FFFFFF" opacity="0.58"/>`;
    } else if (injuryType === 'slapstudent') {
      cheekExtra = `
        <g transform="translate(74 114) scale(0.28) rotate(14)">
          <path d="M32,74 C22,60 22,38 34,32 C40,30 46,38 48,48 L48,14 C48,6 58,6 60,14 L62,44 L66,8 C68,0 78,2 78,10 L76,44 L84,16 C86,8 96,12 94,20 L88,52 L98,32 C102,24 112,30 108,38 L94,76 C90,96 76,112 54,112 C36,112 36,88 32,74 Z"
            fill="#C1121F" stroke="#590D22" stroke-width="6"/>
        </g>`;
    }

    return `
    <svg viewBox="0 0 240 220" xmlns="http://www.w3.org/2000/svg">
      <!-- Trembling Humble Dogeza Motion Lines -->
      <path d="M28,74 Q16,96 24,120" fill="none" stroke="#2EC4B6" stroke-width="5" stroke-linecap="round"/>
      <path d="M212,74 Q224,96 216,120" fill="none" stroke="#2EC4B6" stroke-width="5" stroke-linecap="round"/>
      <g transform="translate(0 16) rotate(9 120 145)">
        <!-- Kneeling Humble Body -->
        <path d="M62,220 C66,168 88,156 120,156 C152,156 174,168 178,220 Z"
          fill="${shirtColor}" stroke="#1A1A2E" stroke-width="5"/>
        <polygon points="102,156 120,178 138,156" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="4"/>
        <circle cx="64" cy="114" r="12" fill="${skinColor}" stroke="#1A1A2E" stroke-width="4.5"/>
        <circle cx="176" cy="114" r="12" fill="${skinColor}" stroke="#1A1A2E" stroke-width="4.5"/>
        <!-- Swollen Lumpy Battered Head -->
        <path d="M64,110 C64,74 88,58 120,58 C152,58 176,74 176,110 C184,132 174,162 146,162 C136,164 104,164 94,162 C64,162 56,132 64,110 Z"
          fill="${skinColor}" stroke="#1A1A2E" stroke-width="5"/>
        ${injuryType === 'electroshock' ? '' : getStudentHair(hairStyle, hairColor)}
        ${topProp}
        <!-- BIG PURPLE-BLACK SWOLLEN PANDA EYES (ONE SWOLLEN SHUT!) -->
        <ellipse cx="92" cy="113" rx="20" ry="15" fill="#4A154B" opacity="0.84"/>
        <ellipse cx="148" cy="114" rx="21" ry="16" fill="#5A189A" opacity="0.82"/>
        <!-- Extremely Pitiful Steep Crying Eyebrows -->
        <path d="M74,104 Q88,88 106,94" fill="none" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round"/>
        <path d="M166,104 Q152,88 134,94" fill="none" stroke="#1A1A2E" stroke-width="5" stroke-linecap="round"/>
        <!-- Squeezed Wailing > < Crying Eyes (Left Swollen Shut!) -->
        <path d="M80,108 L102,115 L80,122" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M160,108 L138,115 L160,122" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Giant Gushing Waterfall Tears! -->
        <path d="M82,122 Q74,148 72,172 M92,124 Q88,150 86,174" stroke="#4CC9F0" stroke-width="6" stroke-linecap="round"/>
        <path d="M158,122 Q166,148 168,172 M148,124 Q152,150 154,174" stroke="#4CC9F0" stroke-width="6" stroke-linecap="round"/>
        <!-- Lopsided Giant Swollen Red Pig-Cheek + X Gauze Bandage -->
        <ellipse cx="78" cy="136" rx="20" ry="16" fill="#FF4757" opacity="0.62"/>
        <g transform="translate(154 134) rotate(-18)">
          <rect x="-16" y="-6" width="32" height="12" rx="3" fill="#FFFDF5" stroke="#1A1A2E" stroke-width="2.5"/>
          <rect x="-6" y="-16" width="12" height="32" rx="3" fill="#FFFDF5" stroke="#1A1A2E" stroke-width="2.5"/>
        </g>
        ${cheekExtra}
        <!-- ULTRA-MISERABLE QUIVERING WAILING MOUTH (NO SMILE!) + Missing Front Tooth -->
        <path d="M96,154 Q120,130 144,154 Q132,163 120,156 Q108,163 96,154 Z" fill="#800F2F" stroke="#1A1A2E" stroke-width="4" stroke-linejoin="round"/>
        <rect x="105" y="146" width="8" height="6" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="2"/>
        <rect x="128" y="146" width="8" height="6" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="2"/>
        <!-- Nosebleed Tissue Plug + Giant Dangling Snot Bubble! -->
        <rect x="112" y="124" width="7" height="14" rx="3" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="2.5"/>
        <circle cx="131" cy="133" r="9" fill="#E0FBFC" stroke="#4CC9F0" stroke-width="2.5" opacity="0.92"/>
        <circle cx="134" cy="130" r="2.8" fill="#FFFFFF"/>
        <!-- Prostrate Trembling Dogeza Hands Pressed Down -->
        <g transform="translate(120 184)">
          <ellipse cx="-26" cy="12" rx="18" ry="10" fill="${skinColor}" stroke="#1A1A2E" stroke-width="4"/>
          <ellipse cx="26" cy="12" rx="18" ry="10" fill="${skinColor}" stroke="#1A1A2E" stroke-width="4"/>
        </g>
      </g>
    </svg>`;
  }

  function getApologizingBossSVG(bossId = 'auntie', isUltraBattered = false) {
    const { hairBack, hairFront, outfit } = getBossOutfitAndHair(bossId, false, false, true);

    const dragRopeExtra = isUltraBattered
      ? `
        <!-- Rope Loops & Broken Chair Splinters from Campus Drag! -->
        <path d="M74,210 Q140,226 206,210 M68,232 Q140,248 212,232" fill="none" stroke="#D4A373" stroke-width="9" stroke-linecap="round"/>
        <path d="M74,210 Q140,226 206,210 M68,232 Q140,248 212,232" fill="none" stroke="#1A1A2E" stroke-width="3" stroke-dasharray="6 6"/>
        <rect x="192" y="46" width="12" height="44" rx="3" transform="rotate(28 192 46)" fill="#C68B59" stroke="#1A1A2E" stroke-width="3.5"/>
        <ellipse cx="86" cy="146" rx="14" ry="8" fill="#A47148" opacity="0.55"/>`
      : '';

    return `
    <svg viewBox="0 0 280 255" xmlns="http://www.w3.org/2000/svg">
      <!-- Shivering Dogeza Lines -->
      <path d="M32,78 Q18,104 28,132" fill="none" stroke="#2EC4B6" stroke-width="6" stroke-linecap="round"/>
      <path d="M248,78 Q262,104 252,132" fill="none" stroke="#2EC4B6" stroke-width="6" stroke-linecap="round"/>
      <g transform="translate(0 16) rotate(-7 140 155)">
        ${hairBack}
        ${outfit}
        ${dragRopeExtra}
        <circle cx="76" cy="124" r="13" fill="#FFD1A9" stroke="#1A1A2E" stroke-width="4.5"/>
        <circle cx="204" cy="124" r="13" fill="#FFD1A9" stroke="#1A1A2E" stroke-width="4.5"/>
        <!-- Lumpy Swollen Bruised Face -->
        <path d="M78,118 C78,76 106,58 140,58 C174,58 202,76 202,118 C212,144 202,178 172,178 C158,182 122,182 108,178 C78,178 68,144 78,118 Z"
          fill="#FFD1A9" stroke="#1A1A2E" stroke-width="5"/>
        ${hairFront}
        <!-- Clean Forehead Bandage (ZERO poop-shaped bumps!) -->
        <g transform="translate(140 82) rotate(-5)">
          <rect x="-24" y="-7" width="48" height="14" rx="4" fill="#FFFDF5" stroke="#1A1A2E" stroke-width="3"/>
          <rect x="-8" y="-7" width="16" height="14" fill="#FFE5EC" stroke="#1A1A2E" stroke-width="2"/>
        </g>
        <!-- HUGE PURPLE-BLACK SWOLLEN PANDA EYES! -->
        <ellipse cx="108" cy="118" rx="25" ry="18" fill="#4A154B" opacity="0.88"/>
        <ellipse cx="172" cy="120" rx="25" ry="18" fill="#5A189A" opacity="0.86"/>
        <!-- Steep Pitiful Wailing Eyebrows & Squeezed Crying Eyes -->
        <path d="M86,106 Q104,88 124,96" fill="none" stroke="#1A1A2E" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M194,106 Q176,88 156,96" fill="none" stroke="#1A1A2E" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M94,112 L120,120 L94,128" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M186,112 L160,120 L186,128" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Giant Gushing Waterfall Tears -->
        <path d="M96,128 Q86,158 84,186 M108,130 Q102,158 100,186" stroke="#4CC9F0" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M184,128 Q194,158 196,186 M172,130 Q178,158 180,186" stroke="#4CC9F0" stroke-width="6.5" stroke-linecap="round"/>
        <!-- Huge Swollen Crimson Pig-Cheeks + X Bandages -->
        <ellipse cx="94" cy="148" rx="24" ry="16" fill="#FF4757" opacity="0.68"/>
        <ellipse cx="186" cy="148" rx="24" ry="16" fill="#FF4757" opacity="0.68"/>
        <g transform="translate(184 144) rotate(18)">
          <rect x="-19" y="-6.5" width="38" height="13" rx="3" fill="#FFFDF5" stroke="#1A1A2E" stroke-width="3"/>
          <rect x="-6.5" y="-19" width="13" height="38" rx="3" fill="#FFFDF5" stroke="#1A1A2E" stroke-width="3"/>
        </g>
        <g transform="translate(94 146) rotate(-20)">
          <rect x="-17" y="-6" width="34" height="12" rx="3" fill="#FFFDF5" stroke="#1A1A2E" stroke-width="3"/>
          <rect x="-6" y="-17" width="12" height="34" rx="3" fill="#FFFDF5" stroke="#1A1A2E" stroke-width="3"/>
        </g>
        <!-- Tissue Nose Plug + Giant Snot Bubble + WAILING CRYING MOUTH (NO SMILE!) -->
        <rect x="130" y="128" width="9" height="18" rx="4" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="2.5"/>
        <circle cx="151" cy="142" r="9" fill="#E0FBFC" stroke="#4CC9F0" stroke-width="2.5" opacity="0.92"/>
        <path d="M110,168 Q140,140 170,168 Q154,180 140,171 Q126,180 110,168 Z" fill="#800F2F" stroke="#1A1A2E" stroke-width="4.5" stroke-linejoin="round"/>
        <rect x="122" y="159" width="10" height="7" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="2"/>
        <rect x="150" y="159" width="10" height="7" fill="#FFFFFF" stroke="#1A1A2E" stroke-width="2"/>
        <!-- Groveling Dogeza Hands Pressed Flat on Floor -->
        <g transform="translate(140 212)">
          <ellipse cx="-32" cy="14" rx="22" ry="12" fill="#FFD1A9" stroke="#1A1A2E" stroke-width="4.5"/>
          <ellipse cx="32" cy="14" rx="22" ry="12" fill="#FFD1A9" stroke="#1A1A2E" stroke-width="4.5"/>
        </g>
      </g>
    </svg>`;
  }

  Game.characters = {
    getTitleTeacherSVG,
    getStudentSVG,
    getBossSVG,
    getPalmMarkSVG,
    getTeacherKickSVG,
    getApologizingStudentSVG,
    getApologizingBossSVG
  };
})(window);
