// Minimal front-end logic for demo room creation
(function () {
  const form = document.getElementById('create-room-form');
  const modeSelect = document.getElementById('mode');
  const classicBox = document.getElementById('classic-settings');
  const jeopardyBox = document.getElementById('jeopardy-settings');

  if (modeSelect) {
    modeSelect.addEventListener('change', () => {
      const isJeopardy = modeSelect.value === 'jeopardy';
      classicBox.style.display = isJeopardy ? 'none' : 'block';
      jeopardyBox.style.display = isJeopardy ? 'block' : 'none';
    });
  }

  const saveRoomConfig = (config) => {
    let rooms = {};
    try {
      rooms = JSON.parse(localStorage.getItem('kahoolite_rooms') || '{}');
    } catch {}
    rooms[config.code] = config;
    try {
      localStorage.setItem('kahoolite_rooms', JSON.stringify(rooms));
      localStorage.setItem('kahoolite_last_room', JSON.stringify(config));
      localStorage.setItem('kahoolite_active_room', config.code);
    } catch (err) {
      console.warn('Unable to cache room config', err);
    }
  };

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const roomName = document.getElementById('room-name').value.trim();
      const topic = document.getElementById('room-topic').value.trim();
      const capacity = parseInt(document.getElementById('room-capacity').value, 10);
      const mode = document.getElementById('mode').value;

      const roomCode = String(Math.floor(1000 + Math.random() * 9000));

      const config = {
        code: roomCode,
        roomName,
        topic,
        capacity,
        mode,
        createdAt: new Date().toISOString(),
      };

      if (mode === 'classic') {
        const questionTime = parseInt(document.getElementById('question-time').value, 10);
        const basePoints = parseInt(document.getElementById('base-points').value, 10);
        const maxQuestions = parseInt(document.getElementById('max-questions').value, 10);
        config.classic = { questionTime, basePoints, maxQuestions, scoring: 'speed_multiplier' };
      } else if (mode === 'jeopardy') {
        const cols = parseInt(document.getElementById('jeopardy-grid').value, 10);
        const maxQuestions = parseInt(document.getElementById('max-questions-jeopardy').value, 10);
        config.jeopardy = { columns: cols, maxQuestions, difficulties: [20, 40, 60, 80, 100] };
      }

      saveRoomConfig(config);

      window.location.href = 'room.html?code=' + encodeURIComponent(roomCode);
    });
  }

  // Room page rendering
  const roomInfo = document.getElementById('room-info');
  const playerList = document.getElementById('room-players');
  const startGameBtn = document.getElementById('start-game-btn');
  if (roomInfo) {
    const params = new URLSearchParams(window.location.search);
    const codeParam = params.get('code');
    let rooms = {};
    try { rooms = JSON.parse(localStorage.getItem('kahoolite_rooms') || '{}'); } catch {}
    let cfg = null;
    if (codeParam && rooms[codeParam]) {
      cfg = rooms[codeParam];
      localStorage.setItem('kahoolite_active_room', codeParam);
    } else {
      try { cfg = JSON.parse(localStorage.getItem('kahoolite_last_room') || 'null'); } catch {}
    }

    if (!cfg) {
      roomInfo.innerHTML = '<p class="muted">Өрөө олдсонгүй. Эхлээд өрөө үүсгэнэ үү.</p>';
      if (playerList) playerList.innerHTML = '';
      return;
    }

    const topicMap = {
      'Mathematics': 'Математик',
      'Science': 'Шинжлэх ухаан',
      'History': 'Түүх',
      'Languages': 'Хэл',
      'Geography': 'Газарзүй',
      'Technology': 'Технологи'
    };

    const lines = [];
    lines.push('<strong>Өрөөний код:</strong> ' + cfg.code);
    lines.push('<strong>Нэр:</strong> ' + cfg.roomName);
    lines.push('<strong>Сэдэв:</strong> ' + (topicMap[cfg.topic] || cfg.topic));
    lines.push('<strong>Хүчин чадал:</strong> ' + cfg.capacity);
    lines.push('<strong>Горим:</strong> ' + (cfg.mode === 'classic' ? 'Сонгодог (Kahoot хэв)' : 'Жеопарди лаборатори'));

    if (cfg.mode === 'classic' && cfg.classic) {
      lines.push('<strong>Асуулт/цаг:</strong> ' + cfg.classic.questionTime + 'с');
      lines.push('<strong>Үндсэн оноо:</strong> ' + cfg.classic.basePoints);
      lines.push('<strong>Оноо:</strong> хурдны үржүүлэгч (хурдан = илүү)');
    }
    if (cfg.mode === 'jeopardy' && cfg.jeopardy) {
      lines.push('<strong>Самбарын багана:</strong> ' + cfg.jeopardy.columns);
      lines.push('<strong>Хүндрэл:</strong> ' + cfg.jeopardy.difficulties.join(', '));
    }

    roomInfo.innerHTML = '<div class="grid-2">\n  <div class="card panel">' + lines.map(l => '<p>' + l + '</p>').join('') + '</div>\n  <div class="card panel">\n    <p class="muted">Энэ кодыг сурагчдад хуваалцаж, тэд Өрөөнд нэгдэх хуудсаас нэгдэх боломжтой.</p>\n    <div class="spacer"></div>\n    <a class="btn" href="student-dashboard.html">Сурагчийн самбар руу очих</a>\n    <a class="btn secondary" href="join-room.html">Өрөөнд нэгдэх нээх</a>\n  </div>\n</div>';

    const playersKey = 'kahoolite_room_players_' + cfg.code;
    const scoresKey = 'kahoolite_room_scores_' + cfg.code;

    const renderPlayers = () => {
      if (!playerList) return;
      let players = [];
      try { players = JSON.parse(localStorage.getItem(playersKey) || '[]'); } catch {}
      let scores = {};
      try { scores = JSON.parse(localStorage.getItem(scoresKey) || '{}'); } catch {}
      if (!players.length) {
        playerList.innerHTML = '<p class="muted">Хараахан сурагчид нэгдээгүй байна. Тэднээс өрөөний код ' + cfg.code + ' оруулахыг хүснэ үү.</p>';
        return;
      }
      playerList.innerHTML = '<ul class="room-player-list">' + players.map((p) => {
        const score = scores[p.id] || 0;
        return '<li><span>' + p.name + '</span><span class="muted">Оноо: ' + score + '</span></li>';
      }).join('') + '</ul>';
    };

    renderPlayers();

    window.addEventListener('storage', (event) => {
      if (event.key === playersKey || event.key === scoresKey) {
        renderPlayers();
      }
    });

    if (startGameBtn) {
      startGameBtn.href = 'play.html?code=' + encodeURIComponent(cfg.code);
    }
  }

  // Join page scoring info
  const scoringInfo = document.getElementById('scoring-info');
  if (scoringInfo) {
    let cfg = null;
    const params = new URLSearchParams(window.location.search);
    const codeParam = params.get('code');
    let rooms = {};
    try { rooms = JSON.parse(localStorage.getItem('kahoolite_rooms') || '{}'); } catch {}
    if (codeParam && rooms[codeParam]) {
      cfg = rooms[codeParam];
    }
    if (!cfg) {
      try { cfg = JSON.parse(localStorage.getItem('kahoolite_last_room') || 'null'); } catch {}
    }
    if (!cfg) {
      scoringInfo.innerHTML = '<p class="muted">Оноо нь өрөөний горимоос хамаарна. Дэлгэрэнгүй мэдээллийг багшаасаа асууна уу.</p>';
    } else if (cfg.mode === 'classic') {
      scoringInfo.innerHTML = '<p>Сонгодог горим: Зөв хариу нь хурдны үржүүлэгчтэй үндсэн оноо өгнө. Хурдан хариу илүү оноо авна.</p>';
    } else {
      scoringInfo.innerHTML = '<p>Жеопарди горим: Асуултууд хүндрэлээс хамаарч 20, 40, 60, 80, эсвэл 100 оноотой. Илүү хүндрэл = илүү оноо.</p>';
    }
  }

  // Join room handling
  const joinForm = document.getElementById('join-room-form');
  if (joinForm) {
    const statusEl = document.getElementById('join-status');
    joinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const codeInput = document.getElementById('room-code');
      const nicknameInput = document.getElementById('nickname');
      const code = codeInput.value.trim();
      const nickname = nicknameInput.value.trim();

      if (!code || !nickname) {
        if (statusEl) statusEl.textContent = 'Өрөөний код болон хоч нэрийг оруулна уу.';
        return;
      }

      let rooms = {};
      try { rooms = JSON.parse(localStorage.getItem('kahoolite_rooms') || '{}'); } catch {}
      const room = rooms[code];
      if (!room) {
        if (statusEl) statusEl.textContent = 'Өрөө олдсонгүй. Кодыг дахин шалгана уу эсвэл багшаасаа асууна уу.';
        return;
      }

      const playersKey = 'kahoolite_room_players_' + code;
      let players = [];
      try { players = JSON.parse(localStorage.getItem(playersKey) || '[]'); } catch {}

      if (players.find((p) => p.name.toLowerCase() === nickname.toLowerCase())) {
        if (statusEl) statusEl.textContent = 'Энэ хоч нэр энэ өрөөнд ашиглагдаж байна. Өөр сонгоно уу.';
        return;
      }

      const playerId = 'P' + Date.now();
      const player = { id: playerId, name: nickname, joinedAt: Date.now() };
      players.push(player);
      try {
        localStorage.setItem(playersKey, JSON.stringify(players));
        const scoresKey = 'kahoolite_room_scores_' + code;
        let scores = {};
        try { scores = JSON.parse(localStorage.getItem(scoresKey) || '{}'); } catch {}
        scores[playerId] = 0;
        localStorage.setItem(scoresKey, JSON.stringify(scores));
        localStorage.setItem('kahoolite_player_profile', JSON.stringify({ code, playerId }));
      } catch (err) {
        if (statusEl) statusEl.textContent = 'Өрөөнд нэгдэж чадсангүй (хадгалах орон дутсан).';
        return;
      }

      window.location.href = 'player.html?code=' + encodeURIComponent(code) + '&player=' + encodeURIComponent(playerId);
    });
  }

  // Topics page dynamic content
  const topicsHero = document.getElementById('topic-hero');
  const topicButtons = document.querySelectorAll('.topic-link');
  if (topicsHero && topicButtons.length) {
    const topicData = {
      math: {
        tag: 'Үндсэн',
        title: 'Товч тайлбар',
        summary: 'Сурагчид тооцоолол болон үзэл баримтлалын тайлбар хооронд шилжихийн тулд үндсэн ур чадвар болон хэрэглээний үндэслэлийг хослуул.',
        focus: [
          'Алгебрийн илэрхийлэл, факторинг ба тэгш бус байдал',
          'Бодит амьдралын нөхцөл дэх геометр (талбай, эзэлхүүн, ижил төстэй байдал)',
          'Функцууд, графикийн тайлбар, өөрчлөлтийн хурд',
          "Магадлалын хувилбарууд ба статистикийн үгсийн сан"
        ],
        ideas: [
          "Сонгодог горимд график үзүүлээд налуу/тасралтыг асуу",
          "Эрсдэл: олон үе шаттай үгийн асуудлын үнэ цэнийг нэмэгдүүлэх",
          'Хурдан арилгахад зориулсан оюун ухааны математикийн аянга',
          "Богино хувилбарын тайлбартай томьёог тааруулах"
        ],
        sample: '“Шугаман (2, 3) -ийг дайран өнгөрөх ба налуу нь -2 байна. Түүний y хөндлөн огтлолцол гэж юу вэ?”',
        tip: 'Сонгодог тоглоомын хурдан сэтгэцийн математикийг урамшуулахын тулд аянгын тойрог ашиглах; Jeopardy сэтгүүлд "Сорилттой асуудлууд" гэсэн буланг зориул.'
      },
      science: {
        tag: 'Үндсэн',
        title: 'Товч тайлбар',
        summary: 'Сурагчид тооцоолол болон үзэл баримтлалын тайлбар хооронд шилжихийн тулд үндсэн ур чадвар болон хэрэглээний үндэслэлийг хослуул.',
        focus: [
          'Алгебрийн илэрхийлэл, факторинг ба тэгш бус байдал',
          'Бодит амьдралын нөхцөл дэх геометр (талбай, эзэлхүүн, ижил төстэй байдал)',
          'Функцууд, графикийн тайлбар, өөрчлөлтийн хурд',
          "Магадлалын хувилбарууд ба статистикийн үгсийн сан"
        ],
        ideas: [
          "Сонгодог горимд график үзүүлээд налуу/тасралтыг асуу",
          "Эрсдэл: олон үе шаттай үгийн асуудлын үнэ цэнийг нэмэгдүүлэх",
          'Хурдан арилгахад зориулсан оюун ухааны математикийн аянга',
          "Богино хувилбарын тайлбартай томьёог тааруулах"
        ],
        sample: '“Шугаман (2, 3) -ийг дайран өнгөрөх ба налуу нь -2 байна. Түүний y хөндлөн огтлолцол гэж юу вэ?”',
        tip: 'Сонгодог тоглоомын хурдан сэтгэцийн математикийг урамшуулахын тулд аянгын тойрог ашиглах; Jeopardy сэтгүүлд "Сорилттой асуудлууд" гэсэн буланг зориул.'
      },
      history: {
        tag: 'Үндсэн',
        title: 'Товч тайлбар',
        summary: 'Сурагчид тооцоолол болон үзэл баримтлалын тайлбар хооронд шилжихийн тулд үндсэн ур чадвар болон хэрэглээний үндэслэлийг хослуул.',
        focus: [
          'Алгебрийн илэрхийлэл, факторинг ба тэгш бус байдал',
          'Бодит амьдралын нөхцөл дэх геометр (талбай, эзэлхүүн, ижил төстэй байдал)',
          'Функцууд, графикийн тайлбар, өөрчлөлтийн хурд',
          "Магадлалын хувилбарууд ба статистикийн үгсийн сан"
        ],
        ideas: [
          "Сонгодог горимд график үзүүлээд налуу/тасралтыг асуу",
          "Эрсдэл: олон үе шаттай үгийн асуудлын үнэ цэнийг нэмэгдүүлэх",
          'Хурдан арилгахад зориулсан оюун ухааны математикийн аянга',
          "Богино хувилбарын тайлбартай томьёог тааруулах"
        ],
        sample: '“Шугаман (2, 3) -ийг дайран өнгөрөх ба налуу нь -2 байна. Түүний y хөндлөн огтлолцол гэж юу вэ?”',
        tip: 'Сонгодог тоглоомын хурдан сэтгэцийн математикийг урамшуулахын тулд аянгын тойрог ашиглах; Jeopardy сэтгүүлд "Сорилттой асуудлууд" гэсэн буланг зориул.'
      },
      languages: {
        tag: 'Үндсэн',
        title: 'Товч тайлбар',
        summary: 'Сурагчид тооцоолол болон үзэл баримтлалын тайлбар хооронд шилжихийн тулд үндсэн ур чадвар болон хэрэглээний үндэслэлийг хослуул.',
        focus: [
          'Алгебрийн илэрхийлэл, факторинг ба тэгш бус байдал',
          'Бодит амьдралын нөхцөл дэх геометр (талбай, эзэлхүүн, ижил төстэй байдал)',
          'Функцууд, графикийн тайлбар, өөрчлөлтийн хурд',
          "Магадлалын хувилбарууд ба статистикийн үгсийн сан"
        ],
        ideas: [
          "Сонгодог горимд график үзүүлээд налуу/тасралтыг асуу",
          "Эрсдэл: олон үе шаттай үгийн асуудлын үнэ цэнийг нэмэгдүүлэх",
          'Хурдан арилгахад зориулсан оюун ухааны математикийн аянга',
          "Богино хувилбарын тайлбартай томьёог тааруулах"
        ],
        sample: '“Шугаман (2, 3) -ийг дайран өнгөрөх ба налуу нь -2 байна. Түүний y хөндлөн огтлолцол гэж юу вэ?”',
        tip: 'Сонгодог тоглоомын хурдан сэтгэцийн математикийг урамшуулахын тулд аянгын тойрог ашиглах; Jeopardy сэтгүүлд "Сорилттой асуудлууд" гэсэн буланг зориул.'
      },
      geography: {
        tag: 'Үндсэн',
        title: 'Товч тайлбар',
        summary: 'Сурагчид тооцоолол болон үзэл баримтлалын тайлбар хооронд шилжихийн тулд үндсэн ур чадвар болон хэрэглээний үндэслэлийг хослуул.',
        focus: [
          'Алгебрийн илэрхийлэл, факторинг ба тэгш бус байдал',
          'Бодит амьдралын нөхцөл дэх геометр (талбай, эзэлхүүн, ижил төстэй байдал)',
          'Функцууд, графикийн тайлбар, өөрчлөлтийн хурд',
          "Магадлалын хувилбарууд ба статистикийн үгсийн сан"
        ],
        ideas: [
          "Сонгодог горимд график үзүүлээд налуу/тасралтыг асуу",
          "Эрсдэл: олон үе шаттай үгийн асуудлын үнэ цэнийг нэмэгдүүлэх",
          'Хурдан арилгахад зориулсан оюун ухааны математикийн аянга',
          "Богино хувилбарын тайлбартай томьёог тааруулах"
        ],
        sample: '“Шугаман (2, 3) -ийг дайран өнгөрөх ба налуу нь -2 байна. Түүний y хөндлөн огтлолцол гэж юу вэ?”',
        tip: 'Сонгодог тоглоомын хурдан сэтгэцийн математикийг урамшуулахын тулд аянгын тойрог ашиглах; Jeopardy сэтгүүлд "Сорилттой асуудлууд" гэсэн буланг зориул.'
      },
      technology: {
        tag: 'Үндсэн',
        title: 'Товч тайлбар',
        summary: 'Сурагчид тооцоолол болон үзэл баримтлалын тайлбар хооронд шилжихийн тулд үндсэн ур чадвар болон хэрэглээний үндэслэлийг хослуул.',
        focus: [
          'Алгебрийн илэрхийлэл, факторинг ба тэгш бус байдал',
          'Бодит амьдралын нөхцөл дэх геометр (талбай, эзэлхүүн, ижил төстэй байдал)',
          'Функцууд, графикийн тайлбар, өөрчлөлтийн хурд',
          "Магадлалын хувилбарууд ба статистикийн үгсийн сан"
        ],
        ideas: [
          "Сонгодог горимд график үзүүлээд налуу/тасралтыг асуу",
          "Эрсдэл: олон үе шаттай үгийн асуудлын үнэ цэнийг нэмэгдүүлэх",
          'Хурдан арилгахад зориулсан оюун ухааны математикийн аянга',
          "Богино хувилбарын тайлбартай томьёог тааруулах"
        ],
        sample: '“Шугаман (2, 3) -ийг дайран өнгөрөх ба налуу нь -2 байна. Түүний y хөндлөн огтлолцол гэж юу вэ?”',
        tip: 'Сонгодог тоглоомын хурдан сэтгэцийн математикийг урамшуулахын тулд аянгын тойрог ашиглах; Jeopardy сэтгүүлд "Сорилттой асуудлууд" гэсэн буланг зориул.'
      }
    };

    const renderTopic = (topicId) => {
      const topic = topicData[topicId];
      if (!topic) {
        topicsHero.innerHTML = '<p class="muted">Topic data not available.</p>';
        return;
      }

      topicsHero.innerHTML = `
        <header class="topics-hero-head">
          <span class="topic-tag">${topic.tag}</span>
          <h2>${topic.title}</h2>
          <p class="muted">${topic.summary}</p>
        </header>
        <div class="topics-hero-grid">
          <div class="card panel">
            <strong>Анхаарах хэсэг</strong>
            <ul class="topic-list">${topic.focus.map((item) => `<li>${item}</li>`).join('')}</ul>
          </div>
          <div class="card panel">
            <strong>Асуултын санаа</strong>
            <ul class="topic-list">${topic.ideas.map((item) => `<li>${item}</li>`).join('')}</ul>
          </div>
          <div class="card panel">
            <strong>Жишээ</strong>
            <p class="sample-question">${topic.sample}</p>
          </div>
          <div class="card panel topics-callout">
            <strong>Санамж</strong>
            <p class="muted" style="margin-top:10px;">${topic.tip}</p>
          </div>
        </div>`;
    };

    topicButtons.forEach((btn) => {
      btn.setAttribute('aria-selected', btn.classList.contains('active') ? 'true' : 'false');
      btn.setAttribute('role', 'tab');
      btn.addEventListener('click', () => {
        topicButtons.forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        renderTopic(btn.dataset.topic);
      });
    });

    renderTopic(document.querySelector('.topic-link.active').dataset.topic);
  }

  // Teacher dashboard recent games (demo data)
  const recentGamesContainer = document.getElementById('recent-games');
  if (recentGamesContainer) {
    const refreshButton = document.getElementById('refresh-games');

    const sampleGames = [
      {
        id: 'ALG-4821',
        title: 'Эрх Зүй 10-р Анги',
        topic: 'Үндсэн',
        mode: 'classic',
        date: '11 6, 2025',
        players: 24,
        avgCorrect: 82,
        topStreak: '7 ',
        summary: 'Налуу, факторинг болон квадрат тодорхойлоход анхаарлаа хандуулдаг, хурдан хэмнэлтэй сонгодог горим. Оюутнууд өнгөрсөн долоо хоногийнхоос 9%-иар сайжирсан.',
        leaderboard: [
          { name: 'Mila Chen', score: 9870, accuracy: 95, streak: '7', details: null },
          { name: 'Diego Ortiz', score: 9230, accuracy: 90, streak: '5', details: ['Факторингын сөрөг коэффициентүүдийг хянан үзэх', 'Орой хэлбэрийн хөрвүүлэлтийг тодруулах'] },
          { name: 'Priya Singh', score: 8840, accuracy: 88, streak: '4', details: ['Хүснэгтээс налууг тодорхойлох дасгал хийх', 'Дөрвөлжинг дуусгахыг дахин харах'] },
          { name: 'Jonas Becker', score: 8420, accuracy: 80, streak: '3', details: ['Хүснэгтээс налууг тодорхойлох дасгал хийх', 'Дөрвөлжинг дуусгахыг дахин харах'] }
        ]
      },
      {
        id: 'SCI-3190',
        title: 'Эрх Зүй 10-р Анги',
        topic: 'Үндсэн',
        mode: 'classic',
        date: '11 6, 2025',
        players: 24,
        avgCorrect: 82,
        topStreak: '7 ',
        summary: 'Налуу, факторинг болон квадрат тодорхойлоход анхаарлаа хандуулдаг, хурдан хэмнэлтэй сонгодог горим. Оюутнууд өнгөрсөн долоо хоногийнхоос 9%-иар сайжирсан.',
        leaderboard: [
          { name: 'Mila Chen', score: 9870, accuracy: 95, streak: '7', details: null },
          { name: 'Diego Ortiz', score: 9230, accuracy: 90, streak: '5', details: ['Факторингын сөрөг коэффициентүүдийг хянан үзэх', 'Орой хэлбэрийн хөрвүүлэлтийг тодруулах'] },
          { name: 'Priya Singh', score: 8840, accuracy: 88, streak: '4', details: ['Хүснэгтээс налууг тодорхойлох дасгал хийх', 'Дөрвөлжинг дуусгахыг дахин харах'] },
          { name: 'Jonas Becker', score: 8420, accuracy: 80, streak: '3', details: ['Хүснэгтээс налууг тодорхойлох дасгал хийх', 'Дөрвөлжинг дуусгахыг дахин харах'] }
        ]
      },
      {
        id: 'HIS-2088',
        title: 'Эрх Зүй 10-р Анги',
        topic: 'Үндсэн',
        mode: 'classic',
        date: '11 6, 2025',
        players: 24,
        avgCorrect: 82,
        topStreak: '7 ',
        summary: 'Налуу, факторинг болон квадрат тодорхойлоход анхаарлаа хандуулдаг, хурдан хэмнэлтэй сонгодог горим. Оюутнууд өнгөрсөн долоо хоногийнхоос 9%-иар сайжирсан.',
        leaderboard: [
          { name: 'Mila Chen', score: 9870, accuracy: 95, streak: '7', details: null },
          { name: 'Diego Ortiz', score: 9230, accuracy: 90, streak: '5', details: ['Факторингын сөрөг коэффициентүүдийг хянан үзэх', 'Орой хэлбэрийн хөрвүүлэлтийг тодруулах'] },
          { name: 'Priya Singh', score: 8840, accuracy: 88, streak: '4', details: ['Хүснэгтээс налууг тодорхойлох дасгал хийх', 'Дөрвөлжинг дуусгахыг дахин харах'] },
          { name: 'Jonas Becker', score: 8420, accuracy: 80, streak: '3', details: ['Хүснэгтээс налууг тодорхойлох дасгал хийх', 'Дөрвөлжинг дуусгахыг дахин харах'] }
        ]
      }
    ];

    const formatMode = (mode) => (mode === 'classic' ? 'Сонгодог (Kahoot хэв)' : 'Жеопарди');

    const renderGames = () => {
      recentGamesContainer.innerHTML = sampleGames
        .map((game) => {
          const rows = game.leaderboard
            .map((player, index) => `
              <tr>
                <td>${index + 1}</td>
                <td>${player.name}</td>
                <td>${player.score}</td>
                <td>${player.accuracy}%</td>
                <td>${player.streak}</td>
                <td class="scoreboard-actions">
                  ${player.details && player.details.length
                    ? `<button type="button" class="toggle-details" data-player="${game.id}-${index}">Дэлгэрэнгүй харуулах</button>`
                    : '<span class="muted">—</span>'}
                </td>
              </tr>`)
            .join('');

          const detailPanels = game.leaderboard
            .map((player, index) => {
              if (!player.details || !player.details.length) {
                return '';
              }
              return `
                <div class="details-panel" id="details-${game.id}-${index}">
                  <strong>${player.name} дахин үзэх боломжтой:</strong>
                  <ul>
                    ${player.details.map((item) => `<li>${item}</li>`).join('')}
                  </ul>
                </div>`;
            })
            .join('');

          return `
            <article class="game-card card panel" data-game="${game.id}">
              <header class="game-header">
                <div class="game-title">
                  <h4 style="margin:0;">${game.title}</h4>
                  <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <span class="chip">${game.topic}</span>
                    <span class="chip">${formatMode(game.mode)}</span>
                    <span class="muted" style="font-size:13px;">${game.date}</span>
                  </div>
                </div>
              </header>
              <div class="game-stats">
                <div class="stat-block">
                  <span class="muted">Дундаж нарийвчлал</span>
                  <strong>${game.avgCorrect}%</strong>
                </div>
                <div class="stat-block">
                  <span class="muted">Тоглогчид</span>
                  <strong>${game.players}</strong>
                </div>
                <div class="stat-block">
                  <span class="muted">Шилдэг дараалал</span>
                  <strong>${game.topStreak}</strong>
                </div>
              </div>
              <p class="muted" style="margin:0;">${game.summary}</p>
              <div class="scoreboard">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Тоглогч</th>
                      <th>Оноо</th>
                      <th>Нарийвчлал</th>
                      <th>Дараалал</th>
                      <th>Дэлгэрэнгүй</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${rows}
                  </tbody>
                </table>
              </div>
              <div class="player-detail-panels">
                ${detailPanels || ''}
              </div>
            </article>`;
        })
        .join('');

      const detailButtons = recentGamesContainer.querySelectorAll('.toggle-details');
      detailButtons.forEach((button) => {
        button.addEventListener('click', () => {
          const target = button.dataset.player;
          const panel = document.getElementById(`details-${target}`);
          if (!panel) return;
          const isActive = panel.classList.toggle('active');
          button.textContent = isActive ? 'Дэлгэрэнгүй нуух' : 'Дэлгэрэнгүй харуулах';
        });
      });
    };

    const simulateRefresh = () => {
      recentGamesContainer.innerHTML = `
        <div class="card panel" style="background: rgba(255,255,255,.02); border-style: dashed;">
          <strong>Мэдээлэл шинэчлэж байна…</strong>
          <p class="muted" style="margin-top:8px;">Сүүлийн онооны самбарын мэдээлэл татаж байна.</p>
        </div>`;
      setTimeout(renderGames, 400);
    };

    if (refreshButton) {
      refreshButton.addEventListener('click', simulateRefresh);
    }

    setTimeout(renderGames, 250);
  }
})();


