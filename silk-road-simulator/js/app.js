/**
 * Silk Road Interactive Simulator — Main Controller
 * Quản lý trạng thái hành trình, vẽ lộ trình SVG, điều phối hoạt ảnh Canvas,
 * bảng câu hỏi lịch sử, hiệu ứng rơi đồ / tan chướng ngại và kết thúc Ăn mừng / Buồn.
 */

(function () {
  const DATA = window.SILK_ROAD_DATA;
  const audio = new window.SilkRoadAudio();

  const OBSTACLE_ICONS = {
    flood: '🌊',
    sandstorm: '🌪️',
    bandits: '⚔️',
    landslide: '🪨',
    fire: '🔥',
    pirates: '🏴‍☠️',
    waves: '🌊',
    whirlpool: '🌀',
    fog: '🌫️',
    storm: '⛈️'
  };

  // DOM Elements
  const el = {
    mapFrame: document.getElementById('mapFrame'),
    mapCanvas: document.getElementById('mapCanvas'),
    svgRouteLayer: document.getElementById('svgRouteLayer'),
    mapMarkers: document.getElementById('mapMarkers'),
    menuOverlay: document.getElementById('menuOverlay'),
    cardLand: document.getElementById('cardLand'),
    cardSea: document.getElementById('cardSea'),
    btnBackMenu: document.getElementById('btnBackMenu'),
    routePill: document.getElementById('routePill'),
    routePillIcon: document.getElementById('routePillIcon'),
    routePillLabel: document.getElementById('routePillLabel'),
    checkpointStepper: document.getElementById('checkpointStepper'),
    cargoSlots: document.getElementById('cargoSlots'),
    scoreText: document.getElementById('scoreText'),
    btnSound: document.getElementById('btnSound'),
    soundIcon: document.getElementById('soundIcon'),
    narrationBadge: document.getElementById('narrationBadge'),
    narrationText: document.getElementById('narrationText'),
    quizOverlay: document.getElementById('quizOverlay'),
    quizObstacleBadge: document.getElementById('quizObstacleBadge'),
    quizCheckpointLabel: document.getElementById('quizCheckpointLabel'),
    quizObstacleIcon: document.getElementById('quizObstacleIcon'),
    quizObstacleName: document.getElementById('quizObstacleName'),
    quizObstacleNarrative: document.getElementById('quizObstacleNarrative'),
    quizQuestion: document.getElementById('quizQuestion'),
    quizOptions: document.getElementById('quizOptions'),
    quizFeedback: document.getElementById('quizFeedback'),
    feedbackStatus: document.getElementById('feedbackStatus'),
    feedbackFact: document.getElementById('feedbackFact'),
    btnContinueJourney: document.getElementById('btnContinueJourney'),
    summaryOverlay: document.getElementById('summaryOverlay'),
    summaryCard: document.getElementById('summaryCard'),
    summaryMascot: document.getElementById('summaryMascot'),
    summaryMoodBadge: document.getElementById('summaryMoodBadge'),
    summaryTitle: document.getElementById('summaryTitle'),
    summarySubtitle: document.getElementById('summarySubtitle'),
    statCorrect: document.getElementById('statCorrect'),
    statPercent: document.getElementById('statPercent'),
    statCargo: document.getElementById('statCargo'),
    summaryLog: document.getElementById('summaryLog'),
    btnPeekMap: document.getElementById('btnPeekMap'),
    btnRestoreSummary: document.getElementById('btnRestoreSummary'),
    btnReplayRoute: document.getElementById('btnReplayRoute'),
    btnSwitchRoute: document.getElementById('btnSwitchRoute'),
    btnSummaryMenu: document.getElementById('btnSummaryMenu')
  };

  const engine = new window.SilkRoadCanvasEngine(el.mapCanvas);
  engine.start();

  // ResizeObserver keeps Canvas razor-sharp at any window size
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => engine.resize()).observe(el.mapFrame);
  }
  window.addEventListener('resize', () => engine.resize());

  // App State
  const state = {
    sessionId: 0, // incremented on reset/menu so stale timers abort cleanly
    routeId: null,
    playCountByRoute: { land: 0, sea: 0 },
    currentLegIndex: 0, // 0..3
    splines: [],
    results: [], // array of { checkpointName, obstacleName, correct }
    cargoLostIndices: new Set(),
    correctCount: 0,
    phase: 'MENU', // MENU | DEPARTING | TRAVELING | OBSTACLE | QUIZ | RESOLVING | ENDING
    activeQuestion: null,
    lastAnswerCorrect: false
  };

  // Helper wait that respects sessionId cancellation
  function wait(ms, sessionId) {
    return new Promise((resolve) => {
      setTimeout(() => resolve(sessionId === state.sessionId), ms);
    });
  }

  function setNarration(badge, text, variant = 'normal') {
    el.narrationBadge.textContent = badge;
    el.narrationBadge.className = 'narration-badge';
    if (variant === 'danger') el.narrationBadge.classList.add('is-danger');
    if (variant === 'success') el.narrationBadge.classList.add('is-success');
    el.narrationText.textContent = text;
  }

  // ==================== HUD RENDERING ====================
  function renderCargoHUD() {
    el.cargoSlots.innerHTML = '';
    DATA.cargoItems.forEach((item, idx) => {
      const slot = document.createElement('span');
      slot.className = 'cargo-slot' + (state.cargoLostIndices.has(idx) ? ' is-lost' : '');
      slot.title = state.cargoLostIndices.has(idx) ? `${item.name} (Đã bị rơi)` : item.name;
      slot.textContent = item.icon;
      el.cargoSlots.appendChild(slot);
    });
    engine.traveler.cargoCount = DATA.cargoItems.length - state.cargoLostIndices.size;
  }

  function getTotalSteps() {
    if (state.routeId && DATA.routes[state.routeId]) {
      return DATA.routes[state.routeId].checkpoints.length;
    }
    return DATA.cargoItems.length;
  }

  function renderScoreHUD() {
    el.scoreText.textContent = `${state.correctCount}/${getTotalSteps()}`;
  }

  function renderStepperHUD() {
    el.checkpointStepper.innerHTML = '';
    if (!state.routeId) return;
    const route = DATA.routes[state.routeId];

    // Start node (Quảng Châu cho đường bộ, Tuyền Châu cho đường biển)
    const startNode = document.createElement('div');
    startNode.className = 'step-node is-start';
    startNode.innerHTML = `<span class="step-dot"></span><span>${route.startPoint.name}</span>`;
    el.checkpointStepper.appendChild(startNode);

    route.checkpoints.forEach((cp, idx) => {
      const line = document.createElement('span');
      line.className = 'step-line';
      el.checkpointStepper.appendChild(line);

      const node = document.createElement('div');
      let cls = 'step-node';
      if (state.results[idx]) {
        cls += state.results[idx].correct ? ' is-cleared' : ' is-damaged';
      } else if (idx === state.currentLegIndex && state.phase !== 'MENU') {
        cls += ' is-active';
      }
      node.className = cls;
      node.innerHTML = `<span class="step-dot"></span><span>${idx + 1}. ${cp.name}</span>`;
      el.checkpointStepper.appendChild(node);
    });
  }

  // ==================== SVG ROUTE & MARKERS ====================
  function renderMapOverlay() {
    el.svgRouteLayer.innerHTML = '';
    el.mapMarkers.innerHTML = '';
    if (!state.routeId) return;

    const route = DATA.routes[state.routeId];
    const ns = 'http://www.w3.org/2000/svg';

    // Draw full planned route glow + dashed highlight line
    const fullPts = [];
    state.splines.forEach((sp, i) => {
      sp.pts.forEach((pt, j) => {
        if (i > 0 && j === 0) return;
        fullPts.push(pt);
      });
    });

    const dFull = fullPts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0].toFixed(2)} ${p[1].toFixed(2)}`)
      .join(' ');

    const glowPath = document.createElementNS(ns, 'path');
    glowPath.setAttribute('d', dFull);
    glowPath.setAttribute('fill', 'none');
    glowPath.setAttribute('stroke', route.glowColor);
    glowPath.setAttribute('stroke-width', '2.1');
    glowPath.setAttribute('stroke-linecap', 'round');
    glowPath.setAttribute('stroke-linejoin', 'round');
    el.svgRouteLayer.appendChild(glowPath);

    const dashPath = document.createElementNS(ns, 'path');
    dashPath.setAttribute('d', dFull);
    dashPath.setAttribute('fill', 'none');
    dashPath.setAttribute('stroke', '#fff4cc');
    dashPath.setAttribute('stroke-width', '0.7');
    dashPath.setAttribute('stroke-linecap', 'round');
    dashPath.setAttribute('class', 'route-dash');
    el.svgRouteLayer.appendChild(dashPath);

    // Completed trail SVG path (updated continuously as traveler moves)
    const progressPath = document.createElementNS(ns, 'path');
    progressPath.setAttribute('id', 'svgProgressPath');
    progressPath.setAttribute('fill', 'none');
    progressPath.setAttribute('stroke', route.accentColor);
    progressPath.setAttribute('stroke-width', '1.15');
    progressPath.setAttribute('stroke-linecap', 'round');
    progressPath.setAttribute('stroke-linejoin', 'round');
    el.svgRouteLayer.appendChild(progressPath);

    // Start Marker
    const startPin = document.createElement('div');
    startPin.className = 'map-pin is-start';
    startPin.style.left = `${route.startPoint.x}%`;
    startPin.style.top = `${route.startPoint.y}%`;
    startPin.innerHTML = `<div class="pin-circle">★</div><div class="pin-tag">Xuất phát: ${route.startPoint.name}</div>`;
    el.mapMarkers.appendChild(startPin);

    // 4 Checkpoint Markers
    route.checkpoints.forEach((cp, idx) => {
      const pin = document.createElement('div');
      pin.id = `mapPin-${idx}`;
      const labelCls =
        cp.labelPos === 'top' ? 'label-top' : cp.labelPos === 'right' ? 'label-right' : '';
      pin.className = `map-pin is-${route.id} ${labelCls}`;
      pin.style.left = `${cp.x}%`;
      pin.style.top = `${cp.y}%`;
      pin.innerHTML = `<div class="pin-circle">${idx + 1}</div><div class="pin-tag">${idx + 1}. ${cp.name}</div>`;
      el.mapMarkers.appendChild(pin);
    });

    updateMarkerStates();
  }

  function updateMarkerStates() {
    if (!state.routeId) return;
    const route = DATA.routes[state.routeId];
    route.checkpoints.forEach((_, idx) => {
      const pin = document.getElementById(`mapPin-${idx}`);
      if (!pin) return;
      pin.classList.remove('is-target', 'is-cleared', 'is-damaged');
      const circle = pin.querySelector('.pin-circle');
      if (state.results[idx]) {
        if (state.results[idx].correct) {
          pin.classList.add('is-cleared');
          circle.textContent = '✓';
        } else {
          pin.classList.add('is-damaged');
          circle.textContent = '!';
        }
      } else if (idx === state.currentLegIndex) {
        pin.classList.add('is-target');
        circle.textContent = `${idx + 1}`;
      } else {
        circle.textContent = `${idx + 1}`;
      }
    });
  }

  function updateProgressPath(completedLegs, currentLegIdx, uInLeg) {
    const progressPath = document.getElementById('svgProgressPath');
    if (!progressPath) return;
    const pts = [];
    for (let i = 0; i < completedLegs; i++) {
      state.splines[i].pts.forEach((pt, j) => {
        if (i > 0 && j === 0) return;
        pts.push(pt);
      });
    }
    if (currentLegIdx < state.splines.length && uInLeg > 0) {
      const sp = state.splines[currentLegIdx];
      const maxIdx = Math.floor(uInLeg * (sp.pts.length - 1));
      for (let j = 0; j <= maxIdx; j++) {
        pts.push(sp.pts[j]);
      }
      const exact = window.SilkRoadCanvasEngine.sampleSpline(sp, uInLeg);
      pts.push([exact.x, exact.y]);
    }
    if (pts.length < 2) {
      progressPath.setAttribute('d', '');
      return;
    }
    const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(' ');
    progressPath.setAttribute('d', d);
  }

  // ==================== JOURNEY ANIMATION FLOW ====================
  function animateSegment(legIndex, fromU, toU, durationMs, sessionId) {
    return new Promise((resolve) => {
      const spline = state.splines[legIndex];
      const startTime = performance.now();
      engine.traveler.moving = true;

      function step(now) {
        if (sessionId !== state.sessionId) {
          engine.traveler.moving = false;
          resolve(false);
          return;
        }
        const raw = Math.min(1, (now - startTime) / durationMs);
        // Smooth ease-in-out
        const eased = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
        const u = fromU + (toU - fromU) * eased;
        const sample = window.SilkRoadCanvasEngine.sampleSpline(spline, u);

        const prevX = engine.traveler.x;
        engine.traveler.x = sample.x;
        engine.traveler.y = sample.y;
        engine.traveler.angle = sample.angle;
        if (Math.abs(sample.x - prevX) > 0.015) {
          engine.traveler.facingLeft = sample.x < prevX;
        }

        updateProgressPath(legIndex, legIndex, u);

        if (raw < 1) {
          requestAnimationFrame(step);
        } else {
          engine.traveler.moving = false;
          resolve(true);
        }
      }
      requestAnimationFrame(step);
    });
  }

  async function startRoute(routeId) {
    state.sessionId += 1;
    const sid = state.sessionId;
    state.routeId = routeId;
    state.playCountByRoute[routeId] = (state.playCountByRoute[routeId] || 0) + 1;
    state.currentLegIndex = 0;
    state.results = [];
    state.cargoLostIndices = new Set();
    state.correctCount = 0;
    state.phase = 'DEPARTING';

    const route = DATA.routes[routeId];
    state.splines = route.checkpoints.map((cp) =>
      window.SilkRoadCanvasEngine.buildSpline(cp.waypoints, 28)
    );

    // Hide modals
    el.menuOverlay.classList.add('hidden');
    el.quizOverlay.classList.add('hidden');
    el.summaryOverlay.classList.add('hidden');
    el.btnRestoreSummary.classList.add('hidden');

    // Update top HUD
    el.routePill.className = `route-pill is-${routeId}`;
    el.routePillIcon.textContent = route.vehicleIcon;
    el.routePillLabel.textContent = `${route.name} (${route.vehicleName})`;

    engine.reset(routeId, route.startPoint);
    renderCargoHUD();
    renderScoreHUD();
    renderStepperHUD();
    renderMapOverlay();

    // Departure animation from route start point
    audio.playDepart(routeId);
    engine.triggerDepart(route.startPoint.x, route.startPoint.y, route.startPoint.name);
    setNarration(
      'Xuất phát',
      routeId === 'land'
        ? `Đoàn thương nhân cưỡi ngựa chất đầy tơ lụa, gốm sứ khởi hành từ ${route.startPoint.name} hướng về kinh đô ${route.checkpoints[0].name}!`
        : `Thuyền buồm thương mại giương cao cánh buồm rời cảng ${route.startPoint.name}, rẽ sóng hướng về ${route.checkpoints[0].name}!`,
      'normal'
    );

    if (!(await wait(1350, sid))) return;
    runLeg(0, sid);
  }

  async function runLeg(legIndex, sid) {
    if (sid !== state.sessionId) return;
    const route = DATA.routes[state.routeId];
    const cp = route.checkpoints[legIndex];
    const total = route.checkpoints.length;

    state.currentLegIndex = legIndex;
    state.phase = 'TRAVELING';
    engine.traveler.mood = 'normal';
    renderStepperHUD();
    updateMarkerStates();

    const prevName = legIndex === 0 ? route.startPoint.name : route.checkpoints[legIndex - 1].name;
    setNarration(
      `Chặng ${legIndex + 1}/${total}`,
      `${route.vehicleName} đang di chuyển từ ${prevName} tiến về điểm mốc ${cp.name} (${cp.region})...`
    );

    // Travel from start of segment to obstacle point (tự điều chỉnh tốc độ theo độ dài chặng)
    const segLen = state.splines[legIndex].totalLen || 20;
    const travelToObstacleMs = Math.max(1350, Math.min(2500, Math.round(segLen * 72)));
    const ok = await animateSegment(legIndex, 0, cp.obstacleAt, travelToObstacleMs, sid);
    if (!ok) return;

    // Spawn obstacle right ahead along the spline
    state.phase = 'OBSTACLE';
    const obsPos = window.SilkRoadCanvasEngine.sampleSpline(
      state.splines[legIndex],
      Math.min(0.92, cp.obstacleAt + 0.08)
    );
    engine.spawnObstacle(cp.obstacle.type, obsPos.x, obsPos.y);
    audio.playObstacle(cp.obstacle.type);
    setNarration('Chướng ngại!', cp.obstacle.narrative, 'danger');

    // Let student clearly watch the obstacle animation before quiz appears
    if (!(await wait(1150, sid))) return;
    openQuizModal(legIndex);
  }

  // ==================== NON-REPEATING RANDOM QUESTION BANK ====================
  const STORAGE_KEY = 'silk_road_used_questions_v1';

  function loadUsedQuestions() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveUsedQuestions(map) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch {
      // ignore storage quota / private mode errors
    }
  }

  function pickRandomQuestion(routeId, cp) {
    const pool = cp.questions;
    const key = `${routeId}:${cp.id}`;
    const usedMap = loadUsedQuestions();
    let usedIds = Array.isArray(usedMap[key]) ? usedMap[key] : [];

    let candidates = pool.filter((q) => !usedIds.includes(q.id));
    if (candidates.length === 0) {
      // Đã dùng hết ngân hàng câu hỏi của trạm này -> làm mới, tránh lặp ngay câu vừa hỏi
      const lastId = usedIds[usedIds.length - 1];
      usedIds = [];
      candidates = pool.length > 1 ? pool.filter((q) => q.id !== lastId) : pool;
    }

    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    usedIds.push(picked.id);
    usedMap[key] = usedIds;
    saveUsedQuestions(usedMap);
    return picked;
  }

  // ==================== QUIZ MODAL ====================
  function openQuizModal(legIndex) {
    state.phase = 'QUIZ';
    const route = DATA.routes[state.routeId];
    const cp = route.checkpoints[legIndex];
    const rawQ = pickRandomQuestion(state.routeId, cp);

    // Shuffle options deterministically-randomly so correct answer isn't always A
    const indexedOpts = rawQ.options.map((text, idx) => ({
      text,
      isCorrect: idx === rawQ.correctIndex
    }));
    for (let i = indexedOpts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indexedOpts[i], indexedOpts[j]] = [indexedOpts[j], indexedOpts[i]];
    }

    state.activeQuestion = {
      legIndex,
      checkpoint: cp,
      prompt: rawQ.prompt,
      fact: rawQ.fact,
      options: indexedOpts,
      answered: false
    };

    el.quizObstacleBadge.textContent = `⚠️ ${cp.obstacle.badge}`;
    el.quizCheckpointLabel.textContent = `Hướng tới ${cp.name}`;
    el.quizObstacleIcon.textContent = OBSTACLE_ICONS[cp.obstacle.type] || '⚠️';
    el.quizObstacleName.textContent = cp.obstacle.name;
    el.quizObstacleNarrative.textContent = cp.obstacle.narrative;
    el.quizQuestion.textContent = rawQ.prompt;

    el.quizFeedback.classList.add('hidden');
    el.quizFeedback.classList.remove('is-correct', 'is-wrong');
    el.quizOptions.innerHTML = '';

    const letters = ['A', 'B', 'C', 'D'];
    indexedOpts.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-option-btn';
      btn.innerHTML = `<span class="opt-letter">${letters[i]}</span><span>${opt.text}</span>`;
      btn.addEventListener('click', () => handleAnswer(i));
      el.quizOptions.appendChild(btn);
    });

    el.quizOverlay.classList.remove('hidden');
  }

  function handleAnswer(selectedIndex) {
    const q = state.activeQuestion;
    if (!q || q.answered) return;
    q.answered = true;

    const chosen = q.options[selectedIndex];
    const isCorrect = chosen.isCorrect;
    state.lastAnswerCorrect = isCorrect;

    const buttons = el.quizOptions.querySelectorAll('.quiz-option-btn');
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      if (q.options[idx].isCorrect) {
        btn.classList.add('is-correct');
      } else if (idx === selectedIndex && !isCorrect) {
        btn.classList.add('is-wrong');
      }
    });

    el.quizFeedback.classList.remove('hidden');
    if (isCorrect) {
      state.correctCount += 1;
      el.quizFeedback.classList.add('is-correct');
      el.feedbackStatus.textContent = '✨ Chính xác! Chướng ngại vật sắp tan biến!';
      audio.playCorrect();
    } else {
      el.quizFeedback.classList.add('is-wrong');
      const rightOpt = q.options.find((o) => o.isCorrect);
      el.feedbackStatus.textContent = `📦 Chưa chính xác! Đáp án đúng là: "${rightOpt.text}" — Đoàn sẽ bị rơi 1 kiện hàng!`;
      audio.playCargoDrop(state.routeId === 'sea');
    }

    el.feedbackFact.textContent = `📖 Kiến thức lịch sử: ${q.fact}`;
    renderScoreHUD();
  }

  async function continueAfterQuiz() {
    const q = state.activeQuestion;
    if (!q || !q.answered) return;
    const sid = state.sessionId;
    const { legIndex, checkpoint: cp } = q;
    const isCorrect = state.lastAnswerCorrect;

    el.quizOverlay.classList.add('hidden');
    state.phase = 'RESOLVING';

    // Record result for this checkpoint
    state.results[legIndex] = {
      checkpointName: cp.name,
      obstacleName: cp.obstacle.name,
      correct: isCorrect
    };

    if (isCorrect) {
      // Animation chướng ngại tan đi!
      engine.disperseObstacle('✨ Chướng ngại đã tan!');
      setNarration('Vượt qua!', cp.obstacle.clearText, 'success');
      if (!(await wait(1250, sid))) return;
    } else {
      // Animation rơi đồ!
      const lostIdx = state.cargoLostIndices.size;
      const cargoItem = DATA.cargoItems[Math.min(lostIdx, DATA.cargoItems.length - 1)];
      state.cargoLostIndices.add(lostIdx);
      renderCargoHUD();
      engine.triggerCargoDrop(cargoItem);
      setNarration('Rơi hàng hóa!', cp.obstacle.failText, 'danger');
      if (!(await wait(1650, sid))) return;
    }

    // Resume traveling to the checkpoint
    engine.traveler.mood = 'normal';
    const reached = await animateSegment(legIndex, cp.obstacleAt, 1.0, 1550, sid);
    if (!reached) return;

    // Checkpoint arrival sparkle
    audio.playCheckpoint();
    engine.triggerCheckpointSparkle(cp.x, cp.y, cp.name, isCorrect);
    renderStepperHUD();
    updateMarkerStates();

    const route = DATA.routes[state.routeId];
    if (legIndex < route.checkpoints.length - 1) {
      if (!(await wait(850, sid))) return;
      runLeg(legIndex + 1, sid);
    } else {
      // Completed all 4 checkpoints — Trigger final mood animation!
      if (!(await wait(700, sid))) return;
      finishJourney(sid);
    }
  }

  // ==================== ENDING MOOD (ĂN MỪNG vs BUỒN) ====================
  async function finishJourney(sid) {
    if (sid !== state.sessionId) return;
    state.phase = 'ENDING';

    const total = getTotalSteps();
    const percent = Math.round((state.correctCount / total) * 100);
    const isCelebrate = percent >= 50; // Dưới 50% -> Buồn, ngược lại (>= 50%) -> Ăn mừng!

    engine.startEndingMood(isCelebrate ? 'celebrate' : 'sad');
    if (isCelebrate) {
      audio.playCelebration();
      setNarration(
        '🎉 Ăn mừng!',
        `Tuyệt vời! Bạn đã trả lời đúng ${state.correctCount}/${total} câu — đoàn thương nhân cập bến Constantinople trong tiếng pháo hoa và niềm vui rộn rã!`,
        'success'
      );
    } else {
      audio.playSad();
      setNarration(
        '😢 Hành trình gian nan',
        `Bạn trả lời đúng ${state.correctCount}/${total} câu. Đoàn thương nhân buồn bã dưới cơn mưa vì đã đánh rơi quá nhiều hàng hóa dọc đường...`,
        'danger'
      );
    }

    // Let the map celebration / sad animation play clearly before showing summary card
    if (!(await wait(1950, sid))) return;
    showSummaryModal(isCelebrate, percent);
  }

  function buildMascotSVG(isCelebrate) {
    if (isCelebrate) {
      return `
        <svg viewBox="0 0 130 115" width="124" height="110" class="mascot-bounce">
          <circle cx="65" cy="60" r="46" fill="rgba(244, 198, 84, 0.28)" stroke="#d49b27" stroke-width="2.5" stroke-dasharray="5 4"/>
          <!-- Sparkles -->
          <text x="14" y="28" font-size="16">✨</text>
          <text x="100" y="26" font-size="16">🎆</text>
          <text x="102" y="96" font-size="15">🎉</text>
          <text x="14" y="95" font-size="15">⭐</text>
          <!-- Happy Merchant -->
          <path d="M44 96 L86 96 L80 65 L50 65 Z" fill="#a92c25" stroke="#f5c542" stroke-width="2"/>
          <!-- Raised Celebrating Arms -->
          <path d="M51 72 L30 46" stroke="#a92c25" stroke-width="7" stroke-linecap="round"/>
          <path d="M79 72 L100 46" stroke="#a92c25" stroke-width="7" stroke-linecap="round"/>
          <circle cx="29" cy="44" r="5" fill="#f6c79c"/>
          <circle cx="101" cy="44" r="5" fill="#f6c79c"/>
          <!-- Head -->
          <circle cx="65" cy="47" r="17" fill="#f6c79c" stroke="#9e6b43" stroke-width="1.5"/>
          <!-- Golden Silk Turban/Hat -->
          <ellipse cx="65" cy="31" rx="20" ry="7" fill="#1f618d" stroke="#f5c542" stroke-width="2"/>
          <circle cx="65" cy="24" r="5" fill="#f5c542"/>
          <!-- Joyful Eyes & Big Smile -->
          <path d="M55 45 Q59 40 62 45" fill="none" stroke="#2c1b10" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M68 45 Q71 40 75 45" fill="none" stroke="#2c1b10" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M56 53 Q65 63 74 53 Z" fill="#c0392b"/>
          <circle cx="52" cy="51" r="3" fill="rgba(231, 76, 60, 0.35)"/>
          <circle cx="78" cy="51" r="3" fill="rgba(231, 76, 60, 0.35)"/>
        </svg>
      `;
    }
    return `
      <svg viewBox="0 0 130 115" width="124" height="110" class="mascot-sad">
        <circle cx="65" cy="64" r="44" fill="rgba(93, 118, 148, 0.2)" stroke="#6c819c" stroke-width="2" stroke-dasharray="4 4"/>
        <!-- Rain Cloud -->
        <g fill="#566b85">
          <circle cx="52" cy="18" r="10"/>
          <circle cx="66" cy="14" r="12"/>
          <circle cx="80" cy="19" r="9"/>
          <rect x="52" y="18" width="28" height="10" rx="5"/>
        </g>
        <!-- Falling Raindrops -->
        <g stroke="#5dade2" stroke-width="2" stroke-linecap="round">
          <line x1="54" y1="30" x2="51" y2="38"/>
          <line x1="66" y1="30" x2="63" y2="38"/>
          <line x1="78" y1="30" x2="75" y2="38"/>
        </g>
        <!-- Slumped Merchant -->
        <path d="M46 100 L84 100 L79 71 L51 71 Z" fill="#5d6d7e" stroke="#34495e" stroke-width="2"/>
        <!-- Drooping Arms -->
        <path d="M51 76 L39 95" stroke="#5d6d7e" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M79 76 L91 95" stroke="#5d6d7e" stroke-width="6.5" stroke-linecap="round"/>
        <!-- Head -->
        <circle cx="65" cy="55" r="16.5" fill="#f2c6a0" stroke="#85654d" stroke-width="1.5"/>
        <!-- Drooping Hat -->
        <ellipse cx="65" cy="41" rx="19" ry="6" fill="#4a5568"/>
        <!-- Sad Eyebrows, Teardrops & Frown -->
        <path d="M54 50 L61 48" stroke="#2c1b10" stroke-width="2" stroke-linecap="round"/>
        <path d="M76 50 L69 48" stroke="#2c1b10" stroke-width="2" stroke-linecap="round"/>
        <circle cx="58" cy="55" r="2.2" fill="#2c1b10"/>
        <circle cx="72" cy="55" r="2.2" fill="#2c1b10"/>
        <!-- Teardrops -->
        <path d="M56 60 Q54 66 56 68 Q58 66 56 60 Z" fill="#5dade2"/>
        <path d="M74 60 Q72 66 74 68 Q76 66 74 60 Z" fill="#5dade2"/>
        <path d="M58 65 Q65 59 72 65" fill="none" stroke="#2c1b10" stroke-width="2.3" stroke-linecap="round"/>
      </svg>
    `;
  }

  function showSummaryModal(isCelebrate, percent) {
    const total = getTotalSteps();
    const cargoRemaining = DATA.cargoItems.length - state.cargoLostIndices.size;
    el.summaryCard.classList.toggle('is-sad', !isCelebrate);
    el.summaryMascot.innerHTML = buildMascotSVG(isCelebrate);

    el.summaryMoodBadge.className = `summary-mood-badge ${isCelebrate ? 'is-celebrate' : 'is-sad'}`;
    el.summaryMoodBadge.textContent = isCelebrate
      ? '🎉 ĂN MỪNG CHIẾN THẮNG!'
      : '😢 HÀNH TRÌNH ĐẦY TIẾC NUỐI';

    if (isCelebrate) {
      el.summaryTitle.textContent =
        state.correctCount === total
          ? 'Đại Thương Gia Huyền Thoại!'
          : state.correctCount >= total - 1
            ? 'Nhà Thám Hiểm Xuất Sắc!'
            : 'Thương Nhân Kiên Cường!';
      el.summarySubtitle.textContent =
        'Chúc mừng bạn đã dẫn dắt đoàn thương nhân vượt qua các chướng ngại vật và cập bến Constantinople trong niềm vui hân hoan!';
    } else {
      el.summaryTitle.textContent = 'Đoàn buôn thấm mệt giữa cơn mưa...';
      el.summarySubtitle.textContent =
        'Nhiều kiện hàng quý đã bị đánh rơi dọc đường khiến đoàn thương nhân vô cùng tiếc nuối. Hãy ôn lại kiến thức lịch sử và thử chinh phục lại nhé!';
    }

    el.statCorrect.textContent = `${state.correctCount}/${total}`;
    el.statPercent.textContent = `${percent}%`;
    el.statCargo.textContent = `${cargoRemaining}/${DATA.cargoItems.length}`;

    el.summaryLog.innerHTML = '';
    state.results.forEach((res, idx) => {
      const div = document.createElement('div');
      div.className = `log-item ${res.correct ? 'is-ok' : 'is-fail'}`;
      div.innerHTML = `
        <span><strong>${idx + 1}. ${res.checkpointName}</strong><br/><small>${res.obstacleName}</small></span>
        <span>${res.correct ? '✅ Đúng' : '📦 Rơi đồ'}</span>
      `;
      el.summaryLog.appendChild(div);
    });

    const otherRoute = state.routeId === 'land' ? DATA.routes.sea : DATA.routes.land;
    el.btnSwitchRoute.textContent = `${otherRoute.vehicleIcon} Thử ${otherRoute.shortName}`;

    el.summaryOverlay.classList.remove('hidden');
    el.btnRestoreSummary.classList.add('hidden');
  }

  function returnToMenu() {
    state.sessionId += 1;
    state.phase = 'MENU';
    state.routeId = null;
    engine.reset('land', DATA.routes.land.startPoint);
    el.svgRouteLayer.innerHTML = '';
    el.mapMarkers.innerHTML = '';
    el.checkpointStepper.innerHTML = '';
    el.routePill.className = 'route-pill';
    el.routePillIcon.textContent = '🧭';
    el.routePillLabel.textContent = 'Chọn tuyến đường';
    state.cargoLostIndices = new Set();
    state.correctCount = 0;
    renderCargoHUD();
    renderScoreHUD();
    el.quizOverlay.classList.add('hidden');
    el.summaryOverlay.classList.add('hidden');
    el.btnRestoreSummary.classList.add('hidden');
    el.menuOverlay.classList.remove('hidden');
    setNarration(
      'Hành trình',
      'Chọn Con đường bộ (đi ngựa từ Quảng Châu) hoặc Con đường biển (đi tàu từ Tuyền Châu) để bắt đầu hành trình.'
    );
  }

  // ==================== EVENT LISTENERS ====================
  el.cardLand.addEventListener('click', () => startRoute('land'));
  el.cardSea.addEventListener('click', () => startRoute('sea'));
  el.cardLand.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') startRoute('land');
  });
  el.cardSea.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') startRoute('sea');
  });

  el.btnBackMenu.addEventListener('click', returnToMenu);
  el.btnSummaryMenu.addEventListener('click', returnToMenu);

  el.btnContinueJourney.addEventListener('click', continueAfterQuiz);

  el.btnReplayRoute.addEventListener('click', () => {
    if (state.routeId) startRoute(state.routeId);
  });

  el.btnSwitchRoute.addEventListener('click', () => {
    const next = state.routeId === 'land' ? 'sea' : 'land';
    startRoute(next);
  });

  el.btnPeekMap.addEventListener('click', () => {
    el.summaryOverlay.classList.add('hidden');
    el.btnRestoreSummary.classList.remove('hidden');
  });

  el.btnRestoreSummary.addEventListener('click', () => {
    el.summaryOverlay.classList.remove('hidden');
    el.btnRestoreSummary.classList.add('hidden');
  });

  el.btnSound.addEventListener('click', () => {
    const on = audio.toggle();
    el.soundIcon.textContent = on ? '🔊' : '🔇';
    el.btnSound.setAttribute('aria-pressed', String(on));
  });

  // Keyboard shortcuts during quiz (1-4 to pick option, Enter to continue)
  window.addEventListener('keydown', (e) => {
    if (state.phase !== 'QUIZ' || !state.activeQuestion) return;
    if (!state.activeQuestion.answered) {
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx !== -1) handleAnswer(idx);
    } else if (e.key === 'Enter') {
      continueAfterQuiz();
    }
  });

  // Initial HUD setup
  renderCargoHUD();
  renderScoreHUD();
})();
