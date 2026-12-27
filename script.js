const games = [
  {
    id: 1,
    title: "Super Mario Bros.",
    imageUrl: "images/super-mario-bros.png",
    route: "game-o-nes-smb",
    category: "Nintendo Entertainment System",
    core: "nes",
    accept: ".nes,.zip",
    romUrl: "games/Super%20Mario%20Bros.%20.nes",
    rating: 5.0,
    players: "ROM",
    theme: "emulator-nes",
    description: "Super Mario Bros.（NES）。直接載入初代瑪利歐，或選擇其他授權 NES ROM。",
  },
  {
    id: 2,
    title: "Super Mario Bros. 3",
    imageUrl: "images/super-mario-bros-3.png",
    route: "game-o-nes-smb3",
    category: "Nintendo Entertainment System",
    core: "nes",
    accept: ".nes,.zip",
    romUrl: "games/Super%20Mario%20Bros.%203%20(USA)%20(Rev%201).nes",
    rating: 5.0,
    players: "ROM",
    theme: "emulator-nes",
    description: "Super Mario Bros. 3（NES）。載入原始遊戲或選擇其他授權 NES ROM。",
  },
  {
    id: 3,
    title: "Super Mario Bros. 2",
    imageUrl: "images/super-mario-bros-2.png",
    route: "game-o-nes-smb2",
    category: "Nintendo Entertainment System",
    core: "nes",
    accept: ".nes,.zip",
    romUrl: "games/Super%20Mario%20Bros.%202%20(USA)%20(Rev%201).nes",
    rating: 4.5,
    players: "ROM",
    theme: "emulator-nes",
    description: "Super Mario Bros. 2（NES）。載入原始遊戲或選擇其他授權 NES ROM。",
  },
  {
    id: 4,
    title: "Super Mario All-Stars",
    imageUrl: "images/super-mario-all-stars.png",
    route: "game-o-sfc-smas",
    category: "Super Famicom / Super Nintendo",
    core: "snes",
    accept: ".sfc,.smc,.zip",
    romUrl: "games/Super%20Mario%20All-Stars%20(USA).sfc",
    rating: 4.0,
    players: "ROM",
    theme: "emulator-sfc",
    description: "Super Mario All-Stars（SFC）。載入原始遊戲或選擇其他授權 SFC ROM。",
  },
  {
    id: 5,
    title: "Super Mario World",
    imageUrl: "images/super-mario-world.png",
    route: "game-o-sfc-smw",
    category: "Super Famicom / Super Nintendo",
    core: "snes",
    accept: ".sfc,.smc,.zip",
    romUrl: "games/Super%20Mario%20World%20(USA).sfc",
    rating: 4.5,
    players: "ROM",
    theme: "emulator-sfc",
    description: "Super Mario World（SFC）。載入原始遊戲或選擇其他授權 SFC ROM。",
  },
  {
    id: 6,
    title: "Mario Bros.",
    imageUrl: "images/mario-bros.png",
    route: "game-o-mario-bros",
    category: "Nintendo Entertainment System",
    core: "nes",
    accept: ".nes,.zip",
    romUrl: "games/Mario%20Bros.%20(USA).nes",
    rating: 4.0,
    players: "ROM",
    theme: "emulator-nes",
    description: "Mario Bros.（NES）。載入原始遊戲或選擇其他授權 NES ROM。",
  }

];

const gameGrid = document.querySelector("#gameGrid");
const emptyState = document.querySelector("#emptyState");
const searchInput = document.querySelector("#searchInput");
const categories = document.querySelector("#categories");
const favoriteCount = document.querySelector("#favoriteCount");
const modal = document.querySelector("#gameModal");
const toast = document.querySelector("#toast");

let activeCategory = "全部";
let showFavorites = false;
let favorites = new Set(JSON.parse(localStorage.getItem("pixel-party-favorites") || "[]"));
let toastTimer;
let activeGameLoop = null;
let pressedKeys = new Set();
let selectedRomUrl = null;
let routeGeneration = 0;

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

function renderGames() {
  const query = searchInput.value.trim().toLowerCase();
  const visibleGames = games.filter((game) => {
    const matchesCategory = activeCategory === "全部" || game.category === activeCategory;
    const matchesSearch = game.title.toLowerCase().includes(query);
    const matchesFavorite = !showFavorites || favorites.has(game.id);
    return matchesCategory && matchesSearch && matchesFavorite;
  });

  gameGrid.innerHTML = visibleGames
    .map(
      (game) => `
        <article class="game-card" data-id="${game.id}" tabindex="0" aria-label="開啟 ${escapeHtml(game.title)}">
          <div class="game-preview preview-${game.theme}">
            <span class="preview-badge">${escapeHtml(game.category)}</span>
            ${game.imageUrl
              ? `<div class="cover-fallback" hidden><div class="pixel-character" aria-hidden="true"></div></div><img class="game-cover" src="${escapeHtml(game.imageUrl)}" alt="${escapeHtml(game.title)}封面" onerror="this.hidden=true; this.previousElementSibling.hidden=false" />`
              : '<div class="pixel-character" aria-hidden="true"></div>'}
            <button class="favorite-button ${favorites.has(game.id) ? "saved" : ""}" type="button"
              data-favorite="${game.id}" aria-label="${favorites.has(game.id) ? "取消收藏" : "加入收藏"}"
              aria-pressed="${favorites.has(game.id)}">♥</button>
          </div>
          <div class="game-info">
            <div class="game-title-row">
              <h3>${escapeHtml(game.title)}</h3>
              <span class="game-meta"><span class="star">★</span>${game.rating}</span>
            </div>
          </div>
        </article>
      `,
    )
    .join("");

  emptyState.hidden = visibleGames.length > 0;
  favoriteCount.textContent = favorites.size;
}

function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("show");
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
}

function openRoute(game) {
  navigateRoute(`game-${game.route.replace(/^game-/, "")}`);
}

function navigateRoute(route) {
  stopGame();
  const hash = route === "home" ? "#home" : `#${route}`;
  if (location.hash === hash) {
    location.reload();
    return;
  }
  location.replace(hash);
  location.reload();
}

function renderGameRoute() {
  const rawHash = location.hash.slice(1);
  if (!rawHash) {
    history.replaceState(null, "", "#home");
  }

  routeGeneration += 1;
  let currentGeneration = routeGeneration;
  const hash = location.hash.slice(1) || "home";
  if (hash === "home" || !hash.startsWith("game-")) {
    stopGame();
    document.body.classList.remove("game-active");
    document.querySelector(".topbar")?.removeAttribute("hidden");
    document.querySelector(".stars")?.removeAttribute("hidden");
    document.querySelector("main")?.removeAttribute("hidden");
    document.querySelector(".game-route")?.remove();
    if (modal.open) modal.close();
    return;
  }

  const game = games.find((item) => hash === `game-${item.route.replace(/^game-/, "")}`);
  if (!game) {
    stopGame();
    navigateRoute("home");
    document.querySelector(".topbar")?.removeAttribute("hidden");
    document.querySelector(".stars")?.removeAttribute("hidden");
    document.querySelector("main")?.removeAttribute("hidden");
    document.querySelector(".game-route")?.remove();
    return;
  }

  stopGame();
  currentGeneration = routeGeneration;
  document.body.classList.add("game-active");

  const topbar = document.querySelector(".topbar");
  if (topbar) topbar.hidden = true;
  document.querySelector(".stars")?.setAttribute("hidden", "");
  document.querySelector("main").hidden = true;
  if (modal.open) modal.close();

  let routeShell = document.querySelector(".game-route");
  if (!routeShell) {
    routeShell = document.createElement("div");
    routeShell.className = "game-route";
    document.body.appendChild(routeShell);
  }

  routeShell.innerHTML = `
    <header class="game-route-header">
      <button class="game-route-back" type="button" id="routeBack">← 遊戲庫</button>
      <strong>${escapeHtml(game.title)}</strong>
      <span>${escapeHtml(game.category)}</span>
    </header>
    <main class="game-route-stage">
      <div class="rom-picker" id="romPicker">
        <div class="rom-picker-icon" aria-hidden="true">🎮</div>
        <h2>載入授權 ROM</h2>
        <p>請選擇你擁有的 <strong>${escapeHtml(game.accept.replaceAll(",", "、"))}</strong> 遊戲檔案。</p>
        <input type="file" id="routeRomInput" accept="${escapeHtml(game.accept)}" hidden />
        <button type="button" class="primary-button" id="routeRomButton">選擇 ROM</button>
      </div>
      <div id="emulatorPlayer" hidden></div>
    </main>
  `;

  document.querySelector("#routeBack").addEventListener("click", () => {
    navigateRoute("home");
  });

  document.querySelector("#routeRomButton").addEventListener("click", () => {
    document.querySelector("#routeRomInput").click();
  });

  document.querySelector("#routeRomInput").addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (selectedRomUrl) URL.revokeObjectURL(selectedRomUrl);
    selectedRomUrl = URL.createObjectURL(file);
    loadEmulator(game, selectedRomUrl);
  });

  if (selectedRomUrl) {
    loadEmulator(game, selectedRomUrl);
  } else {
    fetch(game.romUrl, { method: "HEAD", cache: "no-store" })
      .then((response) => {
        if (
          response.ok &&
          location.hash.slice(1) === hash &&
          routeGeneration === currentGeneration
        ) {
          loadEmulator(game, game.romUrl);
        }
      })
      .catch(() => {});
  }
}

function loadEmulator(game, romUrl) {
  const romPicker = document.querySelector("#romPicker");
  const emulatorPlayer = document.querySelector("#emulatorPlayer");
  if (romPicker) romPicker.hidden = true;
  if (emulatorPlayer) emulatorPlayer.hidden = false;

  window.EJS_player = "#emulatorPlayer";
  window.EJS_core = game.core;
  window.EJS_gameName = game.title;
  window.EJS_color = "#1E90FF";
  window.EJS_startOnLoaded = true;
  window.EJS_pathtodata = "https://cdn.emulatorjs.org/stable/data/";
  window.EJS_gameUrl = romUrl;

  document.querySelectorAll("script[data-emulatorjs-loader]").forEach((script) => script.remove());
  const loader = document.createElement("script");
  loader.dataset.emulatorjsLoader = "true";
  loader.src = "https://cdn.emulatorjs.org/stable/data/loader.js";
  loader.onerror = () => showToast("EmulatorJS 載入失敗，請確認網路連線");
  document.body.appendChild(loader);
}

function openGame(game) {
  stopGame();
  modal.classList.remove("playing");
  const modalArt = document.querySelector("#modalArt");
  modalArt.removeAttribute("style");
  document.querySelector("#touchControls").hidden = true;
  document.querySelector("#playNowButton").hidden = false;
  document.querySelector("#playNowButton").textContent = "開始遊戲";
  document.querySelector("#playNowButton").disabled = false;
  document.querySelector("#romButton").hidden = false;
  document.querySelector("#romButton").textContent = "選擇其他 NES ROM";
  const romInput = document.querySelector("#romInput");
  romInput.value = "";
  romInput.accept = game.accept;
  document.querySelector("#modalCategory").textContent = game.category;
  document.querySelector("#modalTitle").textContent = game.title;
  document.querySelector("#modalDescription").textContent = game.description;

  modalArt.className = `modal-art preview-${game.theme}`;
  modalArt.innerHTML = game.imageUrl
    ? `<div class="cover-fallback" hidden><div class="pixel-character" aria-hidden="true"></div></div><img class="modal-cover" src="${escapeHtml(game.imageUrl)}" alt="${escapeHtml(game.title)}封面" onerror="this.hidden=true; this.previousElementSibling.hidden=false" />`
    : '<div class="pixel-character" aria-hidden="true"></div>';
  modal.dataset.gameId = game.id;
  modal.showModal();
}

function stopGame() {
  routeGeneration += 1;
  if (activeGameLoop) {
    cancelAnimationFrame(activeGameLoop);
    activeGameLoop = null;
  }
  if (selectedRomUrl) {
    URL.revokeObjectURL(selectedRomUrl);
    selectedRomUrl = null;
  }
  document.querySelectorAll("script[data-emulatorjs-loader]").forEach((script) => script.remove());
  document.querySelectorAll("#emulatorPlayer").forEach((player) => {
    player.replaceChildren();
    player.hidden = true;
  });
  document.querySelectorAll(".game-route iframe, .game-route video, .game-route canvas").forEach((element) => {
    element.remove();
  });
  [
    "EJS_player",
    "EJS_core",
    "EJS_gameName",
    "EJS_gameUrl",
    "EJS_color",
    "EJS_pathtodata",
    "EJS_startOnLoaded",
    "EJS_emulator",
  ].forEach((name) => delete window[name]);
  pressedKeys.clear();
  modal.classList.remove("playing");
}

function startGame(game) {
  stopGame();
  modal.classList.add("playing");
  document.querySelector("#playNowButton").hidden = true;

  const modalArt = document.querySelector("#modalArt");
  modalArt.innerHTML = `
    <canvas class="game-canvas" width="440" height="360" aria-label="${escapeHtml(game.title)}遊戲畫面"></canvas>
    <div class="game-hud">準備中</div>
  `;

  const canvas = modalArt.querySelector("canvas");
  const context = canvas.getContext("2d");
  const hud = modalArt.querySelector(".game-hud");
  document.querySelector("#touchControls").hidden =
    game.category === "益智" || game.category === "休閒";

  if (game.category === "益智") startPuzzleGame(canvas, context, hud);
  else if (game.category === "競速") startRacingGame(canvas, context, hud);
  else if (game.category === "冒險") startAdventureGame(canvas, context, hud);
  else if (game.category === "休閒") startBubbleGame(canvas, context, hud);
  else startActionGame(canvas, context, hud);
}

function startActionGame(canvas, context, hud) {
  let player = { x: 206, y: 166, size: 28 };
  let stars = Array.from({ length: 8 }, () => ({
    x: 24 + Math.random() * 392,
    y: 24 + Math.random() * 312,
  }));
  let enemies = Array.from({ length: 5 }, () => ({
    x: 30 + Math.random() * 380,
    y: 30 + Math.random() * 300,
    dx: (Math.random() > 0.5 ? 1 : -1) * 2,
    dy: (Math.random() > 0.5 ? 1 : -1) * 2,
  }));
  let collected = 0;
  let seconds = 30;
  let lastSecond = Date.now();

  function loop() {
    if (pressedKeys.has("ArrowLeft") || pressedKeys.has("KeyA")) player.x -= 4;
    if (pressedKeys.has("ArrowRight") || pressedKeys.has("KeyD")) player.x += 4;
    if (pressedKeys.has("ArrowUp") || pressedKeys.has("KeyW")) player.y -= 4;
    if (pressedKeys.has("ArrowDown") || pressedKeys.has("KeyS")) player.y += 4;
    player.x = Math.max(8, Math.min(404, player.x));
    player.y = Math.max(8, Math.min(324, player.y));

    stars = stars.filter((star) => {
      if (Math.abs(player.x - star.x) < 34 && Math.abs(player.y - star.y) < 34) {
        collected += 1;
        return false;
      }
      return true;
    });

    enemies.forEach((enemy) => {
      enemy.x += enemy.dx;
      enemy.y += enemy.dy;
      if (enemy.x < 8 || enemy.x > 408) enemy.dx *= -1;
      if (enemy.y < 8 || enemy.y > 328) enemy.dy *= -1;
      if (Math.abs(player.x - enemy.x) < 28 && Math.abs(player.y - enemy.y) < 28) {
        player.x = 206;
        player.y = 166;
      }
    });

    if (Date.now() - lastSecond >= 1000) {
      seconds -= 1;
      lastSecond = Date.now();
    }

    context.fillStyle = "#ff8c73";
    context.fillRect(0, 0, 440, 360);
    context.fillStyle = "#ffd166";
    for (let x = 0; x < 440; x += 32) {
      for (let y = 0; y < 360; y += 32) {
        if ((x / 32 + y / 32) % 2 === 0) context.fillRect(x, y, 32, 32);
      }
    }
    stars.forEach((star) => {
      context.fillStyle = "#fff7a8";
      context.strokeStyle = "#1d1b35";
      context.lineWidth = 3;
      context.fillRect(star.x - 8, star.y - 8, 16, 16);
      context.strokeRect(star.x - 8, star.y - 8, 16, 16);
    });
    enemies.forEach((enemy) => {
      context.fillStyle = "#ff477e";
      context.fillRect(enemy.x - 12, enemy.y - 12, 24, 24);
      context.strokeRect(enemy.x - 12, enemy.y - 12, 24, 24);
    });
    context.fillStyle = "#6c63ff";
    context.fillRect(player.x - 14, player.y - 14, 28, 28);

    if (collected >= 8) {
      hud.textContent = "過關！收集 8 / 8";
      showToast("太棒了！你過關了！");
      return;
    }
    if (seconds <= 0) {
      hud.textContent = `時間到！收集 ${collected} / 8`;
      return;
    }
    hud.textContent = `星星 ${collected} / 8　時間 ${seconds}`;
    activeGameLoop = requestAnimationFrame(loop);
  }
  loop();
}

function startPuzzleGame(canvas, context, hud) {
  let tiles = [1, 2, 3, 4, 5, 6, 7, 8, 0];
  for (let i = 0; i < 140; i += 1) {
    const empty = tiles.indexOf(0);
    const row = Math.floor(empty / 3);
    const col = empty % 3;
    const neighbors = [];
    if (row > 0) neighbors.push(empty - 3);
    if (row < 2) neighbors.push(empty + 3);
    if (col > 0) neighbors.push(empty - 1);
    if (col < 2) neighbors.push(empty + 1);
    const target = neighbors[Math.floor(Math.random() * neighbors.length)];
    [tiles[empty], tiles[target]] = [tiles[target], tiles[empty]];
  }

  function draw() {
    context.fillStyle = "#64d6bd";
    context.fillRect(0, 0, 440, 360);
    const size = 94;
    const offsetX = 79;
    const offsetY = 39;
    tiles.forEach((tile, index) => {
      if (!tile) return;
      const col = index % 3;
      const row = Math.floor(index / 3);
      context.fillStyle = tile % 2 ? "#fff0a8" : "#6c63ff";
      context.fillRect(offsetX + col * 102, offsetY + row * 102, size, size);
      context.strokeStyle = "#1d1b35";
      context.lineWidth = 5;
      context.strokeRect(offsetX + col * 102, offsetY + row * 102, size, size);
      context.fillStyle = tile % 2 ? "#1d1b35" : "white";
      context.font = "bold 38px monospace";
      context.textAlign = "center";
      context.fillText(tile, offsetX + col * 102 + 47, offsetY + row * 102 + 62);
    });
    hud.textContent = "排列方塊 1 到 8";
  }

  function move(index) {
    const empty = tiles.indexOf(0);
    const valid =
      Math.abs(Math.floor(index / 3) - Math.floor(empty / 3)) +
        Math.abs((index % 3) - (empty % 3)) ===
      1;
    if (!valid) return;
    [tiles[index], tiles[empty]] = [tiles[empty], tiles[index]];
    draw();
    if (tiles.every((tile, i) => tile === (i + 1) % 9)) {
      hud.textContent = "過關！拼圖完成";
      showToast("拼圖完成！");
    }
  }

  canvas.addEventListener("pointerdown", (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    const col = Math.floor((x - 79) / 102);
    const row = Math.floor((y - 39) / 102);
    if (col >= 0 && col < 3 && row >= 0 && row < 3) move(row * 3 + col);
  });

  const puzzleKeys = (event) => {
    if (!modal.open) return;
    const empty = tiles.indexOf(0);
    const row = Math.floor(empty / 3);
    const col = empty % 3;
    if (event.code === "ArrowUp" && row < 2) move(empty + 3);
    if (event.code === "ArrowDown" && row > 0) move(empty - 3);
    if (event.code === "ArrowLeft" && col < 2) move(empty + 1);
    if (event.code === "ArrowRight" && col > 0) move(empty - 1);
  };
  window.addEventListener("keydown", puzzleKeys);
  draw();
}

function startRacingGame(canvas, context, hud) {
  let lane = 1;
  let cars = [];
  let score = 0;
  let speed = 5;
  let spawnTimer = 0;

  function loop() {
    if (pressedKeys.has("ArrowLeft") || pressedKeys.has("KeyA")) lane = Math.max(0, lane - 0.08);
    if (pressedKeys.has("ArrowRight") || pressedKeys.has("KeyD")) lane = Math.min(2, lane + 0.08);

    spawnTimer += 1;
    if (spawnTimer > 55) {
      cars.push({ lane: Math.floor(Math.random() * 3), y: -70 });
      spawnTimer = 0;
    }

    cars.forEach((car) => {
      car.y += speed;
    });
    cars = cars.filter((car) => {
      if (car.y > 390) {
        score += 1;
        speed = Math.min(10, 5 + score * 0.08);
        return false;
      }
      if (Math.abs(car.lane - lane) < 0.45 && car.y > 280 && car.y < 340) {
        hud.textContent = `撞車！得分 ${score}`;
        showToast("撞車了，再試一次！");
        return true;
      }
      return true;
    });

    context.fillStyle = "#444";
    context.fillRect(0, 0, 440, 360);
    context.fillStyle = "#fff";
    for (let y = -20; y < 360; y += 60) {
      context.fillRect(146, y, 8, 32);
      context.fillRect(286, y, 8, 32);
    }

    cars.forEach((car) => {
      const x = 40 + car.lane * 140;
      context.fillStyle = "#ef5d78";
      context.strokeStyle = "#1d1b35";
      context.lineWidth = 4;
      context.fillRect(x, car.y, 68, 48);
      context.strokeRect(x, car.y, 68, 48);
    });

    const playerX = 40 + lane * 140;
    context.fillStyle = "#ffd76a";
    context.fillRect(playerX, 300, 68, 48);
    context.strokeStyle = "#1d1b35";
    context.strokeRect(playerX, 300, 68, 48);
    hud.textContent = `得分 ${score}　速度 ${Math.round(speed)}`;
    activeGameLoop = requestAnimationFrame(loop);
  }
  loop();
}

function startAdventureGame(canvas, context, hud) {
  const map = [
    "###########",
    "#....#....#",
    "#.##.#.##.#",
    "#....#....#",
    "###.###.#.#",
    "#...#...#.#",
    "#.#...#.P.#",
    "#.#.###...#",
    "#...K....E#",
    "###########",
  ];
  let player = { x: 7, y: 6 };
  let hasKey = false;
  let finished = false;
  let moveCooldown = 0;

  function loop() {
    if (!finished) {
      moveCooldown -= 1;
      if (moveCooldown <= 0) {
        let nextX = player.x;
        let nextY = player.y;
        if (pressedKeys.has("ArrowLeft") || pressedKeys.has("KeyA")) nextX -= 1;
        else if (pressedKeys.has("ArrowRight") || pressedKeys.has("KeyD")) nextX += 1;
        else if (pressedKeys.has("ArrowUp") || pressedKeys.has("KeyW")) nextY -= 1;
        else if (pressedKeys.has("ArrowDown") || pressedKeys.has("KeyS")) nextY += 1;
        else moveCooldown = 0;

        if ((nextX !== player.x || nextY !== player.y) && map[nextY]?.[nextX] !== "#") {
          player.x = nextX;
          player.y = nextY;
          moveCooldown = 8;
          if (map[player.y][player.x] === "K") hasKey = true;
          if (map[player.y][player.x] === "E" && hasKey) {
            finished = true;
            hud.textContent = "找到出口！冒險完成";
            showToast("冒險成功！");
          }
        }
      }
    }

    context.fillStyle = "#82c8ef";
    context.fillRect(0, 0, 440, 360);
    const size = 36;
    const offsetX = 22;
    const offsetY = 0;
    map.forEach((row, y) => {
      [...row].forEach((cell, x) => {
        if (cell === "#") {
          context.fillStyle = "#8b5f43";
          context.fillRect(offsetX + x * size, offsetY + y * size, size, size);
        } else if (cell === "K") {
          context.fillStyle = "#69bd7e";
          context.fillRect(offsetX + x * size, offsetY + y * size, size, size);
          context.fillStyle = "#ffd76a";
          context.fillRect(offsetX + x * size + 11, offsetY + y * size + 11, 14, 14);
        } else if (cell === "E") {
          context.fillStyle = "#69bd7e";
          context.fillRect(offsetX + x * size, offsetY + y * size, size, size);
          context.fillStyle = hasKey ? "#fff" : "#ff477e";
          context.fillRect(offsetX + x * size + 8, offsetY + y * size + 8, 20, 28);
        } else {
          context.fillStyle = "#69bd7e";
          context.fillRect(offsetX + x * size, offsetY + y * size, size, size);
        }
      });
    });
    context.fillStyle = "#f28b50";
    context.fillRect(offsetX + player.x * size + 7, offsetY + player.y * size + 5, 22, 28);
    hud.textContent = hasKey ? "鑰匙已取得！找出口" : "找尋黃色鑰匙";

    if (!finished) activeGameLoop = requestAnimationFrame(loop);
  }
  loop();
}

function startBubbleGame(canvas, context, hud) {
  let bubbles = Array.from({ length: 16 }, () => ({
    x: 30 + Math.random() * 380,
    y: 30 + Math.random() * 300,
    r: 18 + Math.random() * 14,
  }));
  let score = 0;
  let seconds = 20;
  let lastSecond = Date.now();
  let finished = false;
  const colors = ["#ff6b9d", "#6c63ff", "#ffd76a", "#64d6bd"];

  canvas.addEventListener("pointerdown", (event) => {
    if (event.button === 2) return;
    if (finished) return;
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    bubbles = bubbles.filter((bubble) => {
      const hit = Math.hypot(x - bubble.x, y - bubble.y) <= bubble.r;
      if (hit) {
        score += 1;
        bubbles.push({
          x: 30 + Math.random() * 380,
          y: 30 + Math.random() * 300,
          r: 18 + Math.random() * 14,
        });
      }
      return !hit;
    });
  });

  function loop() {
    if (Date.now() - lastSecond >= 1000) {
      seconds -= 1;
      lastSecond = Date.now();
    }
    context.fillStyle = "#ffc9dc";
    context.fillRect(0, 0, 440, 360);
    bubbles.forEach((bubble, index) => {
      context.fillStyle = colors[index % colors.length];
      context.strokeStyle = "#1d1b35";
      context.lineWidth = 4;
      context.beginPath();
      context.arc(bubble.x, bubble.y, bubble.r, 0, Math.PI * 2);
      context.fill();
      context.stroke();
    });

    if (seconds <= 0) {
      finished = true;
      hud.textContent = `時間到！點中 ${score} 個`;
      showToast(`獲得 ${score} 分！`);
      return;
    }
    hud.textContent = `泡泡 ${score}　時間 ${seconds}`;
    activeGameLoop = requestAnimationFrame(loop);
  }
  loop();
}

function startPlatformGame(canvas, context, hud) {
  const player = { x: 30, y: 292, w: 24, h: 30, vx: 0, vy: 0, grounded: false };
  const platforms = [
    { x: 0, y: 326, w: 440, h: 34 },
    { x: 92, y: 262, w: 88, h: 18 },
    { x: 220, y: 218, w: 76, h: 18 },
    { x: 330, y: 168, w: 90, h: 18 },
  ];
  const coins = [
    { x: 125, y: 232, taken: false },
    { x: 250, y: 188, taken: false },
    { x: 370, y: 138, taken: false },
  ];
  const enemies = [
    { x: 210, y: 308, w: 24, h: 18, vx: 1.2, min: 180, max: 400 },
  ];
  let collected = 0;
  let finished = false;
  let deathCooldown = 0;

  function respawn() {
    player.x = 30;
    player.y = 292;
    player.vx = 0;
    player.vy = 0;
  }

  function loop() {
    if (!finished) {
      if (pressedKeys.has("ArrowLeft") || pressedKeys.has("KeyA")) player.vx = -3.2;
      else if (pressedKeys.has("ArrowRight") || pressedKeys.has("KeyD")) player.vx = 3.2;
      else player.vx *= 0.75;

      if ((pressedKeys.has("ArrowUp") || pressedKeys.has("KeyW")) && player.grounded) {
        player.vy = -9.5;
        player.grounded = false;
      }

      player.vy += 0.45;
      player.x += player.vx;
      player.y += player.vy;
      player.grounded = false;

      player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));

      platforms.forEach((platform) => {
        if (
          player.x + player.w > platform.x &&
          player.x < platform.x + platform.w &&
          player.y + player.h >= platform.y &&
          player.y + player.h <= platform.y + 18 &&
          player.vy >= 0
        ) {
          player.y = platform.y - player.h;
          player.vy = 0;
          player.grounded = true;
        }
      });

      if (player.y > 360) {
        respawn();
      }

      coins.forEach((coin) => {
        if (!coin.taken && Math.abs(player.x + 12 - coin.x) < 22 && Math.abs(player.y + 15 - coin.y) < 22) {
          coin.taken = true;
          collected += 1;
        }
      });

      enemies.forEach((enemy) => {
        enemy.x += enemy.vx;
        if (enemy.x < enemy.min || enemy.x + enemy.w > enemy.max) enemy.vx *= -1;
        if (
          deathCooldown <= 0 &&
          player.x + player.w > enemy.x &&
          player.x < enemy.x + enemy.w &&
          player.y + player.h > enemy.y &&
          player.y < enemy.y + enemy.h
        ) {
          respawn();
          deathCooldown = 30;
        }
      });
      if (deathCooldown > 0) deathCooldown -= 1;

      if (player.x > 400 && collected === coins.length) {
        finished = true;
        hud.textContent = "抵達終點！冒險完成";
        showToast("平台冒險成功！");
      } else if (player.x > 400) {
        player.x = 390;
        hud.textContent = `還差星星！已收集 ${collected} / 3`;
      } else {
        hud.textContent = `星星 ${collected} / 3`;
      }
    }

    context.fillStyle = "#82c8ef";
    context.fillRect(0, 0, 440, 360);

    context.fillStyle = "#69bd7e";
    platforms.forEach((platform) => {
      context.fillRect(platform.x, platform.y, platform.w, platform.h);
      context.fillStyle = "#3f9661";
      context.fillRect(platform.x, platform.y, platform.w, 5);
      context.fillStyle = "#69bd7e";
    });

    coins.forEach((coin) => {
      if (coin.taken) return;
      context.fillStyle = "#ffd76a";
      context.strokeStyle = "#1d1b35";
      context.lineWidth = 3;
      context.beginPath();
      context.arc(coin.x, coin.y, 9, 0, Math.PI * 2);
      context.fill();
      context.stroke();
    });

    enemies.forEach((enemy) => {
      context.fillStyle = "#ff477e";
      context.strokeStyle = "#1d1b35";
      context.lineWidth = 3;
      context.fillRect(enemy.x, enemy.y, enemy.w, enemy.h);
      context.strokeRect(enemy.x, enemy.y, enemy.w, enemy.h);
    });

    context.fillStyle = "#f28b50";
    context.strokeStyle = "#1d1b35";
    context.lineWidth = 3;
    context.fillRect(player.x, player.y, player.w, player.h);
    context.strokeRect(player.x, player.y, player.w, player.h);

    context.fillStyle = "#ff477e";
    context.fillRect(410, 286, 8, 40);
    context.beginPath();
    context.moveTo(418, 286);
    context.lineTo(438, 298);
    context.lineTo(418, 310);
    context.closePath();
    context.fill();

    if (!finished) activeGameLoop = requestAnimationFrame(loop);
  }

  loop();
}

categories.addEventListener("click", (event) => {
  const button = event.target.closest(".category");
  if (!button) return;

  document.querySelectorAll(".category").forEach((item) => item.classList.remove("active"));
  button.classList.add("active");
  activeCategory = button.dataset.category;
  renderGames();
});

searchInput.addEventListener("input", renderGames);

gameGrid.addEventListener("click", (event) => {
  const favoriteButton = event.target.closest(".favorite-button");
  if (favoriteButton) {
    event.stopPropagation();
    const id = Number(favoriteButton.dataset.favorite);
    if (favorites.has(id)) {
      favorites.delete(id);
      showToast("已從收藏移除");
    } else {
      favorites.add(id);
      showToast("已加入我的收藏！");
    }
    localStorage.setItem("pixel-party-favorites", JSON.stringify([...favorites]));
    renderGames();
    return;
  }

  const card = event.target.closest(".game-card");
  if (card) openRoute(games.find((game) => game.id === Number(card.dataset.id)));
});

gameGrid.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const card = event.target.closest(".game-card");
  if (card) {
    event.preventDefault();
    openRoute(games.find((game) => game.id === Number(card.dataset.id)));
  }
});

document.querySelectorAll(".nav-link").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    showFavorites = button.dataset.nav === "favorites";
    document.querySelector("#libraryTitle").textContent = showFavorites ? "我的收藏" : "熱門遊戲";
    renderGames();
  });
});

document.querySelector("#randomButton").addEventListener("click", () => {
  openRoute(games[Math.floor(Math.random() * games.length)]);
});

document.querySelector(".brand").addEventListener("click", (event) => {
  event.preventDefault();
  navigateRoute("home");
});

document.querySelector("#modalClose").addEventListener("click", () => {
  stopGame();
  modal.close();
});

modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    stopGame();
    modal.close();
  }
});

modal.addEventListener("close", stopGame);

document.querySelector("#playNowButton").addEventListener("click", () => {
  const game = games.find((item) => item.id === Number(modal.dataset.gameId));
  openRoute(game);
});

document.querySelector("#romButton").addEventListener("click", () => {
  document.querySelector("#romInput").click();
});

document.querySelector("#romInput").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;
  if (selectedRomUrl) URL.revokeObjectURL(selectedRomUrl);
  selectedRomUrl = URL.createObjectURL(file);
  document.querySelector("#romButton").textContent = `已選擇：${file.name}`;
  document.querySelector("#playNowButton").disabled = false;
  showToast("ROM 已準備好，可開始遊戲");
});

window.addEventListener("keydown", (event) => {
  if (!modal.open) return;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyW", "KeyA", "KeyS", "KeyD"].includes(event.code)) {
    event.preventDefault();
    pressedKeys.add(event.code);
  }
});

window.addEventListener("keyup", (event) => pressedKeys.delete(event.code));

document.querySelector("#touchControls").addEventListener("pointerdown", (event) => {
  const button = event.target.closest("[data-direction]");
  if (!button) return;
  const directionKeys = {
    up: "ArrowUp",
    down: "ArrowDown",
    left: "ArrowLeft",
    right: "ArrowRight",
  };
  pressedKeys.add(directionKeys[button.dataset.direction]);
});

document.querySelector("#touchControls").addEventListener("pointerup", () => {
  pressedKeys.clear();
});

document.querySelector("#touchControls").addEventListener("pointerleave", () => {
  pressedKeys.clear();
});

document.querySelector("#filterToggle").addEventListener("click", (event) => {
  const open = categories.classList.toggle("open");
  event.currentTarget.setAttribute("aria-expanded", String(open));
});

window.addEventListener("hashchange", () => {
  stopGame();
  location.reload();
});
window.addEventListener("pagehide", stopGame);

function startClassicGame(game) {
  modal.classList.add("playing");
  document.querySelector("#playNowButton").hidden = true;
  document.querySelector("#romButton").hidden = true;
  document.querySelector("#touchControls").hidden = true;

  const modalArt = document.querySelector("#modalArt");
  modalArt.innerHTML = '<div id="emulatorPlayer" style="width:440px;height:360px"></div>';
  modalArt.style.background = "#252442";
  modalArt.style.borderRight = "4px solid var(--line)";

  window.EJS_player = "#emulatorPlayer";
  window.EJS_core = game.core;
  window.EJS_gameName = game.title;
  window.EJS_gameUrl = selectedRomUrl || game.romUrl;
  window.EJS_color = "#1E90FF";
  window.EJS_pathtodata = "https://cdn.emulatorjs.org/stable/data/";
  window.EJS_startOnLoaded = true;

  document.querySelectorAll('script[data-emulatorjs-loader]').forEach((script) => script.remove());
  const loader = document.createElement("script");
  loader.dataset.emulatorjsLoader = "true";
  loader.src = "https://cdn.emulatorjs.org/stable/data/loader.js";
  loader.onerror = () => showToast("EmulatorJS 載入失敗，請確認網路連線");
  document.body.appendChild(loader);
}

function startMinesweeper(canvas, context, hud) {
  const cols = 10;
  const rows = 8;
  const cell = 40;
  const offsetX = 20;
  const offsetY = 40;
  let mineCount = 15;
  let initialized = false;
  let finished = false;
  let revealedCount = 0;
  let grid = [];

  function resetGrid(firstRow, firstCol) {
    grid = Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => ({ mine: false, open: false, flag: false, nearby: 0 })),
    );

    let placed = 0;
    while (placed < mineCount) {
      const row = Math.floor(Math.random() * rows);
      const col = Math.floor(Math.random() * cols);
      const safe = Math.abs(row - firstRow) <= 1 && Math.abs(col - firstCol) <= 1;
      if (!grid[row][col].mine && !safe) {
        grid[row][col].mine = true;
        placed += 1;
      }
    }

    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        let nearby = 0;
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            if (grid[row + dy]?.[col + dx]?.mine) nearby += 1;
          }
        }
        grid[row][col].nearby = nearby;
      }
    }
  }

  function reveal(row, col) {
    if (!grid[row]?.[col] || grid[row][col].open || grid[row][col].flag || finished) return;
    grid[row][col].open = true;
    revealedCount += 1;

    if (grid[row][col].mine) {
      finished = true;
      hud.textContent = "踩到地雷！";
      showToast("踩到地雷了！");
      return;
    }

    if (grid[row][col].nearby === 0) {
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          reveal(row + dy, col + dx);
        }
      }
    }

    if (revealedCount === cols * rows - mineCount) {
      finished = true;
      hud.textContent = "過關！掃雷完成";
      showToast("掃雷完成！");
    }
  }

  function draw() {
    context.fillStyle = "#a8b4b8";
    context.fillRect(0, 0, 440, 360);
    hud.textContent = !initialized ? "點一下開始掃雷" : `地雷 ${mineCount}　已開 ${revealedCount}`;

    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const x = offsetX + col * cell;
        const y = offsetY + row * cell;
        const tile = grid[row]?.[col];

        context.fillStyle = tile?.open ? "#dbe6e7" : "#69bd7e";
        context.fillRect(x, y, cell - 2, cell - 2);
        context.strokeStyle = "#1d1b35";
        context.lineWidth = 2;
        context.strokeRect(x, y, cell - 2, cell - 2);

        if (tile?.flag) {
          context.fillStyle = "#ff477e";
          context.fillRect(x + 12, y + 8, 7, 23);
          context.fillRect(x + 19, y + 8, 13, 10);
        } else if (tile?.open && tile.mine) {
          context.fillStyle = "#1d1b35";
          context.beginPath();
          context.arc(x + 19, y + 19, 11, 0, Math.PI * 2);
          context.fill();
        } else if (tile?.open && tile.nearby > 0) {
          context.fillStyle = "#1d1b35";
          context.font = "bold 22px monospace";
          context.textAlign = "center";
          context.fillText(tile.nearby, x + 19, y + 27);
        }
      }
    }

    if (finished) {
      context.fillStyle = "rgba(29,27,53,0.12)";
      context.fillRect(0, 0, 440, 360);
    }
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (finished) return;
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    const col = Math.floor((x - offsetX) / cell);
    const row = Math.floor((y - offsetY) / cell);
    if (col < 0 || col >= cols || row < 0 || row >= rows) return;

    if (!initialized) {
      resetGrid(row, col);
      initialized = true;
    }

    reveal(row, col);
    draw();
  });

  canvas.addEventListener("contextmenu", (event) => {
    event.preventDefault();
  });
  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 2) return;
  });
  canvas.addEventListener("mousedown", (event) => {
    if (event.button !== 2) return;
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    const col = Math.floor((x - offsetX) / cell);
    const row = Math.floor((y - offsetY) / cell);
    if (grid[row]?.[col] && !grid[row][col].open) {
      grid[row][col].flag = !grid[row][col].flag;
      draw();
    }
  });

  grid = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ mine: false, open: false, flag: false, nearby: 0 })),
  );
  draw();
}

function startTetris(canvas, context, hud) {
  const cols = 10;
  const rows = 20;
  const cell = 18;
  const offsetX = 130;
  const offsetY = 0;
  const shapes = [
    [[1, 1, 1, 1]],
    [[1, 1], [1, 1]],
    [[0, 1, 0], [1, 1, 1]],
    [[1, 0, 0], [1, 1, 1]],
    [[0, 0, 1], [1, 1, 1]],
    [[0, 1, 1], [1, 1, 0]],
    [[1, 1, 0], [0, 1, 1]],
  ];
  const colors = ["#64d6bd", "#ffd76a", "#6c63ff", "#ff8c73", "#82c8ef", "#ff6b9d", "#69bd7e"];
  let board = Array.from({ length: rows }, () => Array(cols).fill(0));
  let score = 0;
  let lines = 0;
  let lastDrop = Date.now();
  let finished = false;

  function newPiece() {
    const shapeIndex = Math.floor(Math.random() * shapes.length);
    return {
      shape: shapes[shapeIndex].map((row) => [...row]),
      color: shapeIndex + 1,
      x: 3,
      y: 0,
    };
  }

  let piece = newPiece();

  function collision(testX, testY, shape) {
    for (let y = 0; y < shape.length; y += 1) {
      for (let x = 0; x < shape[y].length; x += 1) {
        if (!shape[y][x]) continue;
        const boardX = testX + x;
        const boardY = testY + y;
        if (boardX < 0 || boardX >= cols || boardY >= rows) return true;
        if (boardY >= 0 && board[boardY][boardX]) return true;
      }
    }
    return false;
  }

  function merge() {
    piece.shape.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value && piece.y + y >= 0) board[piece.y + y][piece.x + x] = piece.color;
      });
    });

    let cleared = 0;
    for (let y = rows - 1; y >= 0; y -= 1) {
      if (board[y].every(Boolean)) {
        board.splice(y, 1);
        board.unshift(Array(cols).fill(0));
        cleared += 1;
        y += 1;
      }
    }
    if (cleared) {
      lines += cleared;
      score += cleared * 100;
    }
    piece = newPiece();
    if (collision(piece.x, piece.y, piece.shape)) finished = true;
  }

  function rotate() {
    const rotated = piece.shape[0].map((_, x) =>
      piece.shape.map((row) => row[x]).reverse(),
    );
    if (!collision(piece.x, piece.y, rotated)) piece.shape = rotated;
  }

  function draw() {
    context.fillStyle = "#252442";
    context.fillRect(0, 0, 440, 360);
    context.fillStyle = "#dfe8e9";
    context.fillRect(offsetX - 4, offsetY - 4, cols * cell + 8, rows * cell + 8);

    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        if (board[y][x]) {
          context.fillStyle = colors[board[y][x] - 1];
          context.fillRect(offsetX + x * cell, offsetY + y * cell, cell - 1, cell - 1);
        }
      }
    }

    piece.shape.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value) {
          context.fillStyle = colors[piece.color - 1];
          context.fillRect(offsetX + (piece.x + x) * cell, offsetY + (piece.y + y) * cell, cell - 1, cell - 1);
          context.strokeStyle = "#1d1b35";
          context.strokeRect(offsetX + (piece.x + x) * cell, offsetY + (piece.y + y) * cell, cell - 1, cell - 1);
        }
      });
    });

    context.fillStyle = "white";
    context.font = "bold 15px monospace";
    context.textAlign = "left";
    context.fillText(`分數`, 25, 35);
    context.fillText(score, 25, 58);
    context.fillText(`消行`, 25, 100);
    context.fillText(lines, 25, 123);
  }

  function loop() {
    if (!finished) {
      if (pressedKeys.has("ArrowLeft") || pressedKeys.has("KeyA")) {
        if (!collision(piece.x - 1, piece.y, piece.shape)) piece.x -= 1;
      }
      if (pressedKeys.has("ArrowRight") || pressedKeys.has("KeyD")) {
        if (!collision(piece.x + 1, piece.y, piece.shape)) piece.x += 1;
      }
      if (pressedKeys.has("ArrowDown") || pressedKeys.has("KeyS")) {
        if (!collision(piece.x, piece.y + 1, piece.shape)) piece.y += 1;
      }
      if (pressedKeys.has("ArrowUp") || pressedKeys.has("KeyW")) {
        rotate();
      }

      if (Date.now() - lastDrop > 600) {
        if (!collision(piece.x, piece.y + 1, piece.shape)) piece.y += 1;
        else merge();
        lastDrop = Date.now();
      }
      hud.textContent = `分數 ${score}　消行 ${lines}`;
    } else {
      hud.textContent = `遊戲結束　分數 ${score}`;
    }

    draw();
    if (!finished) activeGameLoop = requestAnimationFrame(loop);
  }

  loop();
}
renderGames();

if (!location.hash) {
  history.replaceState(null, "", "#home");
}

renderGameRoute();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      console.error("Service Worker registration failed");
    });
  });
}
