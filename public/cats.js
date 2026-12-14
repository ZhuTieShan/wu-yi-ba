// 12 hand-drawn SVG meme cats with distinct breeds, markings, stats & AI styles
window.WU_CATS = [
  {
    id: 'tabby',
    stage: 1,
    name: '狸花大爷',
    tag: '新手练手',
    desc: '经典菜市场吵架王，爱哈气但破绽很大',
    breed: 'tabby',
    pitch: 1.0,
    ai: { intervalMs: [1250, 1750], windupMs: 880, hissChance: 0.28, reactHissChance: 0.14, power: 1.0, maxComposure: 38, favorite: '老吴!!' }
  },
  {
    id: 'black',
    stage: 2,
    name: '纯黑老吴',
    tag: '招牌主角',
    desc: '嗓门极大，一开口就是标准“老吴!!”',
    breed: 'black',
    pitch: 0.92,
    ai: { intervalMs: [1150, 1620], windupMs: 820, hissChance: 0.30, reactHissChance: 0.18, power: 1.06, maxComposure: 42, favorite: '老吴!!' }
  },
  {
    id: 'orange',
    stage: 3,
    name: '橘猫胖虎',
    tag: '吨位压制',
    desc: '体型自带威慑，每喊一句都很有分量',
    breed: 'orange',
    pitch: 0.82,
    ai: { intervalMs: [1200, 1680], windupMs: 800, hissChance: 0.25, reactHissChance: 0.20, power: 1.18, maxComposure: 48, favorite: '老吴!!' }
  },
  {
    id: 'cow',
    stage: 4,
    name: '奶牛精神小伙',
    tag: '神经质',
    desc: '节奏飘忽不定，突然就给你哈一嗓子',
    breed: 'cow',
    pitch: 1.12,
    ai: { intervalMs: [920, 1520], windupMs: 740, hissChance: 0.42, reactHissChance: 0.24, power: 1.12, maxComposure: 44, favorite: '哈——！' }
  },
  {
    id: 'calico',
    stage: 5,
    name: '三花大姐',
    tag: '嘴毒抢话',
    desc: '最烦复读机，你敢连点她就敢抢话打断',
    breed: 'calico',
    pitch: 1.18,
    ai: { intervalMs: [980, 1420], windupMs: 710, hissChance: 0.36, reactHissChance: 0.30, power: 1.16, maxComposure: 48, favorite: '内个内个!' }
  },
  {
    id: 'white',
    stage: 6,
    name: '白猫仙女',
    tag: '高冷反杀',
    desc: '表面优雅，其实一激就炸毛反手哈气',
    breed: 'white',
    pitch: 1.25,
    ai: { intervalMs: [950, 1380], windupMs: 680, hissChance: 0.40, reactHissChance: 0.34, power: 1.20, maxComposure: 50, favorite: '哈——！' }
  },
  {
    id: 'siamese',
    stage: 7,
    name: '暹罗煤球',
    tag: '机关枪',
    desc: '语速超快，一秒三句“内个内个”念到你头晕',
    breed: 'siamese',
    pitch: 1.08,
    ai: { intervalMs: [780, 1180], windupMs: 640, hissChance: 0.30, reactHissChance: 0.32, power: 1.18, maxComposure: 52, favorite: '内个内个!' }
  },
  {
    id: 'british',
    stage: 8,
    name: '蓝猫警长',
    tag: '心态极稳',
    desc: '大饼脸自带防御，很难把它吵到破防',
    breed: 'british',
    pitch: 0.86,
    ai: { intervalMs: [900, 1280], windupMs: 650, hissChance: 0.34, reactHissChance: 0.36, power: 1.26, maxComposure: 66, favorite: '老吴!!' }
  },
  {
    id: 'sphynx',
    stage: 9,
    name: '无毛外星猫',
    tag: '心理战',
    desc: '大耳朵雷达监听，极其擅长抓你出招抢话',
    breed: 'sphynx',
    pitch: 1.32,
    ai: { intervalMs: [800, 1200], windupMs: 590, hissChance: 0.44, reactHissChance: 0.42, power: 1.28, maxComposure: 56, favorite: '内个内个!' }
  },
  {
    id: 'munchkin',
    stage: 10,
    name: '矮脚柯基猫',
    tag: '底盘很稳',
    desc: '腿虽短但气势凶猛，高频连续输出不停歇',
    breed: 'munchkin',
    pitch: 1.16,
    ai: { intervalMs: [720, 1080], windupMs: 560, hissChance: 0.38, reactHissChance: 0.44, power: 1.32, maxComposure: 60, favorite: '我来同你吴!' }
  },
  {
    id: 'mainecoon',
    stage: 11,
    name: '缅因巨兽',
    tag: '气场碾压',
    desc: '狮王鬃毛自带压迫感，被它抢话一下掉一大截',
    breed: 'mainecoon',
    pitch: 0.72,
    ai: { intervalMs: [740, 1080], windupMs: 540, hissChance: 0.42, reactHissChance: 0.46, power: 1.44, maxComposure: 68, favorite: '老吴!!' }
  },
  {
    id: 'king',
    stage: 12,
    name: '哈基米之王',
    tag: '第12只 · 传说Boss',
    desc: '评论区公认“第12只咋都哈不过”的终极吵架王',
    breed: 'king',
    pitch: 0.96,
    isBoss: true,
    ai: { intervalMs: [640, 960], windupMs: 490, hissChance: 0.48, reactHissChance: 0.54, power: 1.54, maxComposure: 74, favorite: '就你不准吴!' }
  }
];

/**
 * Render an expressive hand-drawn chalk/white-line SVG cat.
 * @param {string} breed - Breed identifier
 * @param {string} mood - idle | shout | hiss | interrupted | shocked | pofang | chew | win | lose
 * @param {'left'|'right'} side - 'left' faces right (player), 'right' faces left (opponent)
 */
window.renderCatSVG = function renderCatSVG(breed, mood = 'idle', side = 'left') {
  const isRight = side === 'right';
  const stroke = '#f3f3f3';
  const fill = breed === 'white' ? '#363636' : '#232323';
  const isPuffed = mood === 'hiss' || mood === 'shocked';
  const isFat = breed === 'orange' || breed === 'british';
  const isShort = breed === 'munchkin';
  const isSphynx = breed === 'sphynx';
  const isMaine = breed === 'mainecoon';
  const isKing = breed === 'king';

  // Head & ear geometry per breed (continuous single closed path — no stray M inside!)
  const earL = isSphynx
    ? 'M 40 58 L 24 14 L 68 38'
    : 'M 42 56 L 44 20 L 70 40';
  const earR = isSphynx
    ? 'L 146 14 L 130 58'
    : 'L 126 20 L 128 56';

  const headRx = isFat ? 48 : 44;
  const headPath = `
    ${earL}
    Q 85 34 ${isSphynx ? 102 : 100} ${isSphynx ? 38 : 40}
    ${earR}
    C ${85 + headRx + 5} 62, ${85 + headRx + 2} 96, ${85 + headRx - 14} 102
    Q 85 108 ${85 - headRx + 14} 102
    C ${85 - headRx - 2} 96, ${85 - headRx - 5} 62, ${isSphynx ? 40 : 42} ${isSphynx ? 58 : 56} Z
  `;

  // Body geometry (sits neatly below head with 2 cute paws)
  const bodyTopY = isShort ? 104 : 98;
  const bodyBottomY = 148;
  const bodyLeftX = isFat ? 38 : 44;
  const bodyRightX = isFat ? 132 : 126;

  // Spiky puffed back fur when hissing/startled (like the Douyin video!)
  const bodyPath = isPuffed
    ? `M ${bodyLeftX + 10} ${bodyTopY}
       L ${bodyLeftX - 10} ${bodyTopY + 8}
       L ${bodyLeftX + 2} ${bodyTopY + 15}
       L ${bodyLeftX - 12} ${bodyTopY + 24}
       L ${bodyLeftX + 2} ${bodyTopY + 31}
       L ${bodyLeftX - 6} ${bodyTopY + 39}
       Q ${bodyLeftX + 4} ${bodyBottomY} ${bodyLeftX + 20} ${bodyBottomY}
       L ${bodyLeftX + 34} ${bodyBottomY}
       Q ${bodyLeftX + 40} ${bodyBottomY - 8} ${bodyLeftX + 42} ${bodyBottomY - 12}
       Q ${bodyLeftX + 44} ${bodyBottomY - 8} ${bodyLeftX + 50} ${bodyBottomY}
       L ${bodyRightX - 16} ${bodyBottomY}
       Q ${bodyRightX + 2} ${bodyBottomY} ${bodyRightX - 2} ${bodyTopY + 26}
       Q ${bodyRightX - 4} ${bodyTopY + 8} ${bodyRightX - 14} ${bodyTopY} Z`
    : `M ${bodyLeftX + 10} ${bodyTopY}
       C ${bodyLeftX - 4} ${bodyTopY + 12}, ${bodyLeftX - 4} ${bodyBottomY - 4}, ${bodyLeftX + 16} ${bodyBottomY}
       L ${bodyLeftX + 34} ${bodyBottomY}
       Q ${bodyLeftX + 40} ${bodyBottomY - 7} ${bodyLeftX + 42} ${bodyBottomY - 11}
       Q ${bodyLeftX + 44} ${bodyBottomY - 7} ${bodyLeftX + 50} ${bodyBottomY}
       L ${bodyRightX - 14} ${bodyBottomY}
       C ${bodyRightX + 4} ${bodyBottomY - 4}, ${bodyRightX + 4} ${bodyTopY + 12}, ${bodyRightX - 12} ${bodyTopY} Z`;

  // Tail (on outer left side in canonical left-cat coordinates; mirrored for right cat)
  const tailPath = isPuffed
    ? `M ${bodyLeftX + 2} 136 C 18 134, 14 106, 22 86 C 24 80, 16 74, 24 68`
    : breed === 'tabby'
      ? `M ${bodyLeftX + 2} 138 C 18 140, 14 118, 20 98 C 22 92, 30 92, 29 102 C 28 118, 28 128, ${bodyLeftX + 4} 131`
      : `M ${bodyLeftX + 4} 136 C 20 134, 14 114, 22 96 C 26 88, 18 82, 24 76`;

  // Breed-specific markings
  let markings = '';
  if (breed === 'tabby') {
    markings = `
      <path d="M 70 43 L 77 56 L 85 45 L 93 56 L 100 43" fill="none" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 41 72 L 54 74 M 41 82 L 55 83" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M 129 72 L 116 74 M 129 82 L 115 83" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M 45 118 L 60 120 M 44 130 L 62 131" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M 125 118 L 110 120 M 125 130 L 108 131" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M 17 110 L 28 111 M 18 122 L 29 122" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round"/>
    `;
  } else if (breed === 'orange') {
    markings = `
      <path d="M 74 42 L 77 53 M 85 40 L 85 53 M 96 42 L 93 53" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M 38 74 L 51 76 M 132 74 L 119 76" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>
      <path d="M 42 124 Q 56 121 66 125 M 128 124 Q 114 121 104 125" fill="none" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round"/>
    `;
  } else if (breed === 'cow') {
    markings = `
      <path d="M 45 48 C 60 46, 68 58, 66 72 C 56 76, 44 74, 41 64 Z" fill="rgba(245,245,245,0.16)" stroke="${stroke}" stroke-width="2.5"/>
      <ellipse cx="110" cy="126" rx="11" ry="8" fill="rgba(245,245,245,0.18)" stroke="${stroke}" stroke-width="2.4"/>
      <circle cx="64" cy="119" r="6" fill="rgba(245,245,245,0.18)" stroke="${stroke}" stroke-width="2.2"/>
    `;
  } else if (breed === 'calico') {
    markings = `
      <path d="M 98 40 C 118 42, 128 54, 128 68 C 114 68, 102 60, 98 40 Z" fill="rgba(255,216,102,0.22)" stroke="${stroke}" stroke-width="2.5"/>
      <path d="M 42 74 C 54 74, 58 84, 54 96 C 46 94, 40 86, 42 74 Z" fill="rgba(255,160,122,0.24)" stroke="${stroke}" stroke-width="2.4"/>
      <path d="M 55 62 L 50 58 M 115 62 L 120 58" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round"/>
    `;
  } else if (breed === 'white') {
    markings = `
      <path d="M 76 38 Q 85 28 94 38" fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>
      <path d="M 72 108 L 85 114 L 98 108 L 98 119 L 85 114 L 72 119 Z" fill="rgba(255,255,255,0.18)" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>
    `;
  } else if (breed === 'siamese') {
    markings = `
      <ellipse cx="85" cy="76" rx="28" ry="20" fill="#171717" stroke="rgba(245,245,245,0.35)" stroke-width="2"/>
      <path d="M 46 50 L 47 26 L 65 40 Z" fill="#151515"/>
      <path d="M 124 50 L 123 26 L 105 40 Z" fill="#151515"/>
    `;
  } else if (breed === 'british') {
    markings = `
      <polygon points="85,112 88,119 95,119 89,123 91,130 85,126 79,130 81,123 75,119 82,119" fill="none" stroke="#ffd866" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M 42 84 Q 36 88 42 92 M 128 84 Q 134 88 128 92" fill="none" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round"/>
    `;
  } else if (breed === 'sphynx') {
    markings = `
      <path d="M 72 47 Q 85 43 98 47 M 75 53 Q 85 50 95 53" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M 33 25 L 54 41 M 137 25 L 116 41" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>
    `;
  } else if (breed === 'munchkin') {
    markings = `
      <path d="M 60 116 Q 85 122 110 116" fill="none" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="6 5"/>
    `;
  } else if (breed === 'mainecoon') {
    markings = `
      <path d="M 44 20 L 40 10 M 126 20 L 130 10" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M 52 102 L 62 115 L 74 106 L 85 118 L 96 106 L 108 115 L 118 102" fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    `;
  } else if (breed === 'king') {
    markings = `
      <path d="M 65 26 L 70 8 L 80 18 L 85 4 L 90 18 L 100 8 L 105 26 Z" fill="rgba(255,216,102,0.22)" stroke="#ffd866" stroke-width="3" stroke-linejoin="round"/>
      <path d="M 85 41 L 81 51 L 88 51 L 84 60" fill="none" stroke="#ffd866" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    `;
  }

  // Expressive Eyes & Mouth (drawn in left-cat coords, facing slightly right!)
  let face = '';
  const eyeLx = 69;
  const eyeRx = 104;
  const eyeY = 69;

  if (mood === 'shout') {
    // Fierce angled brows + wide shouting white mouth (just like Douyin screenshot!)
    face = `
      <path d="M ${eyeLx - 8} ${eyeY - 5} L ${eyeLx + 9} ${eyeY + 3}" stroke="${stroke}" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M ${eyeRx + 8} ${eyeY - 5} L ${eyeRx - 9} ${eyeY + 3}" stroke="${stroke}" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M 76 79 Q 90 74 104 80 Q 102 97 89 97 Q 76 96 76 79 Z" fill="${stroke}"/>
      <path d="M 84 91 Q 91 88 97 92" fill="none" stroke="#232323" stroke-width="2.5" stroke-linecap="round"/>
    `;
  } else if (mood === 'hiss' || mood === 'shocked') {
    // Giant saucer eyes + pinpoint pupils + wide hissing mouth with fangs!
    face = `
      <circle cx="${eyeLx}" cy="${eyeY - 1}" r="9.5" fill="#232323" stroke="${stroke}" stroke-width="3.2"/>
      <circle cx="${eyeLx + 1.5}" cy="${eyeY - 1}" r="2.8" fill="${stroke}"/>
      <circle cx="${eyeRx}" cy="${eyeY - 1}" r="9.5" fill="#232323" stroke="${stroke}" stroke-width="3.2"/>
      <circle cx="${eyeRx - 1.5}" cy="${eyeY - 1}" r="2.8" fill="${stroke}"/>
      <path d="M 75 81 Q 89 75 103 82 Q 100 98 88 97 Q 76 96 75 81 Z" fill="${stroke}"/>
      <path d="M 80 81 L 83 87 L 86 81 M 93 81 L 96 87 L 99 81" fill="#232323"/>
    `;
  } else if (mood === 'interrupted') {
    // Squinty half-closed defeated eyes + tiny w frown (just like step_51_shot_2.png!)
    face = `
      <path d="M ${eyeLx - 9} ${eyeY - 2} L ${eyeLx + 9} ${eyeY - 2}" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M ${eyeLx - 7} ${eyeY - 2} A 7 6 0 0 0 ${eyeLx + 7} ${eyeY - 2}" fill="none" stroke="${stroke}" stroke-width="2.6"/>
      <circle cx="${eyeLx}" cy="${eyeY + 1}" r="2" fill="${stroke}"/>
      <path d="M ${eyeRx - 9} ${eyeY - 2} L ${eyeRx + 9} ${eyeY - 2}" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M ${eyeRx - 7} ${eyeY - 2} A 7 6 0 0 0 ${eyeRx + 7} ${eyeY - 2}" fill="none" stroke="${stroke}" stroke-width="2.6"/>
      <circle cx="${eyeRx}" cy="${eyeY + 1}" r="2" fill="${stroke}"/>
      <path d="M 80 86 Q 86 81 92 86" fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>
    `;
  } else if (mood === 'pofang') {
    // Panicked mismatched eyes + wavy mouth + sweat drop!
    face = `
      <circle cx="${eyeLx}" cy="${eyeY}" r="9" fill="#232323" stroke="${stroke}" stroke-width="3"/>
      <circle cx="${eyeLx + 1}" cy="${eyeY}" r="2.2" fill="${stroke}"/>
      <circle cx="${eyeRx}" cy="${eyeY}" r="11" fill="#232323" stroke="${stroke}" stroke-width="3"/>
      <circle cx="${eyeRx - 1}" cy="${eyeY}" r="2.2" fill="${stroke}"/>
      <path d="M 76 86 Q 81 81 86 86 Q 91 91 96 86" fill="none" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M 122 44 Q 130 55 124 61 Q 118 55 122 44 Z" fill="#ffd866"/>
    `;
  } else if (mood === 'chew') {
    // Chill smug eyes + chewing gum bubble!
    face = `
      <path d="M ${eyeLx - 8} ${eyeY} Q ${eyeLx} ${eyeY - 5} ${eyeLx + 8} ${eyeY}" fill="none" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M ${eyeRx - 8} ${eyeY} Q ${eyeRx} ${eyeY - 5} ${eyeRx + 8} ${eyeY}" fill="none" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="101" cy="85" r="14" fill="rgba(255,158,196,0.32)" stroke="#ff9ec4" stroke-width="3"/>
      <path d="M 95 79 Q 99 75 104 77" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>
    `;
  } else if (mood === 'win') {
    // Cocky happy grin
    face = `
      <path d="M ${eyeLx - 8} ${eyeY + 2} Q ${eyeLx} ${eyeY - 8} ${eyeLx + 8} ${eyeY + 2}" fill="none" stroke="${stroke}" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M ${eyeRx - 8} ${eyeY + 2} Q ${eyeRx} ${eyeY - 8} ${eyeRx + 8} ${eyeY + 2}" fill="none" stroke="${stroke}" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M 78 82 Q 87 94 97 82" fill="none" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round"/>
    `;
  } else if (mood === 'lose') {
    // Dizzy X eyes
    face = `
      <path d="M ${eyeLx - 6} ${eyeY - 6} L ${eyeLx + 6} ${eyeY + 6} M ${eyeLx + 6} ${eyeY - 6} L ${eyeLx - 6} ${eyeY + 6}" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M ${eyeRx - 6} ${eyeY - 6} L ${eyeRx + 6} ${eyeY + 6} M ${eyeRx + 6} ${eyeY - 6} L ${eyeRx - 6} ${eyeY + 6}" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M 80 88 Q 87 82 94 88" fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>
    `;
  } else {
    // Idle determined standoff
    face = `
      <circle cx="${eyeLx}" cy="${eyeY}" r="5.5" fill="#232323" stroke="${stroke}" stroke-width="3"/>
      <circle cx="${eyeLx + 1}" cy="${eyeY}" r="2" fill="${stroke}"/>
      <circle cx="${eyeRx}" cy="${eyeY}" r="5.5" fill="#232323" stroke="${stroke}" stroke-width="3"/>
      <circle cx="${eyeRx + 1}" cy="${eyeY}" r="2" fill="${stroke}"/>
      <path d="M 80 83 Q 84 87 88 83 Q 92 87 96 83" fill="none" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round"/>
    `;
  }

  // Inner group mirrors horizontally when rendered as right-side opponent so both cats face each other
  const flipAttr = isRight ? 'transform="translate(170, 0) scale(-1, 1)"' : '';

  return `
    <svg viewBox="0 0 170 156" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g ${flipAttr}>
        <!-- Tail -->
        <path d="${tailPath}" fill="none" stroke="${stroke}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Body -->
        <path d="${bodyPath}" fill="${fill}" stroke="${stroke}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Head -->
        <path d="${headPath}" fill="${fill}" stroke="${stroke}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Breed Markings -->
        ${markings}
        <!-- Face / Expression -->
        ${face}
      </g>
    </svg>
  `;
};
