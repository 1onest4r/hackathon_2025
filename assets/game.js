// Shared gameplay logic for host (play.html) and players (player.html)
(function () {
  const STORAGE_PREFIX = 'kahoolite_';

  const getJSON = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      console.warn('Failed to parse storage key', key, err);
      return fallback;
    }
  };

  const setJSON = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.warn('Failed to write storage key', key, err);
    }
  };

  const getRooms = () => getJSON('kahoolite_rooms', {});
  const getRoomConfig = (code) => {
    const rooms = getRooms();
    return rooms[code] || null;
  };

  const getPlayers = (code) => getJSON(STORAGE_PREFIX + 'room_players_' + code, []);
  const setPlayers = (code, players) => setJSON(STORAGE_PREFIX + 'room_players_' + code, players);

  const getScores = (code) => getJSON(STORAGE_PREFIX + 'room_scores_' + code, {});
  const setScores = (code, scores) => setJSON(STORAGE_PREFIX + 'room_scores_' + code, scores);

  const getCurrentQuestion = (code) => getJSON(STORAGE_PREFIX + 'current_question_' + code, null);
  const setCurrentQuestion = (code, payload) => setJSON(STORAGE_PREFIX + 'current_question_' + code, payload);

  const getCurrentAnswers = (code) => getJSON(STORAGE_PREFIX + 'current_answers_' + code, {});
  const setCurrentAnswers = (code, answers) => setJSON(STORAGE_PREFIX + 'current_answers_' + code, answers);

  const getHistory = (code) => getJSON(STORAGE_PREFIX + 'room_history_' + code, []);
  const setHistory = (code, entries) => setJSON(STORAGE_PREFIX + 'room_history_' + code, entries);

  const formatTime = (seconds) => {
    const s = Math.max(0, Math.floor(seconds));
    const min = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${min}:${sec}`;
  };

  const findQuestionSet = (mode, topic) => {
    if (!window.KAHOOLITE_QUESTION_BANK) {
      console.warn('Question bank missing');
      return [];
    }
    if (mode === 'jeopardy') {
      const board = window.KAHOOLITE_QUESTION_BANK.jeopardy[topic] || window.KAHOOLITE_QUESTION_BANK.jeopardy.Mathematics || [];
      return board;
    }
    return window.KAHOOLITE_QUESTION_BANK.classic[topic] || window.KAHOOLITE_QUESTION_BANK.classic.Mathematics || [];
  };

  const buildJeopardyBoard = (boardData, usedTiles) => {
    const rows = [];
    const valueSet = new Set();
    boardData.forEach((column) => {
      column.questions.forEach((q) => valueSet.add(q.value));
    });
    const values = Array.from(valueSet).sort((a, b) => a - b);
    boardData.forEach((column) => {
      rows.push({ label: column.label, tiles: column.questions });
    });

    const header = `<div class="jeopardy-row">${rows
      .map((col) => `<div class="jeopardy-tile" style="cursor:default; font-size:14px; font-weight:600; background:rgba(17,24,39,.6); border-color:rgba(255,255,255,.1);">${col.label}</div>`)
      .join('')}</div>`;

    const boardRows = values
      .map((value) => {
        const tiles = rows
          .map((col, colIdx) => {
            const match = col.tiles.find((t) => t.value === value);
            if (!match) {
              return `<div class="jeopardy-tile used">—</div>`;
            }
            const key = `${colIdx}-${value}`;
            const used = usedTiles.has(key);
            return `<button class="jeopardy-tile${used ? ' used' : ''}" data-col="${colIdx}" data-value="${value}" ${used ? 'disabled' : ''}>${value}</button>`;
          })
          .join('');
        return `<div class="jeopardy-row">${tiles}</div>`;
      })
      .join('');

    return header + boardRows;
  };

  const renderScoreboardTable = (players, scores, answersSnapshot) => {
    if (!players.length) {
      return '<p class="muted">Хараахан тоглогч байхгүй.</p>';
    }
    const rows = players
      .map((player) => {
        const score = scores[player.id] || 0;
        const status = answersSnapshot && answersSnapshot[player.id] ? '<span class="chip" style="background:rgba(34,211,238,.2);">хариулсан</span>' : '';
        return `<tr><td>${player.name}</td><td>${score}</td><td>${status}</td></tr>`;
      })
      .join('');
    return `
      <table class="scoreboard-table">
        <thead>
          <tr><th>Тоглогч</th><th>Оноо</th><th>Төлөв</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>`;
  };

  /** HOST LOGIC **/
  const hostMeta = document.getElementById('host-room-meta');
  if (hostMeta) {
    const params = new URLSearchParams(window.location.search);
    const codeParam = params.get('code') || localStorage.getItem('kahoolite_active_room');
    const room = codeParam ? getRoomConfig(codeParam) : null;
    if (!room) {
      hostMeta.innerHTML = '<strong>Өрөө олдсонгүй</strong><p class="muted">Самбар руу буцаж, эхлээд өрөө үүсгэнэ үү.</p>';
      const controls = document.querySelector('.host-controls');
      if (controls) controls.style.display = 'none';
    } else {
      initHost(codeParam, room);
    }
  }

  function initHost(code, config) {
    const roomMetaEl = document.getElementById('host-room-meta');
    const scoreboardStatusEl = document.getElementById('scoreboard-status');
    const scoreboardTableEl = document.getElementById('scoreboard-table');
    const questionStageEl = document.getElementById('question-stage');
    const beginClassicBtn = document.getElementById('begin-classic');
    const revealClassicBtn = document.getElementById('reveal-classic');
    const closeClassicBtn = document.getElementById('close-classic');
    const jeopardyControls = document.getElementById('jeopardy-controls');
    const jeopardyBoardEl = document.getElementById('jeopardy-board');
    const resetBtn = document.getElementById('host-reset-game');
    const clearAnswersBtn = document.getElementById('host-clear-answers');
    const questionLogEl = document.getElementById('recent-question-log');

    const hostState = {
      code,
      config,
      mode: config.mode,
      players: getPlayers(code),
      scores: getScores(code),
      questionSet: findQuestionSet(config.mode, config.topic),
      currentClassicIndex: 0,
      activeQuestion: null,
      timerInterval: null,
      usedJeopardyTiles: new Set(),
    };

    if (!hostState.players.length) {
      scoreboardStatusEl.textContent = 'No players yet.';
    }

    const renderMeta = () => {
      const points = config.mode === 'classic' ? `${config.classic.basePoints} base pts` : '20 – 100 point board';
      const maxQuestions = config.mode === 'classic' ? (config.classic?.maxQuestions || 10) : (config.jeopardy?.maxQuestions || 15);
      const history = getHistory(code);
      const questionCount = history.length;
      const progress = maxQuestions > 0 ? Math.round((questionCount / maxQuestions) * 100) : 0;
      roomMetaEl.innerHTML = `
        <div>
          <strong>${config.roomName}</strong>
          <div>Код: <span class="chip">${config.code}</span></div>
          <div>Сэдэв: ${config.topic}</div>
          <div>Горим: ${config.mode === 'classic' ? 'Сонгодог (Kahoot хэв)' : 'Жеопарди лаборатори'}</div>
          <div style="margin-top:8px;">Асуултууд: <strong>${questionCount}/${maxQuestions}</strong> <span class="muted">(${progress}%)</span></div>
        </div>
        <div class="muted">Оноо: ${points}</div>`;
    };

    const renderScoreboard = () => {
      hostState.players = getPlayers(code);
      hostState.scores = getScores(code);
      if (!hostState.players.length) {
        scoreboardStatusEl.textContent = 'Хараахан тоглогч байхгүй.';
        scoreboardTableEl.innerHTML = '';
        return;
      }
      scoreboardStatusEl.textContent = `${hostState.players.length} тоглогч холбогдсон`;
      const sorted = [...hostState.players].sort((a, b) => (hostState.scores[b.id] || 0) - (hostState.scores[a.id] || 0));
      const answers = getCurrentAnswers(code);
      scoreboardTableEl.innerHTML = renderScoreboardTable(sorted, hostState.scores, answers);
    };

    const renderHistory = () => {
      const history = getHistory(code);
      if (!history.length) {
        questionLogEl.innerHTML = '';
        return;
      }
      // Limit to last 8 entries to prevent UI growth
      const last = history.slice(-8).reverse();
      questionLogEl.innerHTML = last
        .map((entry) => {
          const correctNames = entry.correctPlayers.length ? entry.correctPlayers.join(', ') : 'Хэн ч биш';
          return `
            <div class="question-log-entry">
              <strong>${entry.prompt}</strong>
              <p class="muted" style="margin:6px 0 0;">Хариулт: ${entry.correctText}</p>
              <p class="muted" style="margin:4px 0 0;">Зөв: ${correctNames}</p>
            </div>`;
        })
        .join('');
    };

    const resetAnswers = () => {
      setCurrentAnswers(code, {});
      const current = getCurrentQuestion(code);
      if (current) {
        current.answersClearedAt = Date.now();
        setCurrentQuestion(code, current);
      }
      renderScoreboard();
    };

    const stopTimer = () => {
      if (hostState.timerInterval) {
        clearInterval(hostState.timerInterval);
        hostState.timerInterval = null;
      }
    };

    const showClassicControls = () => {
      const classicGroup = beginClassicBtn.closest('.control-group');
      if (classicGroup) classicGroup.style.display = config.mode === 'classic' ? 'grid' : 'none';
      if (jeopardyControls) jeopardyControls.style.display = config.mode === 'jeopardy' ? 'grid' : 'none';
    };

    const updateQuestionStage = (status, payload = {}) => {
      questionStageEl.classList.remove('waiting', 'active', 'finished');
      questionStageEl.classList.add(status);
      if (status === 'waiting') {
        questionStageEl.innerHTML = '<p class="muted">Эхлэхийн тулд асуулт сонгоно уу. Одоогийн асуулт болон цаг энд харагдана.</p>';
        return;
      }
      const { prompt, options, timer, correctIndex } = payload;
      const optionMarkup = options
        .map((opt, idx) => `<div class="question-option" data-index="${idx}"><span>${idx + 1}. ${opt}</span></div>`)
        .join('');
      const timerMarkup = timer ? `<div class="player-timer" id="host-timer">${formatTime(timer.remaining)}</div>` : '';
      questionStageEl.innerHTML = `
        <div>
          <h2 style="margin-top:0;">${prompt}</h2>
          ${timerMarkup}
          <div class="question-options">${optionMarkup}</div>
        </div>`;
      if (status === 'finished') {
        const optionsEl = questionStageEl.querySelectorAll('.question-option');
        optionsEl.forEach((node, idx) => {
          if (idx === correctIndex) {
            node.classList.add('correct');
          }
        });
      }
    };

    const writeCurrentQuestion = (questionPayload) => {
      setCurrentQuestion(code, questionPayload);
      // trigger storage event for same-tab updates by toggling dummy value
      localStorage.setItem(STORAGE_PREFIX + 'question_touch_' + code, Date.now().toString());
    };

    const startClassicQuestion = () => {
      if (!hostState.questionSet.length) {
        questionStageEl.innerHTML = '<p class="muted">Энэ сэдэвт асуулт байхгүй.</p>';
        return;
      }
      const maxQuestions = config.classic?.maxQuestions || 10;
      const history = getHistory(code);
      if (history.length >= maxQuestions) {
        questionStageEl.innerHTML = `<p class="muted">Тоглоом дууссан! Та ${maxQuestions} асуултын хамгийн ихдээ хүрлээ. Шинэ эргэлт эхлүүлэхийн тулд оноог дахин тохируулна уу.</p>`;
        beginClassicBtn.disabled = true;
        return;
      }
      const question = hostState.questionSet[hostState.currentClassicIndex % hostState.questionSet.length];
      hostState.currentClassicIndex += 1;
      const duration = config.classic?.questionTime || 30;
      const payload = {
        id: question.id,
        prompt: question.prompt,
        options: question.options,
        correctIndex: question.answer,
        mode: 'classic',
        status: 'active',
        startedAt: Date.now(),
        duration,
        bonusBase: config.classic?.basePoints || 1000,
      };
      hostState.activeQuestion = payload;
      setCurrentAnswers(code, {});
      writeCurrentQuestion(payload);
      updateQuestionStage('active', { prompt: question.prompt, options: question.options, timer: { remaining: duration } });
      beginClassicBtn.disabled = true;
      revealClassicBtn.disabled = false;
      closeClassicBtn.disabled = false;

      stopTimer();
      const timerEl = () => document.getElementById('host-timer');
      hostState.timerInterval = setInterval(() => {
        const current = getCurrentQuestion(code);
        if (!current || current.status !== 'active') {
          stopTimer();
          return;
        }
        const elapsed = (Date.now() - current.startedAt) / 1000;
        const remaining = Math.max(0, current.duration - elapsed);
        const tEl = timerEl();
        if (tEl) tEl.textContent = formatTime(remaining);
        current.remaining = remaining;
        setCurrentQuestion(code, current);
        if (remaining <= 0) {
          stopTimer();
        }
      }, 300);
    };

    const revealClassicAnswer = () => {
      if (!hostState.activeQuestion) return;
      const currentOptions = questionStageEl.querySelectorAll('.question-option');
      currentOptions.forEach((node, idx) => {
        if (idx === hostState.activeQuestion.correctIndex) {
          node.classList.add('correct');
        } else {
          node.classList.add('wrong');
        }
      });
    };

    const finalizeClassicQuestion = () => {
      if (!hostState.activeQuestion) return;
      stopTimer();
      const currentState = getCurrentQuestion(code) || hostState.activeQuestion;
      currentState.status = 'closed';
      currentState.closedAt = Date.now();
      writeCurrentQuestion(currentState);

      const answers = getCurrentAnswers(code);
      const players = getPlayers(code);
      const scores = getScores(code);
      const history = getHistory(code);

      const duration = hostState.activeQuestion.duration || config.classic?.questionTime || 30;
      const basePoints = config.classic?.basePoints || 1000;

      const correctPlayers = [];
      const playerOutcomes = {};
      players.forEach((player) => {
        const submission = answers[player.id];
        if (!submission) return;
        const isCorrect = submission.choice === hostState.activeQuestion.correctIndex;
        if (!scores[player.id]) scores[player.id] = 0;
        if (isCorrect) {
          const elapsed = Math.max(0, (submission.answeredAt - hostState.activeQuestion.startedAt) / 1000);
          const speedBonus = Math.max(0, duration - elapsed);
          const bonus = Math.round(basePoints * 0.5 * (speedBonus / duration));
          const awarded = basePoints + bonus;
          scores[player.id] += awarded;
          correctPlayers.push(player.name);
          submission.awarded = awarded;
        } else {
          submission.awarded = 0;
        }
        submission.correct = isCorrect;
        submission.questionId = hostState.activeQuestion.id;
        playerOutcomes[player.id] = {
          correct: isCorrect,
          awarded: submission.awarded,
          choice: submission.choice,
        };
      });

      setScores(code, scores);
      setCurrentAnswers(code, answers);
      history.push({
        questionId: hostState.activeQuestion.id,
        prompt: hostState.activeQuestion.prompt,
        correctIndex: hostState.activeQuestion.correctIndex,
        correctText: hostState.activeQuestion.options[hostState.activeQuestion.correctIndex],
        correctPlayers,
        mode: 'classic',
        timestamp: Date.now(),
        playerOutcomes,
      });
      setHistory(code, history);

      updateQuestionStage('finished', hostState.activeQuestion);
      hostState.activeQuestion = null;
      renderScoreboard();
      renderHistory();
      renderMeta();
      
      // Auto-end game if max questions reached
      const maxQuestions = config.classic?.maxQuestions || 10;
      if (history.length >= maxQuestions) {
        beginClassicBtn.disabled = true;
        questionStageEl.innerHTML = `<div style="text-align:center; padding:24px;">
          <h2 style="margin-top:0;">🎉 Тоглоом дууссан!</h2>
          <p class="muted">Та ${maxQuestions} асуултын хамгийн ихдээ хүрлээ.</p>
          <p class="muted">Эцсийн байрлалыг харахын тулд онооны самбарыг шалгана уу.</p>
        </div>`;
        questionStageEl.classList.remove('active', 'finished');
        questionStageEl.classList.add('waiting');
      } else {
        beginClassicBtn.disabled = false;
      }
      revealClassicBtn.disabled = true;
      closeClassicBtn.disabled = true;
    };

    const startJeopardyTile = (colIdx, value) => {
      const board = hostState.questionSet;
      const column = board[colIdx];
      if (!column) return;
      const question = column.questions.find((q) => q.value === value);
      if (!question) return;
      const key = `${colIdx}-${value}`;
      if (hostState.usedJeopardyTiles.has(key)) return;
      const maxQuestions = config.jeopardy?.maxQuestions || 15;
      const history = getHistory(code);
      if (history.length >= maxQuestions) {
        questionStageEl.innerHTML = `<p class="muted">Тоглоом дууссан! Та ${maxQuestions} асуултын хамгийн ихдээ хүрлээ. Шинэ эргэлт эхлүүлэхийн тулд оноог дахин тохируулна уу.</p>`;
        return;
      }
      hostState.usedJeopardyTiles.add(key);
      const payload = {
        id: `${column.label}-${value}`,
        prompt: question.prompt,
        options: question.options,
        correctIndex: question.answer,
        mode: 'jeopardy',
        status: 'active',
        value,
        startedAt: Date.now(),
      };
      hostState.activeQuestion = payload;
      setCurrentAnswers(code, {});
      writeCurrentQuestion(payload);
      updateQuestionStage('active', { prompt: question.prompt, options: question.options });
      revealClassicBtn.disabled = false;
      closeClassicBtn.disabled = false;
      if (jeopardyBoardEl) {
        jeopardyBoardEl.innerHTML = buildJeopardyBoard(board, hostState.usedJeopardyTiles);
        attachJeopardyListeners();
      }
    };

    const finalizeJeopardyQuestion = () => {
      if (!hostState.activeQuestion) return;
      const answers = getCurrentAnswers(code);
      const players = getPlayers(code);
      const scores = getScores(code);
      const history = getHistory(code);
      const correctPlayers = [];
      const playerOutcomes = {};
      players.forEach((player) => {
        const submission = answers[player.id];
        if (!submission) return;
        const isCorrect = submission.choice === hostState.activeQuestion.correctIndex;
        if (!scores[player.id]) scores[player.id] = 0;
        if (isCorrect) {
          scores[player.id] += hostState.activeQuestion.value;
          submission.awarded = hostState.activeQuestion.value;
          correctPlayers.push(player.name);
        } else {
          submission.awarded = 0;
        }
        submission.correct = isCorrect;
        submission.questionId = hostState.activeQuestion.id;
        playerOutcomes[player.id] = {
          correct: isCorrect,
          awarded: submission.awarded,
          choice: submission.choice,
        };
      });
      setScores(code, scores);
      setCurrentAnswers(code, answers);
      history.push({
        questionId: hostState.activeQuestion.id,
        prompt: hostState.activeQuestion.prompt,
        correctIndex: hostState.activeQuestion.correctIndex,
        correctText: hostState.activeQuestion.options[hostState.activeQuestion.correctIndex],
        correctPlayers,
        mode: 'jeopardy',
        timestamp: Date.now(),
        value: hostState.activeQuestion.value,
        playerOutcomes,
      });
      setHistory(code, history);

      const currentState = hostState.activeQuestion;
      currentState.status = 'closed';
      currentState.closedAt = Date.now();
      writeCurrentQuestion(currentState);
      updateQuestionStage('finished', currentState);
      hostState.activeQuestion = null;
      renderScoreboard();
      renderHistory();
      renderMeta();
      
      // Auto-end game if max questions reached
      const maxQuestions = config.jeopardy?.maxQuestions || 15;
      if (history.length >= maxQuestions) {
        questionStageEl.innerHTML = `<div style="text-align:center; padding:24px;">
          <h2 style="margin-top:0;">🎉 Тоглоом дууссан!</h2>
          <p class="muted">Та ${maxQuestions} асуултын хамгийн ихдээ хүрлээ.</p>
          <p class="muted">Эцсийн байрлалыг харахын тулд онооны самбарыг шалгана уу.</p>
        </div>`;
        questionStageEl.classList.remove('active', 'finished');
        questionStageEl.classList.add('waiting');
      }
      revealClassicBtn.disabled = true;
      closeClassicBtn.disabled = true;
    };

    const attachJeopardyListeners = () => {
      const tiles = jeopardyBoardEl.querySelectorAll('.jeopardy-tile');
      tiles.forEach((tile) => {
        tile.addEventListener('click', () => {
          const colIdx = parseInt(tile.dataset.col, 10);
          const value = parseInt(tile.dataset.value, 10);
          if (!tile.classList.contains('used')) {
            startJeopardyTile(colIdx, value);
          }
        });
      });
    };

    renderMeta();
    renderScoreboard();
    renderHistory();
    showClassicControls();

    if (config.mode === 'jeopardy' && jeopardyBoardEl) {
      jeopardyBoardEl.innerHTML = buildJeopardyBoard(hostState.questionSet, hostState.usedJeopardyTiles);
      attachJeopardyListeners();
    }

    beginClassicBtn?.addEventListener('click', startClassicQuestion);
    revealClassicBtn?.addEventListener('click', () => {
      revealClassicAnswer();
    });
    closeClassicBtn?.addEventListener('click', () => {
      if (config.mode === 'classic') {
        finalizeClassicQuestion();
      } else {
        finalizeJeopardyQuestion();
      }
    });

    resetBtn?.addEventListener('click', () => {
      const confirmReset = confirm('Энэ өрөөний бүх оноо болон асуултын түүхийг дахин тохируулах уу?');
      if (!confirmReset) return;
      setScores(code, {});
      setHistory(code, []);
      hostState.currentClassicIndex = 0;
      hostState.usedJeopardyTiles.clear();
      if (beginClassicBtn) beginClassicBtn.disabled = false;
      if (config.mode === 'jeopardy' && jeopardyBoardEl) {
        jeopardyBoardEl.innerHTML = buildJeopardyBoard(hostState.questionSet, hostState.usedJeopardyTiles);
        attachJeopardyListeners();
      }
      updateQuestionStage('waiting');
      renderScoreboard();
      renderHistory();
      renderMeta();
    });

    clearAnswersBtn?.addEventListener('click', resetAnswers);

    window.addEventListener('storage', (event) => {
      if (event.key === STORAGE_PREFIX + 'room_players_' + code || event.key === STORAGE_PREFIX + 'room_scores_' + code) {
        renderScoreboard();
      }
      if (event.key === STORAGE_PREFIX + 'room_history_' + code) {
        renderHistory();
      }
      if (event.key === STORAGE_PREFIX + 'current_question_' + code) {
        const current = getCurrentQuestion(code);
        if (!current) {
          updateQuestionStage('waiting');
        }
      }
    });

    setInterval(renderScoreboard, 1200);
  }

  /** PLAYER LOGIC **/
  const playerStage = document.getElementById('player-stage');
  if (playerStage) {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const playerId = params.get('player');
    initPlayer(code, playerId);
  }

  function initPlayer(code, playerId) {
    const statusEl = document.getElementById('player-status');
    const questionEl = document.getElementById('player-question');
    const feedbackEl = document.getElementById('player-feedback');
    const scoreEl = document.getElementById('player-score');
    const historyEl = document.getElementById('player-history');

    if (!code || !playerId) {
      statusEl.innerHTML = '<h2>Өрөөний мэдээлэл дутуу</h2><p class="muted">Өрөөнд нэгдэх хуудсанд буцаж, дахин оролдоно уу.</p>';
      return;
    }

    const room = getRoomConfig(code);
    if (!room) {
      statusEl.innerHTML = '<h2>Өрөө олдсонгүй</h2><p class="muted">Багшаасаа шинэ код асууна уу.</p>';
      return;
    }

    const players = getPlayers(code);
    const player = players.find((p) => p.id === playerId);
    if (!player) {
      statusEl.innerHTML = '<h2>Тоглогч бүртгэгдээгүй</h2><p class="muted">Нэгдэх хуудсаас дахин өрөөнд нэгдэнэ үү.</p>';
      return;
    }

    document.title = `Player - ${player.name}`;

    let localState = {
      currentQuestionId: null,
      locked: false,
    };

    const renderWaiting = () => {
      statusEl.style.display = 'block';
      const history = getHistory(code);
      const maxQuestions = room.mode === 'classic' ? (room.classic?.maxQuestions || 10) : (room.jeopardy?.maxQuestions || 15);
      if (history.length >= maxQuestions) {
        statusEl.innerHTML = `<h2>🎉 Тоглоом дууссан!</h2><p class="muted">Тоглоом дууссан. Доорх эцсийн оноогоо шалгана уу!</p>`;
      } else {
        statusEl.innerHTML = `<h2>${room.roomName} хүлээж байна</h2><p class="muted">Бэлэн байгаарай, ${player.name}!`;
      }
      questionEl.style.display = 'none';
      feedbackEl.style.display = 'none';
      localState.currentQuestionId = null;
      localState.locked = false;
    };

    const handleAnswerClick = (optionIndex) => {
      if (localState.locked) return;
      const current = getCurrentQuestion(code);
      if (!current || current.status !== 'active') return;
      const answers = getCurrentAnswers(code);
      if (!answers[playerId]) {
        answers[playerId] = {
          choice: optionIndex,
          answeredAt: Date.now(),
        };
        setCurrentAnswers(code, answers);
      } else {
        answers[playerId].choice = optionIndex;
        answers[playerId].answeredAt = Date.now();
        setCurrentAnswers(code, answers);
      }
      const optionButtons = questionEl.querySelectorAll('.player-option');
      optionButtons.forEach((btn, idx) => {
        btn.classList.toggle('selected', idx === optionIndex);
      });
    };

    const renderQuestion = (question) => {
      statusEl.style.display = 'none';
      questionEl.style.display = 'grid';
      feedbackEl.style.display = 'none';
      localState.currentQuestionId = question.id;
      localState.locked = false;
      const optionsMarkup = question.options
        .map((opt, idx) => `<button class="player-option" type="button" data-index="${idx}">${idx + 1}. ${opt}</button>`)
        .join('');
      const timerMarkup = question.duration
        ? `<div class="player-timer" id="player-timer">${formatTime(question.duration)}</div>`
        : '';
      questionEl.innerHTML = `
        <header>
          <h2 style="margin-top:0;">${question.prompt}</h2>
        </header>
        ${timerMarkup}
        <div class="player-options">${optionsMarkup}</div>`;
      const optionButtons = questionEl.querySelectorAll('.player-option');
      optionButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.dataset.index, 10);
          handleAnswerClick(idx);
        });
      });
    };

    const renderFeedback = (question, submission) => {
      const history = getHistory(code) || [];
      const latest = history.slice().reverse().find((entry) => entry.questionId === question.id);
      const outcome = latest?.playerOutcomes ? latest.playerOutcomes[playerId] : null;
      const result = outcome || submission;
      if (!result) {
        feedbackEl.className = 'player-feedback wrong';
        feedbackEl.innerHTML = '<strong>Хариулт бүртгэгдээгүй.</strong><p class="muted">Та энэ асуултыг алдсан. Дараагийн асуултанд бэлэн байгаарай!</p>';
      } else if (result.correct) {
        feedbackEl.className = 'player-feedback correct';
        const points = result.awarded || (question.mode === 'classic' ? room.classic?.basePoints || 1000 : question.value || 0);
        feedbackEl.innerHTML = `<strong>Зөв!</strong><p class="muted">+${points} оноо олгосон.</p>`;
      } else {
        feedbackEl.className = 'player-feedback wrong';
        feedbackEl.innerHTML = `<strong>Тийм биш.</strong><p class="muted">Зөв хариулт: ${question.options[question.correctIndex]}</p>`;
      }
      feedbackEl.style.display = 'grid';
      if (latest) {
        const summary = document.createElement('div');
        summary.className = 'player-feedback-meta muted';
        summary.textContent = `Шилдэг тоглогчид: ${latest.correctPlayers.join(', ') || 'одоогоор хэн ч биш'}`;
        feedbackEl.appendChild(summary);
      }
    };

    const updateScoreAndHistory = () => {
      const scores = getScores(code);
      const currentScore = scores[playerId] || 0;
      scoreEl.textContent = `Оноо: ${currentScore}`;
      const history = getHistory(code) || [];
      historyEl.innerHTML = history
        .slice(-6)
        .reverse()
        .map((entry) => {
          const outcome = entry.playerOutcomes ? entry.playerOutcomes[playerId] : null;
          const icon = outcome ? (outcome.correct ? '✅' : '❌') : '•';
          const points = outcome ? ` (+${outcome.awarded || 0})` : '';
          return `<div>${icon} ${entry.prompt}${points}</div>`;
        })
        .join('');
    };

    const tick = () => {
      const question = getCurrentQuestion(code);
      const answers = getCurrentAnswers(code);
      const submission = answers[playerId];
      if (!question) {
        renderWaiting();
        updateScoreAndHistory();
        return;
      }

      if (question.status === 'active') {
        if (localState.currentQuestionId !== question.id) {
          renderQuestion(question);
        }
        if (question.duration) {
          const timerEl = document.getElementById('player-timer');
          if (timerEl) {
            const elapsed = (Date.now() - question.startedAt) / 1000;
            timerEl.textContent = formatTime(Math.max(0, question.duration - elapsed));
          }
        }
        if (submission) {
          const optionButtons = questionEl.querySelectorAll('.player-option');
          optionButtons.forEach((btn, idx) => {
            btn.classList.toggle('selected', idx === submission.choice);
          });
        }
      } else if (question.status === 'closed') {
        if (localState.currentQuestionId === question.id && !localState.locked) {
          const optionButtons = questionEl.querySelectorAll('.player-option');
          optionButtons.forEach((btn) => btn.classList.add('locked'));
          localState.locked = true;
          renderFeedback(question, submission);
          updateScoreAndHistory();
        } else if (localState.currentQuestionId !== question.id) {
          renderQuestion(question);
          localState.locked = true;
          renderFeedback(question, submission);
        }
      } else {
        renderWaiting();
      }
    };

    renderWaiting();
    updateScoreAndHistory();

    setInterval(tick, 600);
    window.addEventListener('storage', (event) => {
      if (event.key === STORAGE_PREFIX + 'current_question_' + code || event.key === STORAGE_PREFIX + 'current_answers_' + code || event.key === STORAGE_PREFIX + 'room_scores_' + code) {
        tick();
      }
    });
  }
})();


