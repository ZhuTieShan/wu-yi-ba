(() => {
  const CATS = window.WU_CATS || [];
  const audio = window.wuAudio;
  const STORAGE_KEY = 'wu_yi_ba_save_v2';

  // ---------------- DOM Elements ----------------
  const el = {
    modeSoloBtn: document.getElementById('modeSoloBtn'),
    modePvpBtn: document.getElementById('modePvpBtn'),
    onlineDot: document.getElementById('onlineDot'),
    stageBadge: document.getElementById('stageBadge'),
    pvpBanner: document.getElementById('pvpBanner'),
    pvpStatusText: document.getElementById('pvpStatusText'),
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
    clashFx: document.getElementById('clashFx'),
    pofangTag: document.getElementById('pofangTag'),
    selfPofangTag: document.getElementById('selfPofangTag'),

    playerRig: document.getElementById('playerRig'),
    enemyRig: document.getElementById('enemyRig'),
    playerCatHost: document.getElementById('playerCatHost'),
    enemyCatHost: document.getElementById('enemyCatHost'),
    playerCatName: document.getElementById('playerCatName'),
    enemyCatName: document.getElementById('enemyCatName'),

    gumBtn: document.getElementById('gumBtn'),
    hintLine: document.getElementById('hintLine'),
    btnLaowu: document.getElementById('btnLaowu'),
    btnNeige: document.getElementById('btnNeige'),
    btnHa: document.getElementById('btnHa'),
    soundToggleBtn: document.getElementById('soundToggleBtn'),
    voiceModeBtn: document.getElementById('voiceModeBtn'),
    restartBtn: document.getElementById('restartBtn'),
    pickCatBtn: document.getElementById('pickCatBtn'),
    defeatedCount: document.getElementById('defeatedCount'),
    creditLine: document.getElementById('creditLine'),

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
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch (_) {}
  }

  const save = loadSave();

  function getCat(id) {
    return CATS.find(c => c.id === id) || CATS[0];
  }

  // ---------------- App & Battle State ----------------
  const app = {
    mode: 'solo', // 'solo' | 'pvp'
    playerCatId: save.playerCatId || 'black',
    enemyCatId: save.enemyCatId || 'tabby',
    nickname: save.nickname || '哈基米',

    // Shared visual state
    power: 50,
    timeLeft: 30,
    playerMood: 'idle',
    enemyMood: 'idle',
    gumUsed: false,
    pofangEnemy: false,
    pofangSelf: false,

    // Solo round state
    soloState: 'ready', // ready | playing | ended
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

    // PvP state
    ws: null,
    wsConnected: false,
    onlineCount: 0,
    pvpState: 'lobby', // lobby | queueing | waiting | countdown | playing | ended
    roomCode: '',
    pvpOpponent: null, // { catId, nickname, rematchReady }
    pvpSelfRematch: false,
    pendingRoomJoin: null,

    // Modal temp selections
    modalTab: 'enemy',
    tempPlayerCatId: save.playerCatId || 'black',
    tempEnemyCatId: save.enemyCatId || 'tabby'
  };

  let calloutTimers = { player: null, enemy: null, clash: null, moodP: null, moodE: null, toast: null };

  // ---------------- Helpers ----------------
  function vibrate(ms) {
    if (navigator.vibrate) {
      try { navigator.vibrate(ms); } catch (_) {}
    }
  }

  function showToast(text) {
    el.toast.textContent = text;
    el.toast.classList.remove('hidden');
    clearTimeout(calloutTimers.toast);
    calloutTimers.toast = setTimeout(() => {
      el.toast.classList.add('hidden');
    }, 1800);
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
    const cls = level === 'heavy' ? 'shake-heavy' : 'shake-light';
    el.gameCard.classList.remove('shake-light', 'shake-heavy');
    void el.gameCard.offsetWidth;
    el.gameCard.classList.add(cls);
  }

  function showCallout(side, text, duration = 720) {
    const node = side === 'player' ? el.playerCallout : el.enemyCallout;
    const textNode = side === 'player' ? el.playerCalloutText : el.enemyCalloutText;
    textNode.textContent = text;
    node.classList.remove('visible');
    void node.offsetWidth;
    node.classList.add('visible');
    clearTimeout(calloutTimers[side]);
    calloutTimers[side] = setTimeout(() => {
      node.classList.remove('visible');
    }, duration);
  }

  function showClash(duration = 420) {
    el.clashFx.classList.add('visible');
    clearTimeout(calloutTimers.clash);
    calloutTimers.clash = setTimeout(() => {
      el.clashFx.classList.remove('visible');
    }, duration);
  }

  function animateRig(side, animClass) {
    const rig = side === 'player' ? el.playerRig : el.enemyRig;
    rig.classList.remove('anim-shout', 'anim-hiss', 'anim-hit', 'anim-startle');
    if (!animClass) return;
    void rig.offsetWidth;
    rig.classList.add(animClass);
  }

  function renderCat(side, mood, autoResetMs = 0) {
    const catId = side === 'player'
      ? app.playerCatId
      : (app.mode === 'pvp' && app.pvpOpponent ? app.pvpOpponent.catId : app.enemyCatId);
    const cat = getCat(catId);
    if (side === 'player') {
      app.playerMood = mood;
      el.playerCatHost.innerHTML = window.renderCatSVG(cat.breed, mood, 'left');
      clearTimeout(calloutTimers.moodP);
      if (autoResetMs > 0) {
        calloutTimers.moodP = setTimeout(() => {
          if (isPlaying()) renderCat('player', app.pofangSelf ? 'pofang' : 'idle');
        }, autoResetMs);
      }
    } else {
      app.enemyMood = mood;
      el.enemyCatHost.innerHTML = window.renderCatSVG(cat.breed, mood, 'right');
      clearTimeout(calloutTimers.moodE);
      if (autoResetMs > 0) {
        calloutTimers.moodE = setTimeout(() => {
          if (isPlaying()) renderCat('enemy', app.pofangEnemy ? 'pofang' : 'idle');
        }, autoResetMs);
      }
    }
  }

  function updateMomentumUI() {
    const p = Math.max(0, Math.min(100, app.power));
    el.tugBarFill.style.width = `${p}%`;
    el.tugBarDivider.style.left = `${p}%`;

    // Comedic scaling: winning cat grows giant, losing cat shrinks tiny!
    const playerScale = 0.56 + (p / 100) * 0.88;
    const enemyScale = 0.56 + ((100 - p) / 100) * 0.88;
    el.playerRig.style.transform = `scale(${playerScale.toFixed(3)})`;
    el.enemyRig.style.transform = `scale(${enemyScale.toFixed(3)})`;

    // Show Chewing Gum Easter Egg once per round when player is losing (< 36%)
    const canGum = isPlaying() && !app.gumUsed && p < 36;
    el.gumBtn.classList.toggle('hidden', !canGum);
  }

  function updatePofangUI() {
    el.pofangTag.classList.toggle('visible', app.pofangEnemy);
    el.selfPofangTag.classList.toggle('visible', app.pofangSelf);
    el.enemyRig.classList.toggle('anim-tremble', app.pofangEnemy);
    el.playerRig.classList.toggle('anim-tremble', app.pofangSelf);
    el.btnHa.classList.toggle('recommended', app.pofangEnemy && isPlaying());
  }

  function updateTimerUI() {
    el.timerDisplay.textContent = `${Math.max(0, app.timeLeft)}s`;
    el.timerDisplay.classList.toggle('urgent', app.timeLeft <= 5 && isPlaying());
  }

  function flashButton(move, cdMs = 0) {
    const btnMap = { laowu: el.btnLaowu, neige: el.btnNeige, ha: el.btnHa };
    const btn = btnMap[move];
    if (!btn) return;
    btn.classList.add('active');
    setTimeout(() => btn.classList.remove('active'), 130);

    if (cdMs > 0) {
      const cdEl = btn.querySelector('.btn-cd');
      btn.classList.add('cooling');
      cdEl.style.transition = 'none';
      cdEl.style.height = '100%';
      void cdEl.offsetWidth;
      cdEl.style.transition = `height ${cdMs}ms linear`;
      cdEl.style.height = '0%';
      setTimeout(() => btn.classList.remove('cooling'), cdMs);
    }
  }

  function isPlaying() {
    return app.mode === 'solo' ? app.soloState === 'playing' : app.pvpState === 'playing';
  }

  function updateHeaderNames() {
    const pCat = getCat(app.playerCatId);
    el.playerCatName.textContent = pCat.name;

    if (app.mode === 'solo') {
      const eCat = getCat(app.enemyCatId);
      el.modeMicroBadge.textContent = 'AI同款';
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
      el.modeMicroBadge.textContent = '实时PvP';
      el.playerSideLabel.textContent = app.nickname || '我方';
      el.enemySideLabel.textContent = app.pvpOpponent ? app.pvpOpponent.nickname : '等待对手';
      el.enemyCatName.textContent = app.pvpOpponent ? oppCat.name : '虚位以待';
      el.stageBadge.textContent = app.roomCode ? `房号 ${app.roomCode}` : `在线 ${app.onlineCount || 1} 人`;
      el.pvpBanner.classList.remove('hidden');
      el.restartBtn.textContent = '退出房间';
      el.pickCatBtn.textContent = '换只猫继续吴';
    }
  }

  // ---------------- Solo Mode (12-Stage AI) ----------------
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
    app.power = 50;
    app.timeLeft = 30;
    app.lastMove = null;
    app.repeatCount = 0;
    app.combo = 0;
    app.maxCombo = 0;
    app.interrupts = 0;
    app.breaks = 0;
    app.gumUsed = false;
    app.pofangEnemy = false;
    app.pofangSelf = false;
    app.enemyMaxComposure = enemy.ai.maxComposure;
    app.enemyComposure = enemy.ai.maxComposure;
    app.enemyWindupMove = null;
    app.enemyActiveHissUntil = 0;
    app.playerActiveVocalUntil = 0;
    app.cooldownUntil = { laowu: 0, neige: 0, ha: 0 };

    el.resultOverlay.classList.add('hidden');
    el.pvpWaitOverlay.classList.add('hidden');
    updateHeaderNames();
    updateMomentumUI();
    updatePofangUI();
    updateTimerUI();
    setHeadline('谁也不服谁');
    setHint('点任意一句，开始吵架');
    renderCat('player', 'shout');
    renderCat('enemy', 'hiss');
    showCallout('player', '老吴!!', 1800);
    showCallout('enemy', '哈——！', 1800);
    showClash(1200);
  }

  function startSoloMatch() {
    app.soloState = 'playing';
    setHint('换着喊，比一直复读管用');
    app.tickTimer = setInterval(() => {
      if (app.soloState !== 'playing') return;
      app.timeLeft -= 1;
      updateTimerUI();
      if (app.timeLeft <= 0) {
        endSoloMatch('timeout');
      }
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
      // Enemy hisses quickly
      const now = Date.now();
      app.enemyActiveHissUntil = now + 440;
      renderCat('enemy', 'hiss', 520);
      animateRig('enemy', 'anim-hiss');
      showCallout('enemy', '哈——！', 680);
      audio.playHiss(enemy.pitch, true);

      if (app.playerActiveVocalUntil > now) {
        // Enemy cut off player!
        app.playerActiveVocalUntil = 0;
        app.combo = 0;
        app.power = Math.max(0, app.power - 7.5 * ai.power);
        renderCat('player', 'interrupted', 520);
        animateRig('player', 'anim-hit');
        setHeadline('被它抢话了！', { tilt: 'right', danger: true });
        setHint('快用「哈——！」反击或者换词喊！');
        shakeCard('light');
        vibrate(40);
        updateMomentumUI();
        if (app.power <= 0) return endSoloMatch('ko');
      }
      app.enemyWindupMove = null;
      scheduleNextEnemyAction();
      return;
    }

    // Vocal shout windup (player can interrupt with 哈——！)
    const shoutText = move === 'laowu'
      ? (Math.random() < 0.35 ? ai.favorite : '老吴!!')
      : '内个内个!';

    renderCat('enemy', 'shout');
    animateRig('enemy', 'anim-shout');
    showCallout('enemy', shoutText, ai.windupMs + 220);
    if (move === 'laowu') audio.playLaoWu(enemy.pitch, true);
    else audio.playNeige(enemy.pitch, true);

    if (!app.pofangEnemy) {
      setHint('它开口了！点「哈——！」打断它！', true);
    }

    clearTimeout(app.enemyWindupTimer);
    app.enemyWindupTimer = setTimeout(() => {
      if (app.soloState !== 'playing' || !app.enemyWindupMove) return;
      // Enemy finished shout un-interrupted -> pushes player back!
      const push = (move === 'laowu' ? 5.2 : 4.6) * ai.power;
      app.power = Math.max(0, app.power - push);
      app.enemyWindupMove = null;
      renderCat('enemy', 'idle');
      setHint('换着喊，比一直复读管用');
      updateMomentumUI();
      if (app.power <= 0) return endSoloMatch('ko');
      scheduleNextEnemyAction();
    }, ai.windupMs);
  }

  function triggerSoloEnemyPofang() {
    clearTimeout(app.enemyWindupTimer);
    app.enemyWindupMove = null;
    app.pofangEnemy = true;
    app.enemyComposure = 0;
    audio.playPofang();
    renderCat('enemy', 'pofang');
    setHeadline('对方开始破防', { warn: true });
    setHint('趁现在，哈它！', true);
    updatePofangUI();

    clearTimeout(app.pofangTimer);
    app.pofangTimer = setTimeout(() => {
      if (!app.pofangEnemy) return;
      app.pofangEnemy = false;
      app.enemyComposure = app.enemyMaxComposure;
      renderCat('enemy', 'idle');
      setHint('换着喊，比一直复读管用');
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

    // Gum Easter Egg
    if (move === 'gum') {
      if (app.gumUsed || app.power >= 36) return;
      app.gumUsed = true;
      app.power = Math.min(95, app.power + 13);
      audio.playGumPop();
      renderCat('player', 'chew', 900);
      showCallout('player', '嚼嚼嚼🫧', 900);
      setHeadline('嚼口香糖回血！', { warn: true });
      setHint('气势回来了！继续压制它！');
      vibrate([25, 30, 25]);
      updateMomentumUI();
      return;
    }

    if (now < (app.cooldownUntil[move] || 0)) return;
    const cdMs = move === 'ha' ? 540 : (move === 'laowu' ? 220 : 200);
    app.cooldownUntil[move] = now + cdMs;
    flashButton(move, cdMs);

    if (move === 'ha') {
      audio.playHiss(pCat.pitch, false);
      showCallout('player', '哈——！', 640);

      // 1. Mutual hiss startle!
      if (app.enemyActiveHissUntil > now) {
        app.enemyActiveHissUntil = 0;
        audio.playStartle();
        renderCat('player', 'shocked', 620);
        renderCat('enemy', 'shocked', 620);
        animateRig('player', 'anim-startle');
        animateRig('enemy', 'anim-startle');
        showClash(480);
        setHeadline('双方都吓了一跳');
        setHint('换着喊，比一直复读管用');
        shakeCard('light');
        vibrate([30, 40, 30]);
        return;
      }

      // 2. Pofang Critical Punish!
      if (app.pofangEnemy) {
        clearTimeout(app.pofangTimer);
        app.pofangEnemy = false;
        app.enemyComposure = app.enemyMaxComposure;
        app.breaks += 1;
        app.power = Math.min(100, app.power + 16.5);
        audio.playInterrupt();
        renderCat('player', 'hiss', 580);
        renderCat('enemy', 'interrupted', 720);
        animateRig('player', 'anim-hiss');
        animateRig('enemy', 'anim-hit');
        showClash(520);
        setHeadline('绝杀哈气！打断成功！', { tilt: 'left', warn: true });
        setHint('对面彻底哑火了，乘胜追击！');
        shakeCard('heavy');
        vibrate([40, 25, 60]);
        updatePofangUI();
        updateMomentumUI();
        if (app.power >= 100) return endSoloMatch('ko');
        scheduleNextEnemyAction(420);
        return;
      }

      // 3. Interrupt Enemy Windup!
      if (app.enemyWindupMove === 'laowu' || app.enemyWindupMove === 'neige') {
        clearTimeout(app.enemyWindupTimer);
        app.enemyWindupMove = null;
        app.interrupts += 1;
        app.power = Math.min(100, app.power + 10.2);
        app.enemyComposure -= 15;
        audio.playInterrupt();
        renderCat('player', 'hiss', 520);
        renderCat('enemy', 'interrupted', 620);
        animateRig('player', 'anim-hiss');
        animateRig('enemy', 'anim-hit');
        showClash(420);
        setHeadline('打断成功！', { tilt: 'left' });
        setHint('换着喊，比一直复读管用');
        shakeCard('light');
        vibrate(35);
        updateMomentumUI();
        if (app.power >= 100) return endSoloMatch('ko');
        if (app.enemyComposure <= 0) {
          triggerSoloEnemyPofang();
        } else {
          scheduleNextEnemyAction(260);
        }
        return;
      }

      // 4. Raw hiss when opponent is quiet
      app.power = Math.min(100, app.power + 1.8);
      renderCat('player', 'hiss', 440);
      animateRig('player', 'anim-hiss');
      setHeadline('虚空哈气');
      setHint('等它喊的时候再「哈——！」能直接打断');
      updateMomentumUI();
      if (app.power >= 100) return endSoloMatch('ko');
      return;
    }

    // Vocal shouts: laowu | neige
    app.playerActiveVocalUntil = now + 420;
    const shoutText = move === 'laowu'
      ? (Math.random() < 0.2 ? '我来同你吴!' : '老吴!!')
      : '内个内个!';

    if (move === 'laowu') audio.playLaoWu(pCat.pitch, false, shoutText === '我来同你吴!');
    else audio.playNeige(pCat.pitch, false);

    renderCat('player', 'shout', 420);
    animateRig('player', 'anim-shout');
    showCallout('player', shoutText, 560);

    // Check if high-tier AI counter-hisses player's shout!
    const counterChance = eCat.ai.reactHissChance * (app.repeatCount >= 1 ? 1.55 : 0.72);
    if (!app.pofangEnemy && !app.enemyWindupMove && Math.random() < counterChance * 0.42) {
      app.playerActiveVocalUntil = 0;
      app.combo = 0;
      app.power = Math.max(0, app.power - 7.5 * eCat.ai.power);
      audio.playHiss(eCat.pitch, true);
      renderCat('enemy', 'hiss', 520);
      renderCat('player', 'interrupted', 520);
      animateRig('enemy', 'anim-hiss');
      animateRig('player', 'anim-hit');
      showCallout('enemy', '哈——！', 640);
      showClash(400);
      setHeadline('被它抢话了！', { tilt: 'right', danger: true });
      setHint('别一直复读，换着喊更稳！');
      shakeCard('light');
      vibrate(35);
      updateMomentumUI();
      if (app.power <= 0) return endSoloMatch('ko');
      return;
    }

    // Variety combo calculation
    if (app.lastMove === move) {
      app.repeatCount += 1;
      app.combo = 1;
    } else {
      app.repeatCount = 0;
      app.combo += 1;
      if (app.combo > app.maxCombo) app.maxCombo = app.combo;
    }
    app.lastMove = move;

    const base = move === 'laowu' ? 4.4 : 3.9;
    const mult = app.repeatCount === 0
      ? (app.combo >= 3 ? 1.38 : 1.15)
      : app.repeatCount === 1 ? 0.68 : 0.3;

    const gain = base * mult;
    app.power = Math.min(100, app.power + gain);
    app.enemyComposure -= (move === 'neige' ? 9.5 : 7.5) * mult;

    if (app.repeatCount >= 2) {
      setHeadline('复读没气势了');
      setHint('换着喊，比一直复读管用');
    } else if (app.combo >= 4) {
      setHeadline('气势压制！', { tilt: 'left' });
      setHint('节奏太棒了，马上把它吵破防！');
    } else if (!app.pofangEnemy) {
      setHeadline('谁也不服谁');
      setHint('换着喊，比一直复读管用');
    }

    updateMomentumUI();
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

  // ---------------- Real-Time WebSocket PvP Mode ----------------
  const DEFAULT_CLOUD_WS_URL = 'wss://wu-yi-ba.2153878068.workers.dev/ws';
  const CUSTOM_WS_URL = new URLSearchParams(location.search).get('ws') || '';

  function getWsUrl() {
    if (CUSTOM_WS_URL) return CUSTOM_WS_URL;
    if (location.hostname.endsWith('.github.io')) return DEFAULT_CLOUD_WS_URL;
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${location.host}/ws`;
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

        // App-level heartbeat every 20s so cloud proxies (Sealos/ClawCloud/Render) never drop idle WS
        clearInterval(app.wsHeartbeat);
        app.wsHeartbeat = setInterval(() => {
          if (ws.readyState === 1) {
            ws.send(JSON.stringify({ type: 'ping', t: Date.now() }));
          }
        }, 20000);

        // Auto-join invite link room (?room=XXXX)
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
        el.onlineDot.classList.remove('connected');
        updateConnBadge();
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
      el.pvpConnBadge.textContent = `● 已连接对战服务器 · 当前在线 ${Math.max(1, app.onlineCount)} 人`;
      el.pvpConnBadge.className = 'pvp-server-pill ok';
    } else if (!getWsUrl()) {
      el.pvpConnBadge.textContent = '○ 当前为 GitHub 静态版（单人12关畅玩；联机需部署 Node 服务端）';
      el.pvpConnBadge.className = 'pvp-server-pill err';
    } else {
      el.pvpConnBadge.textContent = '○ 正在连接对战服务器（暂未连上时可先玩单人模式）';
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

  function handleServerMessage(msg) {
    if (typeof msg.online === 'number') {
      app.onlineCount = msg.online;
      updateConnBadge();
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
      el.pvpModal.classList.add('hidden');
      el.resultOverlay.classList.add('hidden');
      el.pvpStatusText.textContent = '正在随机匹配在线网友...';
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
        el.resultOverlay.classList.add('hidden');
        el.pvpStatusText.textContent = `房间 ${app.roomCode} · 等待好友加入`;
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
      el.resultOverlay.classList.add('hidden');
      showToast(msg.wasPlaying ? '对手溜了！不战而胜' : '对手离开了房间');
      updateHeaderNames();
      return;
    }

    if (msg.type === 'countdown') {
      app.pvpState = 'countdown';
      app.pvpOpponent = msg.opponent;
      app.power = 50;
      app.timeLeft = 30;
      app.gumUsed = false;
      app.pofangEnemy = false;
      app.pofangSelf = false;
      el.resultOverlay.classList.add('hidden');
      el.pvpStatusText.textContent = `房间 ${app.roomCode} · VS ${msg.opponent ? msg.opponent.nickname : '对手'}`;
      updateHeaderNames();
      updateMomentumUI();
      updatePofangUI();
      updateTimerUI();
      renderCat('player', 'idle');
      renderCat('enemy', 'idle');
      showWaitOverlay(String(msg.seconds), `对手 ${msg.opponent.nickname} 已就位！`, '准备开吵：换着喊老吴/内个内个，抓准时机哈它！', false);
      audio.playInterrupt();
      return;
    }

    if (msg.type === 'match_start') {
      app.pvpState = 'playing';
      app.power = msg.power;
      app.timeLeft = msg.timeLeft;
      app.pvpOpponent = msg.opponent;
      app.gumUsed = false;
      app.pofangEnemy = false;
      app.pofangSelf = false;
      el.pvpWaitOverlay.classList.add('hidden');
      el.resultOverlay.classList.add('hidden');
      updateHeaderNames();
      updateMomentumUI();
      updatePofangUI();
      updateTimerUI();
      setHeadline('开吵！谁也不服谁');
      setHint('换着喊压制，对面开口就「哈——！」打断它！');
      renderCat('player', 'shout', 400);
      renderCat('enemy', 'hiss', 400);
      showClash(500);
      return;
    }

    if (msg.type === 'tick') {
      if (app.pvpState !== 'playing') return;
      app.timeLeft = msg.timeLeft;
      app.power = msg.power;
      app.pofangSelf = Boolean(msg.selfPofang);
      app.pofangEnemy = Boolean(msg.oppPofang);
      updateTimerUI();
      updateMomentumUI();
      updatePofangUI();
      return;
    }

    if (msg.type === 'action') {
      if (app.pvpState !== 'playing') return;
      app.power = msg.power;
      app.pofangSelf = Boolean(msg.selfPofang);
      app.pofangEnemy = Boolean(msg.oppPofang);
      if (msg.side === 'self' && msg.move === 'gum') app.gumUsed = true;

      const actorCat = getCat(msg.side === 'self'
        ? app.playerCatId
        : (app.pvpOpponent ? app.pvpOpponent.catId : 'tabby'));
      const isEnemy = msg.side === 'enemy';

      if (msg.side === 'self' && msg.cdMs) {
        flashButton(msg.move, msg.cdMs);
      }

      // Play sound effects
      if (msg.move === 'laowu') audio.playLaoWu(actorCat.pitch, isEnemy, msg.callout === '我来同你吴!');
      else if (msg.move === 'neige') audio.playNeige(actorCat.pitch, isEnemy);
      else if (msg.move === 'ha') audio.playHiss(actorCat.pitch, isEnemy);
      else if (msg.move === 'gum') audio.playGumPop();

      if (msg.outcome === 'mutual_startle') audio.playStartle();
      else if (msg.outcome === 'interrupt' || msg.outcome === 'pofang_crit') audio.playInterrupt();
      if (msg.pofangTriggered) audio.playPofang();

      // Callout bubble
      if (msg.callout) {
        showCallout(isEnemy ? 'enemy' : 'player', msg.callout, 620);
      }

      // Cat moods & animations
      if (msg.selfMood) {
        renderCat('player', msg.selfMood, msg.selfMood === 'pofang' ? 0 : 520);
      }
      if (msg.enemyMood) {
        renderCat('enemy', msg.enemyMood, msg.enemyMood === 'pofang' ? 0 : 520);
      }

      if (msg.outcome === 'mutual_startle') {
        animateRig('player', 'anim-startle');
        animateRig('enemy', 'anim-startle');
        showClash(480);
      } else if (msg.outcome === 'interrupt' || msg.outcome === 'pofang_crit') {
        animateRig(isEnemy ? 'enemy' : 'player', 'anim-hiss');
        animateRig(isEnemy ? 'player' : 'enemy', 'anim-hit');
        showClash(450);
      } else if (msg.outcome === 'got_interrupted') {
        animateRig(isEnemy ? 'enemy' : 'player', 'anim-hit');
        animateRig(isEnemy ? 'player' : 'enemy', 'anim-hiss');
        showClash(450);
      } else {
        animateRig(isEnemy ? 'enemy' : 'player', msg.move === 'ha' ? 'anim-hiss' : 'anim-shout');
      }

      // Headline & hint
      const warn = msg.outcome === 'pofang_crit' || msg.pofangTriggered || msg.move === 'gum';
      const danger = msg.headline.includes('抢话') || msg.headline.includes('破防了') || msg.headline.includes('哈飞');
      setHeadline(msg.headline, {
        tilt: msg.side === 'self' ? 'left' : 'right',
        warn,
        danger
      });

      if (app.pofangEnemy) {
        setHint('趁现在，哈它！', true);
      } else if (app.pofangSelf) {
        setHint('你快破防了！小心对面哈你！', true);
      } else if (msg.repeatWarn) {
        setHint('别光复读，换着喊更有气势！');
      } else {
        setHint('换着喊，对面开口就「哈——！」打断');
      }

      shakeCard(msg.shake);
      if (msg.shake === 'heavy') vibrate([35, 25, 50]);
      else if (msg.shake === 'light') vibrate(25);

      updateMomentumUI();
      updatePofangUI();
      return;
    }

    if (msg.type === 'match_end') {
      app.pvpState = 'ended';
      app.power = msg.power;
      app.pofangEnemy = false;
      app.pofangSelf = false;
      app.pvpSelfRematch = false;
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
      el.resultOverlay.classList.add('hidden');
      el.pvpStatusText.textContent = '联机大厅';
      el.copyInviteBtn.style.display = 'none';
      updateHeaderNames();
      connectWebSocket();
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
    // In PvP mode, you only pick your own cat!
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

  // Pointerdown gives zero-delay snappy mobile response!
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

  // Desktop keyboard shortcuts (1/2/3 or A/S/D)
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
    if (app.mode === 'solo') {
      resetSoloRound();
    } else {
      wsSend({ type: 'leave_room' });
    }
  });

  el.pickCatBtn.addEventListener('click', openCatModal);

  // Result buttons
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

  // PvP Lobby & Room actions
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

  // Cat modal bindings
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

  // Help modal
  el.helpBtn.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.closeHelpModal.addEventListener('click', () => el.helpModal.classList.add('hidden'));
  el.closeHelpConfirm.addEventListener('click', () => el.helpModal.classList.add('hidden'));

  // Close modals on backdrop click
  [el.catModal, el.helpModal, el.pvpModal].forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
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

  // Check invite URL parameter ?room=XXXX
  const urlParams = new URLSearchParams(location.search);
  const inviteRoom = urlParams.get('room');
  if (inviteRoom && /^\d{4,5}$/.test(inviteRoom.trim())) {
    app.pendingRoomJoin = inviteRoom.trim();
  }

  // Always connect WS silently in background so online dot lights up & invite links auto-join
  connectWebSocket();
})();
