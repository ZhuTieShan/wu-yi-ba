(() => {
  const CATS = window.WU_CATS || [];
  const audio = window.wuAudio;
  const STORAGE_KEY = 'wu_yi_ba_save_v2';
  const PATCH_VERSION = 'v1.2';
  const PATCH_SEEN_KEY = 'wu_yi_ba_seen_patch';

  // ---------------- Balance Constants (Aligned with Worker & Server) ----------------
  const CD_LAOWU = 320;
  const CD_NEIGE = 240;
  const CD_HA_BASE = 2200;     // Built-in CD for 哈——！ (stops mindless spam)
  const CD_HA_REFUND = 1300;   // Skill reward CD when landing Interrupt or Pofang Finisher!
  const CD_HA_STARTLE = 1600;  // Mutual hiss startle CD

  // ---------------- DOM Elements ----------------
  const el = {
    modeSoloBtn: document.getElementById('modeSoloBtn'),
    modePvpBtn: document.getElementById('modePvpBtn'),
    onlineDot: document.getElementById('onlineDot'),
    stageBadge: document.getElementById('stageBadge'),
    pvpBanner: document.getElementById('pvpBanner'),
    pvpStatusText: document.getElementById('pvpStatusText'),
    pingBadge: document.getElementById('pingBadge'),
    copyInviteBtn: document.getElementById('copyInviteBtn'),
    pvpLobbyBtn: document.getElementById('pvpLobbyBtn'),

    gameCard: document.getElementById('gameCard'),
    modeMicroBadge: document.getElementById('modeMicroBadge'),
    playerSideLabel: document.getElementById('playerSideLabel'),
    enemySideLabel: document.getElementById('enemySideLabel'),
    timerDisplay: document.getElementById('timerDisplay'),
    tugBarFill: document.getElementById('tugBarFill'),
    tugBarDivider: document.getElementById('tugBarDivider'),
    statusHeadline: document.getElementById('statusHeadline'),

    playerCallout: document.getElementById('playerCallout'),
    playerCalloutText: document.getElementById('playerCalloutText'),
    enemyCallout: document.getElementById('enemyCallout'),
    enemyCalloutText: document.getElementById('enemyCalloutText'),
    fxLayer: document.getElementById('fxLayer'),
    clashFx: document.getElementById('clashFx'),
    telegraphBadge: document.getElementById('telegraphBadge'),
    pofangTag: document.getElementById('pofangTag'),
    selfPofangTag: document.getElementById('selfPofangTag'),

    playerMotion: document.getElementById('playerMotion'),
    enemyMotion: document.getElementById('enemyMotion'),
    playerRig: document.getElementById('playerRig'),
    enemyRig: document.getElementById('enemyRig'),
    playerCatHost: document.getElementById('playerCatHost'),
    enemyCatHost: document.getElementById('enemyCatHost'),
    playerCatName: document.getElementById('playerCatName'),
    enemyCatName: document.getElementById('enemyCatName'),
    playerStressFill: document.getElementById('playerStressFill'),
    enemyStressFill: document.getElementById('enemyStressFill'),

    gumBtn: document.getElementById('gumBtn'),
    hintLine: document.getElementById('hintLine'),
    btnLaowu: document.getElementById('btnLaowu'),
    btnNeige: document.getElementById('btnNeige'),
    btnHa: document.getElementById('btnHa'),
    btnHaLabel: document.getElementById('btnHaLabel'),
    btnHaSub: document.getElementById('btnHaSub'),
    soundToggleBtn: document.getElementById('soundToggleBtn'),
    voiceModeBtn: document.getElementById('voiceModeBtn'),
    restartBtn: document.getElementById('restartBtn'),
    pickCatBtn: document.getElementById('pickCatBtn'),
    defeatedCount: document.getElementById('defeatedCount'),

    pvpWaitOverlay: document.getElementById('pvpWaitOverlay'),
    waitBig: document.getElementById('waitBig'),
    waitTitle: document.getElementById('waitTitle'),
    waitSub: document.getElementById('waitSub'),
    waitActions: document.getElementById('waitActions'),
    waitCopyBtn: document.getElementById('waitCopyBtn'),
    waitLeaveBtn: document.getElementById('waitLeaveBtn'),

    resultOverlay: document.getElementById('resultOverlay'),
    resultEmoji: document.getElementById('resultEmoji'),
    resultTitle: document.getElementById('resultTitle'),
    resultSub: document.getElementById('resultSub'),
    statInterrupts: document.getElementById('statInterrupts'),
    statBreaks: document.getElementById('statBreaks'),
    statMaxCombo: document.getElementById('statMaxCombo'),
    nextStageBtn: document.getElementById('nextStageBtn'),
    replayBtn: document.getElementById('replayBtn'),

    pvpModal: document.getElementById('pvpModal'),
    closePvpModal: document.getElementById('closePvpModal'),
    pvpConnBadge: document.getElementById('pvpConnBadge'),
    nicknameInput: document.getElementById('nicknameInput'),
    quickMatchBtn: document.getElementById('quickMatchBtn'),
    createRoomBtn: document.getElementById('createRoomBtn'),
    roomCodeInput: document.getElementById('roomCodeInput'),
    joinRoomBtn: document.getElementById('joinRoomBtn'),

    catModal: document.getElementById('catModal'),
    catModalTabs: document.getElementById('catModalTabs'),
    closeCatModal: document.getElementById('closeCatModal'),
    catGrid: document.getElementById('catGrid'),
    confirmCatBtn: document.getElementById('confirmCatBtn'),

    helpBtn: document.getElementById('helpBtn'),
    helpModal: document.getElementById('helpModal'),
    closeHelpModal: document.getElementById('closeHelpModal'),
    closeHelpConfirm: document.getElementById('closeHelpConfirm'),
    openPatchBtn: document.getElementById('openPatchBtn'),
    patchModal: document.getElementById('patchModal'),
    closePatchModal: document.getElementById('closePatchModal'),
    confirmPatchBtn: document.getElementById('confirmPatchBtn'),
    toast: document.getElementById('toast')
  };

  // ---------------- Save State ----------------
  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return {
      playerCatId: 'black',
      enemyCatId: 'tabby',
      defeated: [],
      nickname: `哈基米${Math.floor(100 + Math.random() * 900)}`
    };
  }

  function persistSave() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(save)); } catch (_) {}
  }

  const save = loadSave();
  function getCat(id) {
    return CATS.find(c => c.id === id) || CATS[0];
  }

  // ---------------- App & Battle State ----------------
  const app = {
    mode: 'solo',
    playerCatId: save.playerCatId || 'black',
    enemyCatId: save.enemyCatId || 'tabby',
    nickname: save.nickname || '哈基米',

    power: 50,
    timeLeft: 30,
    playerMood: 'idle',
    enemyMood: 'idle',
    gumUsed: false,
    pofangEnemy: false,
    pofangSelf: false,
    selfStress: 0,
    enemyStress: 0,

    // Solo round state
    soloState: 'ready',
    lastMove: null,
    repeatCount: 0,
    combo: 0,
    maxCombo: 0,
    interrupts: 0,
    breaks: 0,
    enemyComposure: 38,
    enemyMaxComposure: 38,
    enemyWindupMove: null,
    enemyWindupTimer: null,
    enemyActionTimer: null,
    enemyActiveHissUntil: 0,
    playerActiveVocalUntil: 0,
    pofangTimer: null,
    tickTimer: null,
    cooldownUntil: { laowu: 0, neige: 0, ha: 0 },

    // PvP state + Optimistic Prediction
    ws: null,
    wsConnected: false,
    wsHeartbeat: null,
    rttMs: null,
    onlineCount: 0,
    pvpState: 'lobby',
    roomCode: '',
    pvpOpponent: null,
    pvpSelfRematch: false,
    pendingRoomJoin: null,
    lastOptimisticMove: null, // { move, at }

    // Modal temp selections
    modalTab: 'enemy',
    tempPlayerCatId: save.playerCatId || 'black',
    tempEnemyCatId: save.enemyCatId || 'tabby'
  };

  let timers = {
    playerCallout: null,
    enemyCallout: null,
    clash: null,
    moodP: null,
    moodE: null,
    toast: null,
    haCdInterval: null,
    cdCleanups: {}
  };

  // ---------------- FX & Game Feel Helpers ----------------
  function vibrate(pattern) {
    if (navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch (_) {}
    }
  }

  function showToast(text) {
    el.toast.textContent = text;
    el.toast.classList.remove('hidden');
    clearTimeout(timers.toast);
    timers.toast = setTimeout(() => el.toast.classList.add('hidden'), 1800);
  }

  function setHeadline(text, opts = {}) {
    el.statusHeadline.textContent = text;
    el.statusHeadline.classList.remove('pop', 'tilt-left', 'tilt-right', 'highlight-warn', 'highlight-danger');
    void el.statusHeadline.offsetWidth;
    el.statusHeadline.classList.add('pop');
    if (opts.tilt === 'left') el.statusHeadline.classList.add('tilt-left');
    if (opts.tilt === 'right') el.statusHeadline.classList.add('tilt-right');
    if (opts.warn) el.statusHeadline.classList.add('highlight-warn');
    if (opts.danger) el.statusHeadline.classList.add('highlight-danger');
  }

  function setHint(text, urgent = false) {
    el.hintLine.textContent = text;
    el.hintLine.classList.toggle('urgent', Boolean(urgent));
  }

  function shakeCard(level) {
    if (!level || level === 'none') return;
    const cls = level === 'heavy' ? 'shake-heavy' : (level === 'micro' ? 'shake-micro' : 'shake-light');
    el.gameCard.classList.remove('shake-micro', 'shake-light', 'shake-heavy');
    void el.gameCard.offsetWidth;
    el.gameCard.classList.add(cls);
  }

  function showCallout(side, text, duration = 650) {
    const node = side === 'player' ? el.playerCallout : el.enemyCallout;
    const textNode = side === 'player' ? el.playerCalloutText : el.enemyCalloutText;
    textNode.textContent = text;
    node.classList.remove('visible');
    void node.offsetWidth;
    node.classList.add('visible');
    const key = side === 'player' ? 'playerCallout' : 'enemyCallout';
    clearTimeout(timers[key]);
    timers[key] = setTimeout(() => node.classList.remove('visible'), duration);
  }

  function showClash(duration = 380) {
    el.clashFx.classList.add('visible');
    clearTimeout(timers.clash);
    timers.clash = setTimeout(() => el.clashFx.classList.remove('visible'), duration);
  }

  function setEnemyTelegraph(active) {
    el.telegraphBadge.classList.toggle('visible', Boolean(active));
    el.enemyRig.classList.toggle('windup-glow', Boolean(active));
  }

  function spawnSonicWave(fromSide, style = 'heavy') {
    const div = document.createElement('div');
    div.className = `sonic-wave ${fromSide === 'player' ? 'from-player' : 'from-enemy'} ${style}`;
    div.innerHTML = style === 'heavy'
      ? `<svg viewBox="0 0 48 68" fill="none"><path d="M12 10 Q32 34 12 58" stroke="#ffffff" stroke-linecap="round"/><path d="M24 16 Q40 34 24 52" stroke="#ffffff" stroke-linecap="round"/></svg>`
      : `<svg viewBox="0 0 48 68" fill="none"><path d="M16 18 Q30 34 16 50" stroke="#ffd866" stroke-linecap="round"/><path d="M26 22 Q36 34 26 46" stroke="#ffd866" stroke-linecap="round"/></svg>`;
    el.fxLayer.appendChild(div);
    setTimeout(() => div.remove(), 300);
  }

  function spawnHitPopup(side, text, kind = '') {
    const div = document.createElement('div');
    div.className = `hit-popup ${side === 'player' ? 'left' : 'right'} ${kind}`;
    div.textContent = text;
    el.fxLayer.appendChild(div);
    setTimeout(() => div.remove(), 650);
  }

  const MOTION_CLASSES = [
    'anim-lunge-right', 'anim-lunge-left', 'anim-jab-right', 'anim-jab-left',
    'anim-kb-heavy-right', 'anim-kb-heavy-left', 'anim-kb-fast-right', 'anim-kb-fast-left',
    'anim-hiss', 'anim-startle'
  ];

  function playMotion(side, animClass) {
    const node = side === 'player' ? el.playerMotion : el.enemyMotion;
    node.classList.remove(...MOTION_CLASSES);
    if (!animClass) return;
    void node.offsetWidth;
    node.classList.add(animClass);
  }

  function flashHitRig(side) {
    const rig = side === 'player' ? el.playerRig : el.enemyRig;
    rig.classList.remove('hit-flash');
    void rig.offsetWidth;
    rig.classList.add('hit-flash');
    setTimeout(() => rig.classList.remove('hit-flash'), 120);
  }

  function triggerKnockbackVisual(attackerSide, style) {
    const defenderSide = attackerSide === 'player' ? 'enemy' : 'player';
    if (style === 'heavy') {
      playMotion(attackerSide, attackerSide === 'player' ? 'anim-lunge-right' : 'anim-lunge-left');
      spawnSonicWave(attackerSide, 'heavy');
      setTimeout(() => {
        playMotion(defenderSide, defenderSide === 'enemy' ? 'anim-kb-heavy-right' : 'anim-kb-heavy-left');
        flashHitRig(defenderSide);
      }, 45);
    } else if (style === 'fast') {
      playMotion(attackerSide, attackerSide === 'player' ? 'anim-jab-right' : 'anim-jab-left');
      spawnSonicWave(attackerSide, 'fast');
      setTimeout(() => {
        playMotion(defenderSide, defenderSide === 'enemy' ? 'anim-kb-fast-right' : 'anim-kb-fast-left');
        flashHitRig(defenderSide);
      }, 35);
    }
  }

  function renderCat(side, mood, autoResetMs = 0) {
    const catId = side === 'player'
      ? app.playerCatId
      : (app.mode === 'pvp' && app.pvpOpponent ? app.pvpOpponent.catId : app.enemyCatId);
    const cat = getCat(catId);
    if (side === 'player') {
      app.playerMood = mood;
      el.playerCatHost.innerHTML = window.renderCatSVG(cat.breed, mood, 'left');
      clearTimeout(timers.moodP);
      if (autoResetMs > 0) {
        timers.moodP = setTimeout(() => {
          if (isPlaying()) renderCat('player', app.pofangSelf ? 'pofang' : 'idle');
        }, autoResetMs);
      }
    } else {
      app.enemyMood = mood;
      el.enemyCatHost.innerHTML = window.renderCatSVG(cat.breed, mood, 'right');
      clearTimeout(timers.moodE);
      if (autoResetMs > 0) {
        timers.moodE = setTimeout(() => {
          if (isPlaying()) renderCat('enemy', app.pofangEnemy ? 'pofang' : 'idle');
        }, autoResetMs);
      }
    }
  }

  function updateMomentumUI() {
    const p = Math.max(0, Math.min(100, app.power));
    el.tugBarFill.style.width = `${p}%`;
    el.tugBarDivider.style.left = `${p}%`;

    // Comedic scaling + horizontal tug-of-war crowding shift!
    const playerScale = 0.56 + (p / 100) * 0.86;
    const enemyScale = 0.56 + ((100 - p) / 100) * 0.86;
    el.playerRig.style.transform = `scale(${playerScale.toFixed(3)})`;
    el.enemyRig.style.transform = `scale(${enemyScale.toFixed(3)})`;

    // Shift positions along X so the winning cat crowds forward and losing cat is pushed back
    const shiftX = ((p - 50) / 50) * 16;
    el.playerMotion.style.transform = `translateX(${shiftX.toFixed(1)}px)`;
    el.enemyMotion.style.transform = `translateX(${shiftX.toFixed(1)}px)`;

    const canGum = isPlaying() && !app.gumUsed && p < 36;
    el.gumBtn.classList.toggle('hidden', !canGum);
  }

  function updateStressUI() {
    const ePct = Math.max(0, Math.min(100, app.enemyStress));
    const pPct = Math.max(0, Math.min(100, app.selfStress));
    el.enemyStressFill.style.width = `${ePct}%`;
    el.enemyStressFill.classList.toggle('full', ePct >= 85 || app.pofangEnemy);
    el.playerStressFill.style.width = `${pPct}%`;
    el.playerStressFill.classList.toggle('full', pPct >= 85 || app.pofangSelf);
  }

  function updatePofangUI() {
    el.pofangTag.classList.toggle('visible', app.pofangEnemy);
    el.selfPofangTag.classList.toggle('visible', app.pofangSelf);
    el.enemyMotion.classList.toggle('anim-tremble', app.pofangEnemy);
    el.playerMotion.classList.toggle('anim-tremble', app.pofangSelf);
    const haReady = Date.now() >= (app.cooldownUntil.ha || 0);
    el.btnHa.classList.toggle('recommended', (app.pofangEnemy || Boolean(app.enemyWindupMove)) && isPlaying() && haReady);
  }

  function updateTimerUI() {
    el.timerDisplay.textContent = `${Math.max(0, app.timeLeft)}s`;
    el.timerDisplay.classList.toggle('urgent', app.timeLeft <= 5 && isPlaying());
  }

  function resetAllButtonCooldowns() {
    app.cooldownUntil = { laowu: 0, neige: 0, ha: 0 };
    clearInterval(timers.haCdInterval);
    timers.haCdInterval = null;
    Object.values(timers.cdCleanups).forEach(clearTimeout);
    timers.cdCleanups = {};
    [el.btnLaowu, el.btnNeige, el.btnHa].forEach(btn => {
      btn.classList.remove('active', 'cooling', 'recommended', 'cd-ready-flash');
      const cdEl = btn.querySelector('.btn-cd');
      if (cdEl) {
        cdEl.style.transition = 'none';
        cdEl.style.height = '0%';
      }
    });
    el.btnHaLabel.textContent = '哈——！';
    el.btnHaSub.textContent = '打断 · 2.2s';
  }

  function startButtonCooldown(move, cdMs) {
    const btnMap = { laowu: el.btnLaowu, neige: el.btnNeige, ha: el.btnHa };
    const btn = btnMap[move];
    if (!btn) return;

    const now = Date.now();
    app.cooldownUntil[move] = now + cdMs;

    btn.classList.add('active');
    setTimeout(() => btn.classList.remove('active'), 110);

    if (cdMs <= 0) return;
    const cdEl = btn.querySelector('.btn-cd');
    btn.classList.add('cooling');
    cdEl.style.transition = 'none';
    cdEl.style.height = '100%';
    void cdEl.offsetWidth;
    cdEl.style.transition = `height ${cdMs}ms linear`;
    cdEl.style.height = '0%';

    clearTimeout(timers.cdCleanups[move]);
    timers.cdCleanups[move] = setTimeout(() => {
      btn.classList.remove('cooling');
      if (move === 'ha') {
        el.btnHaLabel.textContent = '哈——！';
        el.btnHaSub.textContent = '打断就绪';
        btn.classList.add('cd-ready-flash');
        setTimeout(() => btn.classList.remove('cd-ready-flash'), 360);
        updatePofangUI();
      }
    }, cdMs);

    // Live numeric countdown on 哈——！ button so player feels the tactical CD!
    if (move === 'ha') {
      clearInterval(timers.haCdInterval);
      const tickHa = () => {
        const rem = app.cooldownUntil.ha - Date.now();
        if (rem <= 0) {
          clearInterval(timers.haCdInterval);
          timers.haCdInterval = null;
          el.btnHaLabel.textContent = '哈——！';
          el.btnHaSub.textContent = '打断 · 2.2s';
          el.btnHa.classList.remove('cooling');
          updatePofangUI();
          return;
        }
        el.btnHaLabel.textContent = `${(rem / 1000).toFixed(1)}s`;
        el.btnHaSub.textContent = '冷却中';
      };
      tickHa();
      timers.haCdInterval = setInterval(tickHa, 80);
      updatePofangUI();
    }
  }

  // Smoothly shorten remaining 哈——！ CD when server/solo confirms skill interrupt refund!
  function adjustHaCooldown(newTotalCdMs) {
    const now = Date.now();
    const targetUntil = now + Math.max(250, newTotalCdMs - 80);
    if (targetUntil < app.cooldownUntil.ha - 120) {
      const rem = targetUntil - now;
      app.cooldownUntil.ha = targetUntil;
      const cdEl = el.btnHa.querySelector('.btn-cd');
      const pct = Math.min(100, Math.round((rem / CD_HA_BASE) * 100));
      cdEl.style.transition = 'none';
      cdEl.style.height = `${pct}%`;
      void cdEl.offsetWidth;
      cdEl.style.transition = `height ${rem}ms linear`;
      cdEl.style.height = '0%';
      clearTimeout(timers.cdCleanups.ha);
      timers.cdCleanups.ha = setTimeout(() => {
        el.btnHa.classList.remove('cooling');
        el.btnHaLabel.textContent = '哈——！';
        el.btnHaSub.textContent = '打断就绪';
        el.btnHa.classList.add('cd-ready-flash');
        setTimeout(() => el.btnHa.classList.remove('cd-ready-flash'), 360);
        updatePofangUI();
      }, rem);
    }
  }

  function isPlaying() {
    return app.mode === 'solo' ? app.soloState === 'playing' : app.pvpState === 'playing';
  }

  function updatePingUI() {
    if (app.mode !== 'pvp' || !app.wsConnected || app.rttMs === null) {
      el.pingBadge.classList.add('hidden');
      return;
    }
    el.pingBadge.classList.remove('hidden', 'mid', 'high');
    el.pingBadge.textContent = `${app.rttMs}ms`;
    if (app.rttMs >= 260) el.pingBadge.classList.add('high');
    else if (app.rttMs >= 130) el.pingBadge.classList.add('mid');
  }

  function updateHeaderNames() {
    const pCat = getCat(app.playerCatId);
    el.playerCatName.textContent = pCat.name;

    if (app.mode === 'solo') {
      const eCat = getCat(app.enemyCatId);
      el.modeMicroBadge.textContent = `AI同款 · ${PATCH_VERSION}`;
      el.playerSideLabel.textContent = '我方';
      el.enemySideLabel.textContent = '对手';
      el.enemyCatName.textContent = eCat.name;
      el.stageBadge.textContent = `第 ${eCat.stage} / 12 关 · ${eCat.name}`;
      el.defeatedCount.textContent = String(save.defeated.length);
      el.pvpBanner.classList.add('hidden');
      el.restartBtn.textContent = '重新吵架';
      el.pickCatBtn.textContent = '选猫再吴一把';
    } else {
      const oppCat = app.pvpOpponent ? getCat(app.pvpOpponent.catId) : getCat('tabby');
      el.modeMicroBadge.textContent = `实时PvP · ${PATCH_VERSION}`;
      el.playerSideLabel.textContent = app.nickname || '我方';
      el.enemySideLabel.textContent = app.pvpOpponent ? app.pvpOpponent.nickname : '等待对手';
      el.enemyCatName.textContent = app.pvpOpponent ? oppCat.name : '虚位以待';
      el.stageBadge.textContent = app.roomCode ? `房号 ${app.roomCode}` : `在线 ${Math.max(1, app.onlineCount)} 人`;
      el.pvpBanner.classList.remove('hidden');
      el.restartBtn.textContent = '退出房间';
      el.pickCatBtn.textContent = '换只猫继续吴';
      updatePingUI();
    }
  }

  function resetArenaVisualsForIdle() {
    app.power = 50;
    app.timeLeft = 30;
    app.gumUsed = false;
    app.pofangEnemy = false;
    app.pofangSelf = false;
    app.selfStress = 0;
    app.enemyStress = 0;
    setEnemyTelegraph(false);
    resetAllButtonCooldowns();
    updateMomentumUI();
    updateStressUI();
    updatePofangUI();
    updateTimerUI();
  }

  // ---------------- Solo Mode (12-Stage Balanced AI) ----------------
  function clearSoloTimers() {
    clearInterval(app.tickTimer);
    clearTimeout(app.enemyActionTimer);
    clearTimeout(app.enemyWindupTimer);
    clearTimeout(app.pofangTimer);
    app.tickTimer = null;
    app.enemyActionTimer = null;
    app.enemyWindupTimer = null;
    app.pofangTimer = null;
  }

  function resetSoloRound() {
    clearSoloTimers();
    const enemy = getCat(app.enemyCatId);
    app.soloState = 'ready';
    app.lastMove = null;
    app.repeatCount = 0;
    app.combo = 0;
    app.maxCombo = 0;
    app.interrupts = 0;
    app.breaks = 0;
    app.enemyMaxComposure = enemy.ai.maxComposure;
    app.enemyComposure = enemy.ai.maxComposure;
    app.enemyWindupMove = null;
    app.enemyActiveHissUntil = 0;
    app.playerActiveVocalUntil = 0;

    resetArenaVisualsForIdle();
    el.resultOverlay.classList.add('hidden');
    el.pvpWaitOverlay.classList.add('hidden');
    updateHeaderNames();
    setHeadline('谁也不服谁');
    setHint('点任意一句，开始吵架');
    renderCat('player', 'shout');
    renderCat('enemy', 'hiss');
    showCallout('player', '老吴!!', 1600);
    showCallout('enemy', '哈——！', 1600);
    showClash(1100);
  }

  function startSoloMatch() {
    app.soloState = 'playing';
    setHint('换着喊击退叠破防，看准红光按「哈——！」');
    app.tickTimer = setInterval(() => {
      if (app.soloState !== 'playing') return;
      app.timeLeft -= 1;
      updateTimerUI();
      if (app.timeLeft <= 0) endSoloMatch('timeout');
    }, 1000);
    scheduleNextEnemyAction();
  }

  function scheduleNextEnemyAction(extraDelay = 0) {
    clearTimeout(app.enemyActionTimer);
    if (app.soloState !== 'playing') return;
    const ai = getCat(app.enemyCatId).ai;
    const [minMs, maxMs] = ai.intervalMs;
    const wait = minMs + Math.random() * (maxMs - minMs) + extraDelay;
    app.enemyActionTimer = setTimeout(() => {
      if (app.soloState !== 'playing' || app.pofangEnemy) {
        scheduleNextEnemyAction(300);
        return;
      }
      beginEnemyWindup();
    }, wait);
  }

  function beginEnemyWindup() {
    const enemy = getCat(app.enemyCatId);
    const ai = enemy.ai;
    const isHiss = Math.random() < ai.hissChance;
    const move = isHiss ? 'ha' : (Math.random() < 0.52 ? 'laowu' : 'neige');
    app.enemyWindupMove = move;

    if (move === 'ha') {
      const now = Date.now();
      app.enemyActiveHissUntil = now + 320;
      renderCat('enemy', 'hiss', 520);
      playMotion('enemy', 'anim-hiss');
      showCallout('enemy', '哈——！', 640);
      audio.playHiss(enemy.pitch, true);

      if (app.playerActiveVocalUntil > now) {
        app.playerActiveVocalUntil = 0;
        app.combo = 0;
        app.power = Math.max(0, app.power - 7.0 * ai.power);
        app.selfStress = Math.min(100, app.selfStress + 22);
        renderCat('player', 'interrupted', 520);
        playMotion('player', 'anim-kb-heavy-left');
        flashHitRig('player');
        spawnHitPopup('player', '被抢话!', 'danger');
        setHeadline('被它抢话了！', { tilt: 'right', danger: true });
        setHint('稳住！换着喊抢回气势！');
        shakeCard('light');
        vibrate(38);
        updateMomentumUI();
        updateStressUI();
        if (app.power <= 0) return endSoloMatch('ko');
      }
      app.enemyWindupMove = null;
      scheduleNextEnemyAction();
      return;
    }

    // Vocal shout windup with clear visual telegraph directly on enemy cat!
    const shoutText = move === 'laowu'
      ? (Math.random() < 0.35 ? ai.favorite : '老吴!!')
      : '内个内个!';

    renderCat('enemy', 'shout');
    setEnemyTelegraph(true);
    updatePofangUI();
    showCallout('enemy', shoutText, ai.windupMs + 180);
    if (move === 'laowu') audio.playLaoWu(enemy.pitch, true, shoutText === '我来同你吴!');
    else audio.playNeige(enemy.pitch, true);

    if (!app.pofangEnemy && Date.now() >= app.cooldownUntil.ha) {
      setHint('它开口了！抓准按「哈——！」打断！', true);
    }

    clearTimeout(app.enemyWindupTimer);
    app.enemyWindupTimer = setTimeout(() => {
      if (app.soloState !== 'playing' || !app.enemyWindupMove) return;
      const push = (move === 'laowu' ? 5.2 : 4.4) * ai.power;
      app.power = Math.max(0, app.power - push);
      app.selfStress = Math.min(100, app.selfStress + 12);
      app.enemyWindupMove = null;
      setEnemyTelegraph(false);
      triggerKnockbackVisual('enemy', move === 'laowu' ? 'heavy' : 'fast');
      audio.playImpact(move === 'laowu' ? 'heavy' : 'fast');
      spawnHitPopup('player', move === 'laowu' ? '被击退!' : '挨骂了!', 'danger');
      renderCat('enemy', 'idle');
      setHint('换着喊击退它，叠满下方黄色破防条！');
      updateMomentumUI();
      updateStressUI();
      updatePofangUI();
      if (app.power <= 0) return endSoloMatch('ko');
      scheduleNextEnemyAction();
    }, ai.windupMs);
  }

  function triggerSoloEnemyPofang() {
    clearTimeout(app.enemyWindupTimer);
    app.enemyWindupMove = null;
    setEnemyTelegraph(false);
    app.pofangEnemy = true;
    app.enemyComposure = 0;
    app.enemyStress = 100;
    audio.playPofang();
    renderCat('enemy', 'pofang');
    setHeadline('对方开始破防', { warn: true });
    setHint('趁现在，哈它！', true);
    updateStressUI();
    updatePofangUI();

    clearTimeout(app.pofangTimer);
    app.pofangTimer = setTimeout(() => {
      if (!app.pofangEnemy) return;
      app.pofangEnemy = false;
      app.enemyComposure = app.enemyMaxComposure;
      app.enemyStress = 0;
      renderCat('enemy', 'idle');
      setHint('换着喊击退它，比一直复读管用');
      updateStressUI();
      updatePofangUI();
    }, 2400);
  }

  function handleSoloMove(move) {
    audio.unlock();
    if (app.soloState === 'ended') return;
    if (app.soloState === 'ready') startSoloMatch();

    const now = Date.now();
    const pCat = getCat(app.playerCatId);
    const eCat = getCat(app.enemyCatId);

    if (move === 'gum') {
      if (app.gumUsed || app.power >= 36) return;
      app.gumUsed = true;
      app.power = Math.min(95, app.power + 13);
      app.selfStress = 0;
      audio.playGumPop();
      renderCat('player', 'chew', 900);
      showCallout('player', '嚼嚼嚼🫧', 900);
      spawnHitPopup('player', '+13% 回血!', 'warn');
      setHeadline('嚼口香糖回血！', { warn: true });
      setHint('气势回来了！继续压制它！');
      vibrate([25, 30, 25]);
      updateMomentumUI();
      updateStressUI();
      return;
    }

    if (now < (app.cooldownUntil[move] || 0)) return;

    if (move === 'ha') {
      audio.playHiss(pCat.pitch, false);
      showCallout('player', '哈——！', 600);

      // 1. Mutual hiss startle
      if (app.enemyActiveHissUntil > now) {
        app.enemyActiveHissUntil = 0;
        startButtonCooldown('ha', CD_HA_STARTLE);
        audio.playStartle();
        renderCat('player', 'shocked', 600);
        renderCat('enemy', 'shocked', 600);
        playMotion('player', 'anim-startle');
        playMotion('enemy', 'anim-startle');
        showClash(450);
        setHeadline('双方都吓了一跳');
        setHint('平手！趁冷却换着喊老吴/内个内个');
        shakeCard('light');
        vibrate([28, 35, 28]);
        return;
      }

      // 2. Pofang Finisher (CD refunded to 1.3s!)
      if (app.pofangEnemy) {
        clearTimeout(app.pofangTimer);
        app.pofangEnemy = false;
        app.enemyComposure = app.enemyMaxComposure;
        app.enemyStress = 0;
        app.breaks += 1;
        app.power = Math.min(100, app.power + 12.5);
        startButtonCooldown('ha', CD_HA_REFUND);
        audio.playInterrupt();
        audio.playImpact('heavy');
        renderCat('player', 'hiss', 550);
        renderCat('enemy', 'interrupted', 700);
        playMotion('player', 'anim-hiss');
        playMotion('enemy', 'anim-kb-heavy-right');
        flashHitRig('enemy');
        spawnHitPopup('enemy', '破防绝杀! CD缩短', 'warn');
        showClash(500);
        setHeadline('破防绝杀！', { tilt: 'left', warn: true });
        setHint('漂亮！精准绝杀返还冷却，乘胜追击！');
        shakeCard('heavy');
        vibrate([40, 25, 60]);
        updateStressUI();
        updatePofangUI();
        updateMomentumUI();
        if (app.power >= 100) return endSoloMatch('ko');
        scheduleNextEnemyAction(420);
        return;
      }

      // 3. Timed Interrupt (CD refunded to 1.3s!)
      if (app.enemyWindupMove === 'laowu' || app.enemyWindupMove === 'neige') {
        clearTimeout(app.enemyWindupTimer);
        app.enemyWindupMove = null;
        setEnemyTelegraph(false);
        app.interrupts += 1;
        app.power = Math.min(100, app.power + 8.2);
        app.enemyComposure -= 14;
        app.enemyStress = Math.min(100, Math.round(((app.enemyMaxComposure - app.enemyComposure) / app.enemyMaxComposure) * 100));
        startButtonCooldown('ha', CD_HA_REFUND);
        audio.playInterrupt();
        audio.playImpact('heavy');
        renderCat('player', 'hiss', 500);
        renderCat('enemy', 'interrupted', 600);
        playMotion('player', 'anim-hiss');
        playMotion('enemy', 'anim-kb-heavy-right');
        flashHitRig('enemy');
        spawnHitPopup('enemy', '打断! CD缩短', 'warn');
        showClash(420);
        setHeadline('打断成功！', { tilt: 'left' });
        setHint('冷却缩短至 1.3s！换着喊继续压制');
        shakeCard('light');
        vibrate(32);
        updateStressUI();
        updateMomentumUI();
        updatePofangUI();
        if (app.power >= 100) return endSoloMatch('ko');
        if (app.enemyComposure <= 0) triggerSoloEnemyPofang();
        else scheduleNextEnemyAction(260);
        return;
      }

      // 4. Whiff penalty! (Full 2.2s CD + slight -1.5% recoil)
      startButtonCooldown('ha', CD_HA_BASE);
      app.power = Math.max(0, app.power - 1.5);
      audio.playImpact('whiff');
      renderCat('player', 'interrupted', 420);
      playMotion('player', 'anim-hiss');
      spawnHitPopup('player', '哈空了 -1.5', 'danger');
      setHeadline('哈了个寂寞...', { danger: true });
      setHint('别空哈！等对面亮「! 开口了」或破防再按「哈——！」');
      updateMomentumUI();
      if (app.power <= 0) return endSoloMatch('ko');
      return;
    }

    // Vocal shouts: 老吴！(重击退) | 内个内个 (快连打)
    const cdMs = move === 'laowu' ? CD_LAOWU : CD_NEIGE;
    startButtonCooldown(move, cdMs);
    app.playerActiveVocalUntil = now + 420;
    const shoutText = move === 'laowu'
      ? (Math.random() < 0.22 ? '我来同你吴!' : '老吴!!')
      : '内个内个!';

    if (move === 'laowu') audio.playLaoWu(pCat.pitch, false, shoutText === '我来同你吴!');
    else audio.playNeige(pCat.pitch, false);

    renderCat('player', 'shout', 360);
    showCallout('player', shoutText, 520);

    // High-tier AI counter-hiss check
    const counterChance = eCat.ai.reactHissChance * (app.repeatCount >= 1 ? 1.55 : 0.65);
    if (!app.pofangEnemy && !app.enemyWindupMove && Math.random() < counterChance * 0.36) {
      app.playerActiveVocalUntil = 0;
      app.combo = 0;
      app.power = Math.max(0, app.power - 7.0 * eCat.ai.power);
      app.selfStress = Math.min(100, app.selfStress + 20);
      audio.playHiss(eCat.pitch, true);
      renderCat('enemy', 'hiss', 500);
      renderCat('player', 'interrupted', 500);
      playMotion('enemy', 'anim-hiss');
      playMotion('player', 'anim-kb-heavy-left');
      flashHitRig('player');
      showCallout('enemy', '哈——！', 600);
      spawnHitPopup('player', '被抢话!', 'danger');
      showClash(380);
      setHeadline('被它抢话了！', { tilt: 'right', danger: true });
      setHint('别光复读，交替换着喊更不容易被抢话！');
      shakeCard('light');
      vibrate(32);
      updateMomentumUI();
      updateStressUI();
      if (app.power <= 0) return endSoloMatch('ko');
      return;
    }

    if (app.lastMove === move) {
      app.repeatCount += 1;
      app.combo = 1;
    } else {
      app.repeatCount = 0;
      app.combo += 1;
      if (app.combo > app.maxCombo) app.maxCombo = app.combo;
    }
    app.lastMove = move;

    const base = move === 'laowu' ? 4.8 : 3.8;
    const mult = app.repeatCount === 0
      ? (app.combo >= 3 ? 1.35 : 1.15)
      : app.repeatCount === 1 ? 0.62 : 0.28;

    const gain = base * mult;
    app.power = Math.min(100, app.power + gain);
    app.enemyComposure -= (move === 'neige' ? 11.5 : 7.5) * mult;
    app.enemyStress = Math.min(100, Math.round(((app.enemyMaxComposure - app.enemyComposure) / app.enemyMaxComposure) * 100));

    // Knockback & Impact feel!
    if (app.repeatCount >= 2) {
      playMotion('player', 'anim-jab-right');
      setHeadline('复读没气势了');
      setHint('换着喊击退它，比一直复读管用！');
      spawnHitPopup('player', '复读衰减', 'danger');
    } else {
      const kbStyle = move === 'laowu' ? 'heavy' : 'fast';
      triggerKnockbackVisual('player', kbStyle);
      audio.playImpact(kbStyle);
      if (move === 'laowu') {
        shakeCard('micro');
        vibrate(18);
      } else {
        vibrate(10);
      }
      if (!app.pofangEnemy && !app.enemyWindupMove) {
        renderCat('enemy', 'interrupted', 240);
      }
      if (app.combo >= 3) {
        spawnHitPopup('enemy', move === 'laowu' ? `重击退 x${app.combo}!` : `连击 x${app.combo}!`, 'combo');
        setHeadline(move === 'laowu' ? '老吴重击退！' : '气势压制！', { tilt: 'left' });
        setHint('节奏太棒了，马上把对面打到破防！');
      } else {
        spawnHitPopup('enemy', move === 'laowu' ? '击退!' : '破防+', '');
        if (!app.pofangEnemy && !app.enemyWindupMove) {
          setHeadline(move === 'laowu' ? '老吴击退！' : '内个连打！');
          setHint('交替换着喊，快速叠满对手下方破防条');
        }
      }
    }

    updateMomentumUI();
    updateStressUI();
    if (app.power >= 100) return endSoloMatch('ko');

    if (!app.pofangEnemy && app.enemyComposure <= 0) {
      triggerSoloEnemyPofang();
    }
  }

  function endSoloMatch(reason) {
    if (app.soloState === 'ended') return;
    clearSoloTimers();
    app.soloState = 'ended';
    app.pofangEnemy = false;
    setEnemyTelegraph(false);
    resetAllButtonCooldowns();
    updatePofangUI();
    el.gumBtn.classList.add('hidden');

    const enemy = getCat(app.enemyCatId);
    let result = 'draw';
    if (app.power > 52) result = 'win';
    else if (app.power < 48) result = 'lose';

    if (result === 'win') {
      renderCat('player', 'win');
      renderCat('enemy', 'lose');
      audio.playResult(true);
      if (!save.defeated.includes(enemy.id)) {
        save.defeated.push(enemy.id);
        persistSave();
      }
      el.defeatedCount.textContent = String(save.defeated.length);
      el.resultEmoji.textContent = enemy.isBoss ? '👑' : '🏆';
      el.resultTitle.textContent = enemy.isBoss ? '封神！哈基米之王！' : '吵赢了！';
      el.resultSub.textContent = reason === 'ko'
        ? `${enemy.name}被你彻底哈闭嘴了`
        : `时间到！气势稳压${enemy.name}`;
    } else if (result === 'lose') {
      renderCat('player', 'lose');
      renderCat('enemy', 'win');
      audio.playResult(false);
      el.resultEmoji.textContent = '😿';
      el.resultTitle.textContent = '被对面哈懵了...';
      el.resultSub.textContent = enemy.isBoss
        ? '果然第12只不好哈过，再试一把！'
        : `差点就能吵赢${enemy.name}了`;
    } else {
      renderCat('player', 'idle');
      renderCat('enemy', 'idle');
      audio.playStartle();
      el.resultEmoji.textContent = '😼';
      el.resultTitle.textContent = '平局！谁也不服谁';
      el.resultSub.textContent = '势均力敌，再来一把分胜负！';
    }

    el.statInterrupts.textContent = String(app.interrupts);
    el.statBreaks.textContent = String(app.breaks);
    el.statMaxCombo.textContent = String(app.maxCombo);

    const nextIdx = CATS.findIndex(c => c.id === enemy.id) + 1;
    if (result === 'win' && nextIdx < CATS.length) {
      el.nextStageBtn.style.display = '';
      el.nextStageBtn.disabled = false;
      el.nextStageBtn.textContent = `挑战第${nextIdx + 1}只`;
    } else {
      el.nextStageBtn.style.display = 'none';
    }
    el.replayBtn.textContent = '再吴一把';
    el.resultOverlay.classList.remove('hidden');
  }

  // ---------------- Real-Time WebSocket PvP Mode (with 0ms Optimistic Prediction!) ----------------
  const DEFAULT_CLOUD_WS_URL = 'wss://wu-yi-ba.2153878068.workers.dev/ws';
  const CUSTOM_WS_URL = new URLSearchParams(location.search).get('ws') || '';

  function getWsUrl() {
    if (CUSTOM_WS_URL) return CUSTOM_WS_URL;
    if (location.hostname.endsWith('.github.io')) return DEFAULT_CLOUD_WS_URL;
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${location.host}/ws`;
  }

  function sendPingNow() {
    if (app.ws && app.ws.readyState === 1) {
      app.ws.send(JSON.stringify({ type: 'ping', t: Date.now() }));
    }
  }

  function connectWebSocket() {
    if (app.ws && (app.ws.readyState === 0 || app.ws.readyState === 1)) return;
    const wsUrl = getWsUrl();
    if (!wsUrl) {
      app.wsConnected = false;
      updateConnBadge();
      return;
    }

    try {
      const ws = new WebSocket(wsUrl);
      app.ws = ws;

      ws.addEventListener('open', () => {
        app.wsConnected = true;
        el.onlineDot.classList.add('connected');
        updateConnBadge();
        wsSend({ type: 'profile', catId: app.playerCatId, nickname: app.nickname });

        // Immediate RTT ping + periodic heartbeat every 10s
        sendPingNow();
        clearInterval(app.wsHeartbeat);
        app.wsHeartbeat = setInterval(sendPingNow, 10000);

        if (app.pendingRoomJoin) {
          const code = app.pendingRoomJoin;
          app.pendingRoomJoin = null;
          switchMode('pvp', false);
          wsSend({ type: 'join_room', roomCode: code, catId: app.playerCatId, nickname: app.nickname });
        }
      });

      ws.addEventListener('message', (ev) => {
        let msg;
        try { msg = JSON.parse(ev.data); } catch { return; }
        handleServerMessage(msg);
      });

      ws.addEventListener('close', () => {
        app.wsConnected = false;
        app.rttMs = null;
        clearInterval(app.wsHeartbeat);
        el.onlineDot.classList.remove('connected');
        updateConnBadge();
        updatePingUI();
        if (app.mode === 'pvp' && app.pvpState !== 'lobby') {
          showToast('与对战服务器断开，正在重连...');
        }
        setTimeout(connectWebSocket, 3000);
      });

      ws.addEventListener('error', () => {
        app.wsConnected = false;
        el.onlineDot.classList.remove('connected');
        updateConnBadge();
      });
    } catch (_) {
      app.wsConnected = false;
      updateConnBadge();
    }
  }

  function wsSend(payload) {
    if (app.ws && app.ws.readyState === 1) {
      app.ws.send(JSON.stringify(payload));
      return true;
    }
    showToast('暂未连上对战服务器，请稍候或先玩单人模式');
    return false;
  }

  function updateConnBadge() {
    if (app.wsConnected) {
      const rttTxt = app.rttMs !== null ? ` · ${app.rttMs}ms` : '';
      el.pvpConnBadge.textContent = `● 已连接对战服务器 · 在线 ${Math.max(1, app.onlineCount)} 人${rttTxt}`;
      el.pvpConnBadge.className = 'pvp-server-pill ok';
    } else if (!getWsUrl()) {
      el.pvpConnBadge.textContent = '○ 当前为纯静态版（单人12关畅玩）';
      el.pvpConnBadge.className = 'pvp-server-pill err';
    } else {
      el.pvpConnBadge.textContent = '○ 正在连接对战服务器（可先玩单人模式）';
      el.pvpConnBadge.className = 'pvp-server-pill err';
    }
  }

  function getInviteUrl() {
    const u = new URL(location.href);
    if (app.roomCode) u.searchParams.set('room', app.roomCode);
    return u.toString();
  }

  async function copyInviteLink() {
    if (!app.roomCode) {
      showToast('请先创建房间');
      return;
    }
    const url = getInviteUrl();
    const text = `来「吴一把」跟我激情吵架！房间号：${app.roomCode}，手机直接点开就能进：${url}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast(`已复制邀请链接（房号 ${app.roomCode}）`);
    } catch {
      window.prompt('复制下面链接发给好友：', url);
    }
  }

  function showWaitOverlay(big, title, sub, showButtons = true) {
    el.waitBig.textContent = big;
    el.waitTitle.textContent = title;
    el.waitSub.textContent = sub;
    el.waitActions.style.display = showButtons ? 'flex' : 'none';
    el.pvpWaitOverlay.classList.remove('hidden');
  }

  // Zero-latency instant local feedback when player taps a button in PvP!
  function optimisticPvpMove(move) {
    const now = Date.now();
    if (move === 'gum') {
      if (app.gumUsed || app.power >= 38) return false;
      app.gumUsed = true;
      audio.playGumPop();
      renderCat('player', 'chew', 700);
      showCallout('player', '嚼嚼嚼🫧', 700);
      vibrate([20, 25, 20]);
      el.gumBtn.classList.add('hidden');
      app.lastOptimisticMove = { move, at: now };
      return true;
    }

    if (now < (app.cooldownUntil[move] || 0)) return false;

    const pCat = getCat(app.playerCatId);
    const localCd = move === 'ha' ? CD_HA_BASE : (move === 'laowu' ? CD_LAOWU : CD_NEIGE);
    startButtonCooldown(move, localCd);

    if (move === 'laowu') {
      audio.playLaoWu(pCat.pitch, false, false);
      audio.playImpact('heavy');
      renderCat('player', 'shout', 340);
      showCallout('player', '老吴!!', 500);
      triggerKnockbackVisual('player', 'heavy');
      shakeCard('micro');
      vibrate(16);
    } else if (move === 'neige') {
      audio.playNeige(pCat.pitch, false);
      audio.playImpact('fast');
      renderCat('player', 'shout', 300);
      showCallout('player', '内个内个!', 460);
      triggerKnockbackVisual('player', 'fast');
      vibrate(10);
    } else if (move === 'ha') {
      audio.playHiss(pCat.pitch, false);
      renderCat('player', 'hiss', 440);
      playMotion('player', 'anim-hiss');
      showCallout('player', '哈——！', 540);
      vibrate(22);
    }

    app.lastOptimisticMove = { move, at: now };
    return true;
  }

  function handleServerMessage(msg) {
    if (typeof msg.online === 'number') {
      app.onlineCount = msg.online;
      updateConnBadge();
    }

    if (msg.type === 'pong') {
      if (typeof msg.t === 'number') {
        app.rttMs = Math.max(1, Math.min(999, Date.now() - msg.t));
        updatePingUI();
        updateConnBadge();
      }
      return;
    }

    if (msg.type === 'hello') {
      updateConnBadge();
      return;
    }

    if (msg.type === 'error') {
      showToast(msg.message || '操作失败');
      return;
    }

    if (msg.type === 'queue_waiting') {
      app.pvpState = 'queueing';
      app.roomCode = '';
      app.pvpOpponent = null;
      resetArenaVisualsForIdle();
      el.pvpModal.classList.add('hidden');
      el.resultOverlay.classList.add('hidden');
      el.pvpStatusText.textContent = '随机匹配中...';
      el.copyInviteBtn.style.display = 'none';
      showWaitOverlay('🔍', '匹配对手中...', '正在寻找另一只爱吵架的哈基米（或开房邀朋友更快）', true);
      el.waitCopyBtn.style.display = 'none';
      el.waitLeaveBtn.textContent = '取消匹配';
      updateHeaderNames();
      return;
    }

    if (msg.type === 'queue_cancelled' || msg.type === 'left_room') {
      app.pvpState = 'lobby';
      app.roomCode = '';
      app.pvpOpponent = null;
      resetArenaVisualsForIdle();
      el.pvpWaitOverlay.classList.add('hidden');
      el.resultOverlay.classList.add('hidden');
      el.pvpStatusText.textContent = '未加入房间';
      updateHeaderNames();
      if (app.mode === 'pvp') el.pvpModal.classList.remove('hidden');
      return;
    }

    if (msg.type === 'room_update') {
      app.roomCode = msg.roomCode || '';
      app.pvpOpponent = msg.opponent || null;
      app.pvpSelfRematch = Boolean(msg.self && msg.self.rematchReady);
      el.pvpModal.classList.add('hidden');
      el.copyInviteBtn.style.display = '';
      updateHeaderNames();
      renderCat('player', 'idle');
      renderCat('enemy', 'idle');

      if (msg.state === 'waiting') {
        app.pvpState = 'waiting';
        resetArenaVisualsForIdle();
        el.resultOverlay.classList.add('hidden');
        el.pvpStatusText.textContent = `房间 ${app.roomCode}`;
        el.waitCopyBtn.style.display = '';
        el.waitLeaveBtn.textContent = '退出房间';
        showWaitOverlay(app.roomCode, '房间已建好！等对手进来', '把房号或邀请链接发给好友，手机点开秒进房间', true);
      } else if (msg.state === 'ended' && app.pvpOpponent) {
        if (app.pvpSelfRematch) {
          el.replayBtn.textContent = '已准备，等对面...';
          el.replayBtn.disabled = true;
        } else if (app.pvpOpponent.rematchReady) {
          el.replayBtn.textContent = '对面要再吵！点此应战';
          el.replayBtn.disabled = false;
        }
      }
      return;
    }

    if (msg.type === 'opponent_left') {
      app.pvpOpponent = null;
      app.pvpState = 'waiting';
      resetArenaVisualsForIdle();
      el.resultOverlay.classList.add('hidden');
      showToast(msg.wasPlaying ? '对手溜了！不战而胜' : '对手离开了房间');
      updateHeaderNames();
      return;
    }

    if (msg.type === 'countdown') {
      app.pvpState = 'countdown';
      app.pvpOpponent = msg.opponent;
      resetArenaVisualsForIdle();
      el.resultOverlay.classList.add('hidden');
      el.pvpStatusText.textContent = `房间 ${app.roomCode} · VS ${msg.opponent ? msg.opponent.nickname : '对手'}`;
      updateHeaderNames();
      renderCat('player', 'idle');
      renderCat('enemy', 'idle');
      showWaitOverlay(String(msg.seconds), `对手 ${msg.opponent.nickname} 已就位！`, '换着喊击退叠破防，抓准时机「哈——！」打断返还冷却', false);
      audio.playInterrupt();
      return;
    }

    if (msg.type === 'match_start') {
      app.pvpState = 'playing';
      app.pvpOpponent = msg.opponent;
      resetArenaVisualsForIdle();
      app.power = msg.power;
      app.timeLeft = msg.timeLeft;
      el.pvpWaitOverlay.classList.add('hidden');
      el.resultOverlay.classList.add('hidden');
      updateHeaderNames();
      updateMomentumUI();
      updateTimerUI();
      setHeadline('开吵！谁也不服谁');
      setHint('换着喊击退对手，对面开口按「哈——！」打断！');
      renderCat('player', 'shout', 380);
      renderCat('enemy', 'hiss', 380);
      showClash(450);
      return;
    }

    if (msg.type === 'tick') {
      if (app.pvpState !== 'playing') return;
      app.timeLeft = msg.timeLeft;
      app.power = msg.power;
      app.pofangSelf = Boolean(msg.selfPofang);
      app.pofangEnemy = Boolean(msg.oppPofang);
      if (typeof msg.selfStress === 'number') app.selfStress = msg.selfStress;
      if (typeof msg.oppStress === 'number') app.enemyStress = msg.oppStress;
      updateTimerUI();
      updateMomentumUI();
      updateStressUI();
      updatePofangUI();
      return;
    }

    if (msg.type === 'action') {
      if (app.pvpState !== 'playing') return;
      app.power = msg.power;
      app.pofangSelf = Boolean(msg.selfPofang);
      app.pofangEnemy = Boolean(msg.oppPofang);
      if (typeof msg.selfStress === 'number') app.selfStress = msg.selfStress;
      if (typeof msg.oppStress === 'number') app.enemyStress = msg.oppStress;
      if (msg.side === 'self' && msg.move === 'gum') app.gumUsed = true;

      const isSelf = msg.side === 'self';
      const isEnemy = !isSelf;
      const alreadyPredicted = isSelf &&
        app.lastOptimisticMove &&
        app.lastOptimisticMove.move === msg.move &&
        (Date.now() - app.lastOptimisticMove.at < 900);

      if (alreadyPredicted) {
        app.lastOptimisticMove = null;
      }

      // If server awarded a CD refund on 哈——！ (1.3s instead of 2.2s), shorten local CD smoothly!
      if (isSelf && msg.move === 'ha' && msg.cdMs && msg.cdMs < CD_HA_BASE) {
        adjustHaCooldown(msg.cdMs);
      } else if (isSelf && !alreadyPredicted && msg.cdMs) {
        startButtonCooldown(msg.move, msg.cdMs);
      }

      const actorCat = getCat(isSelf
        ? app.playerCatId
        : (app.pvpOpponent ? app.pvpOpponent.catId : 'tabby'));

      // Play voice only if enemy OR not already predicted locally!
      if (!alreadyPredicted) {
        if (msg.move === 'laowu') audio.playLaoWu(actorCat.pitch, isEnemy, msg.callout === '我来同你吴!');
        else if (msg.move === 'neige') audio.playNeige(actorCat.pitch, isEnemy);
        else if (msg.move === 'ha') audio.playHiss(actorCat.pitch, isEnemy);
        else if (msg.move === 'gum') audio.playGumPop();
      }

      // Authoritative outcome stingers (always play!)
      if (msg.outcome === 'mutual_startle') audio.playStartle();
      else if (msg.outcome === 'interrupt' || msg.outcome === 'pofang_crit') {
        audio.playInterrupt();
        audio.playImpact('heavy');
      } else if (msg.outcome === 'whiff' && isSelf) {
        audio.playImpact('whiff');
      } else if (isEnemy && (msg.knockback === 'heavy' || msg.knockback === 'fast')) {
        audio.playImpact(msg.knockback);
      }
      if (msg.pofangTriggered) audio.playPofang();

      // Callout bubble
      if (msg.callout && !alreadyPredicted) {
        showCallout(isEnemy ? 'enemy' : 'player', msg.callout, 560);
      }

      // Enemy vocal telegraph cue for PvP reaction parrying!
      if (isEnemy && (msg.move === 'laowu' || msg.move === 'neige')) {
        setEnemyTelegraph(true);
        setTimeout(() => setEnemyTelegraph(false), 460);
      } else if (msg.outcome === 'interrupt' || msg.outcome === 'pofang_crit') {
        setEnemyTelegraph(false);
      }

      // Cat moods & knockback physics
      if (msg.selfMood) {
        renderCat('player', msg.selfMood, msg.selfMood === 'pofang' ? 0 : 480);
      }
      if (msg.enemyMood) {
        renderCat('enemy', msg.enemyMood, msg.enemyMood === 'pofang' ? 0 : 480);
      }

      if (msg.outcome === 'mutual_startle') {
        playMotion('player', 'anim-startle');
        playMotion('enemy', 'anim-startle');
        showClash(450);
      } else if (msg.outcome === 'interrupt' || msg.outcome === 'pofang_crit') {
        const defender = isEnemy ? 'player' : 'enemy';
        playMotion(defender, defender === 'enemy' ? 'anim-kb-heavy-right' : 'anim-kb-heavy-left');
        flashHitRig(defender);
        showClash(450);
        if (isSelf) {
          spawnHitPopup('enemy', msg.outcome === 'pofang_crit' ? '破防绝杀! CD缩短' : '打断! CD缩短', 'warn');
        } else {
          spawnHitPopup('player', '被抢话!', 'danger');
        }
      } else if (msg.outcome === 'got_interrupted') {
        const victim = isSelf ? 'player' : 'enemy';
        playMotion(victim, victim === 'player' ? 'anim-kb-heavy-left' : 'anim-kb-heavy-right');
        flashHitRig(victim);
        showClash(450);
        spawnHitPopup(victim, '被抢话!', 'danger');
      } else if (msg.outcome === 'whiff') {
        if (isSelf) spawnHitPopup('player', '哈空了 -1.5', 'danger');
        else spawnHitPopup('enemy', '对面哈空!', 'warn');
      } else if (msg.knockback === 'heavy' || msg.knockback === 'fast') {
        if (!alreadyPredicted) {
          triggerKnockbackVisual(isEnemy ? 'enemy' : 'player', msg.knockback);
        }
        if (isSelf) {
          spawnHitPopup('enemy', msg.combo >= 3 ? `连击 x${msg.combo}!` : (msg.move === 'laowu' ? '击退!' : '破防+'), msg.combo >= 3 ? 'combo' : '');
        } else {
          spawnHitPopup('player', msg.move === 'laowu' ? '被击退!' : '挨骂!', 'danger');
        }
      }

      const warn = msg.outcome === 'pofang_crit' || msg.pofangTriggered || msg.move === 'gum';
      const danger = msg.headline.includes('抢话') || msg.headline.includes('破防了') || msg.headline.includes('哈飞') || msg.headline.includes('寂寞');
      setHeadline(msg.headline, {
        tilt: isSelf ? 'left' : 'right',
        warn,
        danger
      });

      if (app.pofangEnemy) {
        setHint('趁现在，哈它！', true);
      } else if (app.pofangSelf) {
        setHint('你快破防了！小心对面哈你！', true);
      } else if (msg.repeatWarn) {
        setHint('别光复读，换着喊击退更猛！');
      } else {
        setHint('换着喊击退叠破防，对面开口按「哈——！」打断');
      }

      if (!alreadyPredicted || msg.shake === 'heavy' || msg.shake === 'light') {
        shakeCard(msg.shake);
      }
      if (msg.shake === 'heavy') vibrate([35, 25, 50]);
      else if (msg.shake === 'light') vibrate(24);

      updateMomentumUI();
      updateStressUI();
      updatePofangUI();
      return;
    }

    if (msg.type === 'match_end') {
      app.pvpState = 'ended';
      app.power = msg.power;
      app.pofangEnemy = false;
      app.pofangSelf = false;
      app.pvpSelfRematch = false;
      setEnemyTelegraph(false);
      resetAllButtonCooldowns();
      updateMomentumUI();
      updatePofangUI();
      el.gumBtn.classList.add('hidden');

      const oppName = app.pvpOpponent ? app.pvpOpponent.nickname : '对手';
      if (msg.result === 'win') {
        renderCat('player', 'win');
        renderCat('enemy', 'lose');
        audio.playResult(true);
        el.resultEmoji.textContent = '🏆';
        el.resultTitle.textContent = '吵赢真人了！';
        el.resultSub.textContent = msg.reason === 'ko'
          ? `把 ${oppName} 彻底哈到闭麦！`
          : `时间到！气势稳压 ${oppName}`;
      } else if (msg.result === 'lose') {
        renderCat('player', 'lose');
        renderCat('enemy', 'win');
        audio.playResult(false);
        el.resultEmoji.textContent = '😿';
        el.resultTitle.textContent = '被对面哈懵了...';
        el.resultSub.textContent = `${oppName} 嗓门太大，快点再战！`;
      } else {
        renderCat('player', 'idle');
        renderCat('enemy', 'idle');
        audio.playStartle();
        el.resultEmoji.textContent = '😼';
        el.resultTitle.textContent = '平局！谁也不服谁';
        el.resultSub.textContent = `和 ${oppName} 旗鼓相当！`;
      }

      el.statInterrupts.textContent = String(msg.stats.interrupts || 0);
      el.statBreaks.textContent = String(msg.stats.breaks || 0);
      el.statMaxCombo.textContent = String(msg.stats.maxCombo || 0);

      el.nextStageBtn.style.display = '';
      el.nextStageBtn.disabled = false;
      el.nextStageBtn.textContent = '返回大厅';
      el.replayBtn.disabled = false;
      el.replayBtn.textContent = '再吴一把';
      el.resultOverlay.classList.remove('hidden');
    }
  }

  function handleMove(move) {
    audio.unlock();
    if (app.mode === 'solo') {
      handleSoloMove(move);
    } else {
      if (app.pvpState !== 'playing') return;
      // 0ms optimistic local feedback + send to authoritative server
      if (!optimisticPvpMove(move)) return;
      wsSend({ type: 'move', move });
    }
  }

  // ---------------- Mode Switching ----------------
  function switchMode(newMode, openLobbyIfPvp = true) {
    if (app.mode === newMode) {
      if (newMode === 'pvp' && openLobbyIfPvp && app.pvpState === 'lobby') {
        el.pvpModal.classList.remove('hidden');
      }
      return;
    }
    clearSoloTimers();
    app.mode = newMode;
    el.modeSoloBtn.classList.toggle('active', newMode === 'solo');
    el.modePvpBtn.classList.toggle('active', newMode === 'pvp');

    if (newMode === 'solo') {
      if (app.roomCode || app.pvpState === 'queueing') {
        wsSend({ type: 'leave_room' });
      }
      app.pvpState = 'lobby';
      app.roomCode = '';
      app.pvpOpponent = null;
      el.pvpModal.classList.add('hidden');
      el.pvpWaitOverlay.classList.add('hidden');
      resetSoloRound();
    } else {
      resetArenaVisualsForIdle();
      el.resultOverlay.classList.add('hidden');
      el.pvpStatusText.textContent = '联机大厅';
      el.copyInviteBtn.style.display = 'none';
      setHeadline('联机吵架准备中');
      setHint('开房或随机匹配，零延迟激情互哈');
      updateHeaderNames();
      connectWebSocket();
      sendPingNow();
      if (openLobbyIfPvp) {
        el.nicknameInput.value = app.nickname;
        el.pvpModal.classList.remove('hidden');
      }
    }
  }

  // ---------------- Cat Selector Modal ----------------
  function renderCatModalGrid() {
    const isEnemyTab = app.modalTab === 'enemy';
    const selectedId = isEnemyTab ? app.tempEnemyCatId : app.tempPlayerCatId;

    el.catGrid.innerHTML = CATS.map(cat => {
      const selected = cat.id === selectedId ? 'selected' : '';
      const boss = cat.isBoss ? 'boss' : '';
      const done = isEnemyTab && save.defeated.includes(cat.id) ? '<span class="cat-card-done">✅</span>' : '';
      const badge = isEnemyTab ? `第${cat.stage}只` : cat.tag;
      return `
        <button class="cat-card ${selected} ${boss}" data-cat-id="${cat.id}" type="button">
          <span class="cat-card-badge">${badge}</span>
          ${done}
          <div class="cat-card-thumb">${window.renderCatSVG(cat.breed, cat.isBoss ? 'hiss' : 'shout', isEnemyTab ? 'right' : 'left')}</div>
          <div class="cat-card-name">${cat.name}</div>
          <div class="cat-card-meta">${cat.desc}</div>
        </button>
      `;
    }).join('');
  }

  function openCatModal() {
    app.tempPlayerCatId = app.playerCatId;
    app.tempEnemyCatId = app.enemyCatId;
    if (app.mode === 'pvp') {
      app.modalTab = 'player';
      el.catModalTabs.style.display = 'none';
    } else {
      el.catModalTabs.style.display = 'grid';
      app.modalTab = 'enemy';
      el.catModalTabs.querySelectorAll('.modal-tab').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === app.modalTab);
      });
    }
    renderCatModalGrid();
    el.catModal.classList.remove('hidden');
  }

  // ---------------- Event Bindings ----------------
  el.modeSoloBtn.addEventListener('click', () => switchMode('solo'));
  el.modePvpBtn.addEventListener('click', () => switchMode('pvp', true));

  [el.btnLaowu, el.btnNeige, el.btnHa].forEach(btn => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      handleMove(btn.dataset.move);
    });
  });

  el.gumBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    handleMove('gum');
  });

  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === '1' || k === 'a' || k === 'j') handleMove('laowu');
    else if (k === '2' || k === 's' || k === 'k') handleMove('neige');
    else if (k === '3' || k === 'd' || k === 'l' || k === ' ') handleMove('ha');
    else if (k === 'g') handleMove('gum');
  });

  el.soundToggleBtn.addEventListener('click', () => {
    audio.unlock();
    const on = audio.toggleEnabled();
    el.soundToggleBtn.textContent = on ? '音效已开' : '音效已关';
    el.soundToggleBtn.classList.toggle('muted', !on);
  });

  el.voiceModeBtn.addEventListener('click', () => {
    audio.unlock();
    const m = audio.toggleVoiceMode();
    el.voiceModeBtn.textContent = m === 'pack' ? '原版语音包' : '魔性合成音';
    showToast(m === 'pack' ? '已切回视频同款语音包' : '已切换为魔性猫叫合成音');
  });

  el.restartBtn.addEventListener('click', () => {
    if (app.mode === 'solo') resetSoloRound();
    else wsSend({ type: 'leave_room' });
  });

  el.pickCatBtn.addEventListener('click', openCatModal);

  el.replayBtn.addEventListener('click', () => {
    if (app.mode === 'solo') {
      resetSoloRound();
    } else {
      app.pvpSelfRematch = true;
      el.replayBtn.textContent = '已准备，等对面...';
      el.replayBtn.disabled = true;
      wsSend({ type: 'rematch' });
    }
  });

  el.nextStageBtn.addEventListener('click', () => {
    if (app.mode === 'solo') {
      const nextIdx = CATS.findIndex(c => c.id === app.enemyCatId) + 1;
      if (nextIdx < CATS.length) {
        app.enemyCatId = CATS[nextIdx].id;
        save.enemyCatId = app.enemyCatId;
        persistSave();
        resetSoloRound();
      }
    } else {
      wsSend({ type: 'leave_room' });
    }
  });

  function syncNicknameFromInput() {
    const val = el.nicknameInput.value.trim().slice(0, 12);
    if (val) {
      app.nickname = val;
      save.nickname = val;
      persistSave();
    }
  }

  el.quickMatchBtn.addEventListener('click', () => {
    audio.unlock();
    syncNicknameFromInput();
    wsSend({ type: 'quick_match', catId: app.playerCatId, nickname: app.nickname });
  });

  el.createRoomBtn.addEventListener('click', () => {
    audio.unlock();
    syncNicknameFromInput();
    wsSend({ type: 'create_room', catId: app.playerCatId, nickname: app.nickname });
  });

  el.joinRoomBtn.addEventListener('click', () => {
    audio.unlock();
    syncNicknameFromInput();
    const code = el.roomCodeInput.value.trim();
    if (!code) {
      showToast('请先输入4位房间号');
      return;
    }
    wsSend({ type: 'join_room', roomCode: code, catId: app.playerCatId, nickname: app.nickname });
  });

  el.copyInviteBtn.addEventListener('click', copyInviteLink);
  el.waitCopyBtn.addEventListener('click', copyInviteLink);
  el.pvpLobbyBtn.addEventListener('click', () => {
    el.nicknameInput.value = app.nickname;
    el.pvpModal.classList.remove('hidden');
  });

  el.waitLeaveBtn.addEventListener('click', () => {
    if (app.pvpState === 'queueing') wsSend({ type: 'cancel_queue' });
    else wsSend({ type: 'leave_room' });
  });

  el.closePvpModal.addEventListener('click', () => {
    el.pvpModal.classList.add('hidden');
    if (app.mode === 'pvp' && app.pvpState === 'lobby') {
      switchMode('solo');
    }
  });

  el.catModalTabs.addEventListener('click', (e) => {
    const tab = e.target.closest('.modal-tab');
    if (!tab) return;
    app.modalTab = tab.dataset.tab;
    el.catModalTabs.querySelectorAll('.modal-tab').forEach(b => b.classList.toggle('active', b === tab));
    renderCatModalGrid();
  });

  el.catGrid.addEventListener('click', (e) => {
    const card = e.target.closest('.cat-card');
    if (!card) return;
    const id = card.dataset.catId;
    if (app.modalTab === 'enemy') app.tempEnemyCatId = id;
    else app.tempPlayerCatId = id;
    renderCatModalGrid();
  });

  el.confirmCatBtn.addEventListener('click', () => {
    app.playerCatId = app.tempPlayerCatId;
    app.enemyCatId = app.tempEnemyCatId;
    save.playerCatId = app.playerCatId;
    save.enemyCatId = app.enemyCatId;
    persistSave();
    el.catModal.classList.add('hidden');

    if (app.mode === 'solo') {
      resetSoloRound();
    } else {
      updateHeaderNames();
      renderCat('player', 'idle');
      wsSend({ type: 'profile', catId: app.playerCatId, nickname: app.nickname });
      showToast(`已换上 ${getCat(app.playerCatId).name} 出战！`);
    }
  });

  el.closeCatModal.addEventListener('click', () => el.catModal.classList.add('hidden'));
  el.helpBtn.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.closeHelpModal.addEventListener('click', () => el.helpModal.classList.add('hidden'));
  el.closeHelpConfirm.addEventListener('click', () => el.helpModal.classList.add('hidden'));

  function closePatchNotice() {
    el.patchModal.classList.add('hidden');
    try { localStorage.setItem(PATCH_SEEN_KEY, PATCH_VERSION); } catch (_) {}
  }

  el.openPatchBtn.addEventListener('click', () => el.patchModal.classList.remove('hidden'));
  el.closePatchModal.addEventListener('click', closePatchNotice);
  el.confirmPatchBtn.addEventListener('click', closePatchNotice);

  [el.catModal, el.helpModal, el.pvpModal, el.patchModal].forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        if (modal === el.patchModal) {
          closePatchNotice();
          return;
        }
        modal.classList.add('hidden');
        if (modal === el.pvpModal && app.mode === 'pvp' && app.pvpState === 'lobby') {
          switchMode('solo');
        }
      }
    });
  });

  // ---------------- Boot ----------------
  el.nicknameInput.value = app.nickname;
  resetSoloRound();

  const urlParams = new URLSearchParams(location.search);
  const inviteRoom = urlParams.get('room');
  if (inviteRoom && /^\d{4,5}$/.test(inviteRoom.trim())) {
    app.pendingRoomJoin = inviteRoom.trim();
  } else {
    // Auto-popup update announcement once per version for returning & new players
    let seenVer = '';
    try { seenVer = localStorage.getItem(PATCH_SEEN_KEY) || ''; } catch (_) {}
    if (seenVer !== PATCH_VERSION) {
      el.patchModal.classList.remove('hidden');
    }
  }

  connectWebSocket();
})();
