document.addEventListener("DOMContentLoaded", () => {
  initGate();
});

/* ---------------- 1. TAJNE HASŁO ---------------- */
function initGate() {
  const gate = document.getElementById("gate");
  const app = document.getElementById("app");
  const form = document.getElementById("gate-form");
  const input = document.getElementById("gate-input");
  const error = document.getElementById("gate-error");
  const hint = document.getElementById("gate-hint");

  hint.textContent = CONFIG.passwordHint;

  if (sessionStorage.getItem("unlocked") === "1") {
    unlock();
    return;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = input.value.trim();
    if (CONFIG.acceptedPasswords.includes(val)) {
      sessionStorage.setItem("unlocked", "1");
      unlock();
    } else {
      error.textContent = "Nie ta data — spróbuj jeszcze raz.";
      input.select();
    }
  });

  function unlock() {
    gate.classList.add("hidden");
    app.classList.remove("hidden");
    initApp();
  }
}

function initApp() {
  const sc = document.getElementById("sc-player");
  if (sc && !sc.src && sc.dataset.src) {
    sc.src = sc.dataset.src;
  }
  initGreeting();
  initTimers();
  initCompliments();
  initCoupons();
  initScratchCard();
  initStats();
  initMemoryGame();
  initFlappyGame();
  initCatchGame();
  initBucketList();
  initEasterEggs();
}

/* ---------------- 2. DYNAMICZNE POWITANIE ---------------- */
function initGreeting() {
  const el = document.getElementById("dynamic-greeting");
  const hour = new Date().getHours();

  let msg = CONFIG.greetings.afternoon;
  if (hour >= 5 && hour < 12) msg = CONFIG.greetings.morning;
  else if (hour >= 18 && hour < 23) msg = CONFIG.greetings.evening;
  else if (hour >= 23 || hour < 5) msg = CONFIG.greetings.night;

  el.textContent = msg;
}

/* ---------------- 3. LICZNIK CZASU RAZEM + ODLICZANIE ---------------- */
function initTimers() {
  const startMs = new Date(CONFIG.relationshipStart).getTime();
  const targetMs = new Date(CONFIG.nextEventDate).getTime();
  document.getElementById("next-event-title").textContent = `Do: ${CONFIG.nextEventTitle}`;

  const pad = (n) => String(n).padStart(2, "0");

  function update() {
    const now = Date.now();

    // Czas razem
    const diffUp = Math.max(0, now - startMs);
    const d1 = Math.floor(diffUp / 86400000);
    const h1 = Math.floor((diffUp % 86400000) / 3600000);
    const m1 = Math.floor((diffUp % 3600000) / 60000);
    const s1 = Math.floor((diffUp % 60000) / 1000);

    document.getElementById("t-days").textContent = d1;
    document.getElementById("t-hours").textContent = pad(h1);
    document.getElementById("t-mins").textContent = pad(m1);
    document.getElementById("t-secs").textContent = pad(s1);

    // Odliczanie do wydarzenia
    const diffDown = Math.max(0, targetMs - now);
    const d2 = Math.floor(diffDown / 86400000);
    const h2 = Math.floor((diffDown % 86400000) / 3600000);
    const m2 = Math.floor((diffDown % 3600000) / 60000);
    const s2 = Math.floor((diffDown % 60000) / 1000);

    document.getElementById("c-days").textContent = d2;
    document.getElementById("c-hours").textContent = pad(h2);
    document.getElementById("c-mins").textContent = pad(m2);
    document.getElementById("c-secs").textContent = pad(s2);
  }

  update();
  setInterval(update, 1000);
}

/* ---------------- 4. GENERATOR KOMPLEMENTÓW ---------------- */
function initCompliments() {
  const textEl = document.getElementById("compliment-text");
  const btn = document.getElementById("compliment-btn");
  const counterEl = document.getElementById("compliment-counter");

  let pool = [...CONFIG.compliments];
  let shown = 0;

  btn.addEventListener("click", () => {
    if (pool.length === 0) {
      pool = [...CONFIG.compliments];
    }
    const idx = Math.floor(Math.random() * pool.length);
    const [picked] = pool.splice(idx, 1);
    shown += 1;

    textEl.textContent = `„${picked}”`;
    counterEl.textContent = `Wylosowano: ${shown}`;
  });
}

/* ---------------- 5. KUPONY + DISCORD WEBHOOK ---------------- */
function initCoupons() {
  const grid = document.getElementById("coupons-grid");
  const STORAGE_KEY = "used_coupons_v1";
  const used = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

  function render() {
    grid.innerHTML = "";
    CONFIG.coupons.forEach((c) => {
      const isUsed = used.includes(c.id);
      const card = document.createElement("button");
      card.type = "button";
      card.className = `coupon ${isUsed ? "used" : ""}`;
      card.disabled = isUsed;

      card.innerHTML = `
        <div class="coupon-icon">${c.icon}</div>
        <h3>${c.title}</h3>
        <p>${c.desc}</p>
        <span class="coupon-status">${isUsed ? "Wykorzystany ✓" : "Odbierz kupon"}</span>
      `;

      if (!isUsed) {
        card.addEventListener("click", () => redeemCoupon(c));
      }

      grid.appendChild(card);
    });
  }

  async function redeemCoupon(coupon) {
    used.push(coupon.id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(used));
    render();

    if (CONFIG.discordWebhookUrl) {
      try {
        await fetch(CONFIG.discordWebhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content: `@everyone 🎟️ **Odebrano kupon:** ${coupon.icon} **${coupon.title}**\n_${coupon.desc}_`
          })
        });
      } catch (err) {
        console.error("Błąd wysyłki na Discorda:", err);
      }
    }
  }

  render();
}

/* ---------------- 6. ZDRAPKA (CANVAS + LIMIT 2 + DISCORD) ---------------- */
function initScratchCard() {
  document.getElementById("scratch-badge").textContent = CONFIG.scratchSurprise.badge;
  document.getElementById("scratch-title").textContent = CONFIG.scratchSurprise.title;
  document.getElementById("scratch-text").textContent = CONFIG.scratchSurprise.text;

  const canvas = document.getElementById("scratch-canvas");
  const ctx = canvas.getContext("2d");
  const resetBtn = document.getElementById("scratch-reset");

  const MAX_SCRATCHES = 2;
  const STORAGE_KEY = "scratch_used_count_v1";
  let usedCount = parseInt(localStorage.getItem(STORAGE_KEY) || "0", 10);
  let isDrawing = false;
  let revealedThisRound = false;

  function updateResetBtn() {
    const left = Math.max(0, MAX_SCRATCHES - usedCount);
    if (left === 0) {
      resetBtn.disabled = true;
      resetBtn.textContent = "Limit zdrapek wykorzystany (2/2)";
      resetBtn.style.opacity = "0.5";
      resetBtn.style.cursor = "not-allowed";
    } else {
      resetBtn.disabled = false;
      resetBtn.textContent = `Resetuj zdrapkę (pozostało: ${left}/${MAX_SCRATCHES})`;
    }
  }

  function setupCanvas() {
    revealedThisRound = false;
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    ctx.globalCompositeOperation = "source-over";
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, "#4a3356");
    grad.addColorStop(1, "#2a1c33");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
    ctx.font = "600 16px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Zdrap tutaj ✨", canvas.width / 2, canvas.height / 2);
    updateResetBtn();
  }

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  }

  function onFirstScratch() {
    if (revealedThisRound) return;
    revealedThisRound = true;
    usedCount += 1;
    localStorage.setItem(STORAGE_KEY, String(usedCount));
    updateResetBtn();

    if (CONFIG.discordWebhookUrl) {
      fetch(CONFIG.discordWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: `@everyone 🪙 **Zdrapano zdrapkę!** (${usedCount}/${MAX_SCRATCHES})\n🎁 **${CONFIG.scratchSurprise.title}**`
        })
      }).catch((err) => console.error("Błąd wysyłki zdrapki na Discorda:", err));
    }
  }

  function scratch(e) {
    if (!isDrawing) return;
    e.preventDefault();
    onFirstScratch();
    const { x, y } = getPos(e);
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  canvas.addEventListener("mousedown", (e) => { isDrawing = true; scratch(e); });
  canvas.addEventListener("mousemove", scratch);
  window.addEventListener("mouseup", () => { isDrawing = false; });

  canvas.addEventListener("touchstart", (e) => { isDrawing = true; scratch(e); }, { passive: false });
  canvas.addEventListener("touchmove", scratch, { passive: false });
  window.addEventListener("touchend", () => { isDrawing = false; });

  resetBtn.addEventListener("click", () => {
    if (usedCount < MAX_SCRATCHES) {
      setupCanvas();
    }
  });

  setupCanvas();
}

/* ---------------- 7. NASZE STATYSTYKI ---------------- */
function initStats() {
  const grid = document.getElementById("stats-grid");
  grid.innerHTML = CONFIG.stats
    .map(
      (s) => `
      <div class="stat-card">
        <div class="stat-value">${s.value}</div>
        <div class="stat-label">${s.label}</div>
        <div class="stat-note">${s.note}</div>
      </div>
    `
    )
    .join("");
}

/* ---------------- 8. MINI-GRA MEMORY ---------------- */
function initMemoryGame() {
  const grid = document.getElementById("memory-grid");
  const movesEl = document.getElementById("memory-moves");
  const winEl = document.getElementById("memory-win");
  const resetBtn = document.getElementById("memory-reset");

  let flipped = [];
  let matchedCount = 0;
  let moves = 0;
  let lock = false;

  function start() {
    flipped = [];
    matchedCount = 0;
    moves = 0;
    lock = false;
    movesEl.textContent = "0";
    winEl.classList.add("hidden");

    const deck = [...CONFIG.memoryCards, ...CONFIG.memoryCards]
      .map((item, idx) => ({ ...item, uid: idx, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort);

    grid.innerHTML = "";
    deck.forEach((cardData) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "memory-card";
      btn.dataset.value = cardData.value;

      const frontContent =
        cardData.type === "image"
          ? `<img src="${cardData.value}" alt="${cardData.label || "Karta"}" />`
          : cardData.value;

      btn.innerHTML = `
        <span class="card-back">♥</span>
        <span class="card-front">${frontContent}</span>
      `;

      btn.addEventListener("click", () => flipCard(btn));
      grid.appendChild(btn);
    });
  }

  function flipCard(card) {
    if (lock || card.classList.contains("flipped") || card.classList.contains("matched")) {
      return;
    }

    card.classList.add("flipped");
    flipped.push(card);

    if (flipped.length === 2) {
      moves += 1;
      movesEl.textContent = moves;
      const [a, b] = flipped;

      if (a.dataset.value === b.dataset.value) {
        a.classList.add("matched");
        b.classList.add("matched");
        flipped = [];
        matchedCount += 2;
        if (matchedCount === CONFIG.memoryCards.length * 2) {
          winEl.classList.remove("hidden");
        }
      } else {
        lock = true;
        setTimeout(() => {
          a.classList.remove("flipped");
          b.classList.remove("flipped");
          flipped = [];
          lock = false;
        }, 700);
      }
    }
  }

  resetBtn.addEventListener("click", start);
  start();
}

/* ---------------- 9. MINI-GRA: FLAPPY TWARZ ---------------- */
function initFlappyGame() {
  const canvas = document.getElementById("flappy-canvas");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("flappy-score");
  const bestEl = document.getElementById("flappy-best");
  const btnZuzia = document.getElementById("flappy-pick-zuzia");
  const btnKacper = document.getElementById("flappy-pick-kacper");

  const BEST_KEY = "flappy_best_v1";
  let best = parseInt(localStorage.getItem(BEST_KEY) || "0", 10);
  bestEl.textContent = best;

  const imgZuzia = new Image();
  imgZuzia.src = "zdj/twarzuziamemory.jfif";
  const imgKacper = new Image();
  imgKacper.src = "zdj/twarzkacper1.jfif";
  let currentImg = imgZuzia;

  btnZuzia.addEventListener("click", () => {
    currentImg = imgZuzia;
    btnZuzia.classList.add("active-pick");
    btnKacper.classList.remove("active-pick");
  });
  btnKacper.addEventListener("click", () => {
    currentImg = imgKacper;
    btnKacper.classList.add("active-pick");
    btnZuzia.classList.remove("active-pick");
  });

  let state = "idle"; // idle | playing | over
  let birdY = 200;
  let birdV = 0;
  let pipes = [];
  let score = 0;
  let frame = 0;

  function reset() {
    birdY = 200;
    birdV = 0;
    pipes = [];
    score = 0;
    frame = 0;
    scoreEl.textContent = "0";
  }

  function flap() {
    if (state === "idle" || state === "over") {
      reset();
      state = "playing";
    }
    birdV = -6.2;
  }

  canvas.addEventListener("mousedown", flap);
  canvas.addEventListener("touchstart", (e) => { e.preventDefault(); flap(); }, { passive: false });
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" && document.activeElement.tagName !== "INPUT") {
      e.preventDefault();
      flap();
    }
  });

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (state === "playing") {
      frame += 1;
      birdV += 0.32;
      birdY += birdV;

      if (frame % 95 === 0) {
        const gap = 125;
        const topH = 50 + Math.random() * (canvas.height - gap - 100);
        pipes.push({ x: canvas.width, topH, gap, passed: false });
      }

      pipes.forEach((p) => {
        p.x -= 2.4;
        if (!p.passed && p.x + 48 < 90) {
          p.passed = true;
          score += 1;
          scoreEl.textContent = score;
          if (score > best) {
            best = score;
            bestEl.textContent = best;
            localStorage.setItem(BEST_KEY, String(best));
          }
        }
      });
      pipes = pipes.filter((p) => p.x + 52 > 0);

      // Kolizje
      const hitPipe = pipes.some(
        (p) => 90 + 18 > p.x && 90 - 18 < p.x + 48 && (birdY - 18 < p.topH || birdY + 18 > p.topH + p.gap)
      );
      if (birdY - 18 < 0 || birdY + 18 > canvas.height || hitPipe) {
        state = "over";
      }
    }

    // Rysowanie rur
    ctx.fillStyle = "#e86a92";
    pipes.forEach((p) => {
      ctx.fillRect(p.x, 0, 48, p.topH);
      ctx.fillRect(p.x, p.topH + p.gap, 48, canvas.height - (p.topH + p.gap));
    });

    // Rysowanie twarzy w kółku
    ctx.save();
    ctx.beginPath();
    ctx.arc(90, birdY, 20, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    if (currentImg.complete && currentImg.naturalWidth > 0) {
      ctx.drawImage(currentImg, 70, birdY - 20, 40, 40);
    } else {
      ctx.fillStyle = "#f2c57c";
      ctx.fill();
    }
    ctx.restore();

    if (state !== "playing") {
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#f5eff7";
      ctx.font = "600 18px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        state === "over" ? `Koniec! Wynik: ${score} — kliknij, żeby zagrać` : "Kliknij lub Spacja, żeby wystartować",
        canvas.width / 2,
        canvas.height / 2
      );
    }

    requestAnimationFrame(loop);
  }

  loop();
}

/* ---------------- 11. EASTER EGGI ---------------- */
function initEasterEggs() {
  // 1. 5x kliknięcie w serduszko w stopce -> konfetti + tajna wiadomość
  const heart = document.getElementById("secret-heart");
  const modal = document.getElementById("secret-modal");
  const closeBtn = document.getElementById("secret-close");
  let clicks = 0;

  heart.addEventListener("click", () => {
    clicks += 1;
    if (clicks >= 5) {
      clicks = 0;
      launchConfetti(70);
      modal.classList.remove("hidden");
    }
  });

  closeBtn.addEventListener("click", () => modal.classList.add("hidden"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });

  // 2. Wpisanie "kocham" na klawiaturze -> deszcz konfetti
  let buffer = "";
  window.addEventListener("keydown", (e) => {
    if (document.activeElement.tagName === "INPUT") return;
    buffer = (buffer + e.key.toLowerCase()).slice(-6);
    if (buffer === "kocham") {
      buffer = "";
      launchConfetti(50);
    }
  });

  // 3. 3x kliknięcie w główny tytuł -> ukryty toast
  const title = document.querySelector(".hero-title");
  let titleClicks = 0;
  title.addEventListener("click", () => {
    titleClicks += 1;
    if (titleClicks === 3) {
      titleClicks = 0;
      title.textContent = "Kocham Cię najbardziej ♥";
      launchConfetti(35);
    }
  });
}

function launchConfetti(count) {
  const colors = ["#e86a92", "#f2c57c", "#ffffff", "#ff8fab", "#c94b76"];
  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    el.className = "confetti-piece";
    el.style.left = `${Math.random() * 100}vw`;
    el.style.background = colors[Math.floor(Math.random() * colors.length)];
    el.style.animationDuration = `${1.8 + Math.random() * 1.4}s`;
    el.style.animationDelay = `${Math.random() * 0.3}s`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }
}

/* ---------------- 12. WSPÓLNA BUCKET LIST ---------------- */
function initBucketList() {
  const listEl = document.getElementById("bucket-list");
  const form = document.getElementById("bucket-form");
  const input = document.getElementById("bucket-input");
  const STORAGE_KEY = "bucket_list_v1";

  let items = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  if (!items) {
    items = CONFIG.bucketList.map((text) => ({ text, done: false }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function render() {
    listEl.innerHTML = "";
    items.forEach((item, idx) => {
      const li = document.createElement("li");
      li.className = `bucket-item ${item.done ? "done" : ""}`;
      li.innerHTML = `
        <input type="checkbox" ${item.done ? "checked" : ""} />
        <span>${item.text}</span>
      `;
      li.addEventListener("click", (e) => {
        if (e.target.tagName !== "INPUT") {
          item.done = !item.done;
        } else {
          item.done = e.target.checked;
        }
        save();
        render();
      });
      listEl.appendChild(li);
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = input.value.trim();
    if (!val) return;
    items.unshift({ text: val, done: false });
    input.value = "";
    save();
    render();
  });

  render();
}

/* ---------------- 10. MINI-GRA: ŁAP TWARZE ---------------- */
function initCatchGame() {
  const canvas = document.getElementById("catch-canvas");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("catch-score");
  const livesEl = document.getElementById("catch-lives");
  const startBtn = document.getElementById("catch-start");

  const faceSrcs = [
    "zdj/twarzkacper1.jfif",
    "zdj/twarzkacper2.jfif",
    "zdj/twarzuziamemory.jfif",
    "zdj/twarzzuziamemory2.jfif"
  ];
  const faceImgs = faceSrcs.map((src) => {
    const img = new Image();
    img.src = src;
    return img;
  });

  let running = false;
  let basketX = canvas.width / 2;
  let items = [];
  let score = 0;
  let lives = 3;
  let frame = 0;

  function startGame() {
    running = true;
    items = [];
    score = 0;
    lives = 3;
    frame = 0;
    scoreEl.textContent = "0";
    livesEl.textContent = "3";
  }

  startBtn.addEventListener("click", startGame);

  function moveBasket(clientX) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    basketX = Math.max(40, Math.min(canvas.width - 40, (clientX - rect.left) * scaleX));
  }

  canvas.addEventListener("mousemove", (e) => moveBasket(e.clientX));
  canvas.addEventListener("touchmove", (e) => {
    e.preventDefault();
    moveBasket(e.touches[0].clientX);
  }, { passive: false });

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (running) {
      frame += 1;
      if (frame % 48 === 0) {
        items.push({
          x: 24 + Math.random() * (canvas.width - 48),
          y: -24,
          speed: 2.2 + Math.min(3, score * 0.08),
          img: faceImgs[Math.floor(Math.random() * faceImgs.length)]
        });
      }

      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.speed;

        // Złapany
        if (it.y + 18 >= canvas.height - 34 && Math.abs(it.x - basketX) < 46) {
          score += 1;
          scoreEl.textContent = score;
          items.splice(i, 1);
          continue;
        }

        // Spadł poza ekran
        if (it.y - 18 > canvas.height) {
          lives -= 1;
          livesEl.textContent = Math.max(0, lives);
          items.splice(i, 1);
          if (lives <= 0) {
            running = false;
          }
        }
      }
    }

    // Spadające twarze
    items.forEach((it) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(it.x, it.y, 20, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      if (it.img.complete && it.img.naturalWidth > 0) {
        ctx.drawImage(it.img, it.x - 20, it.y - 20, 40, 40);
      } else {
        ctx.fillStyle = "#e86a92";
        ctx.fill();
      }
      ctx.restore();
    });

    // Koszyk
    ctx.fillStyle = "#e86a92";
    ctx.beginPath();
    ctx.roundRect(basketX - 42, canvas.height - 28, 84, 14, 7);
    ctx.fill();

    if (!running) {
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#f5eff7";
      ctx.font = "600 17px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        lives <= 0 ? `Koniec gry! Wynik: ${score}` : "Kliknij 'Start / Od nowa', żeby zagrać",
        canvas.width / 2,
        canvas.height / 2
      );
    }

    requestAnimationFrame(loop);
  }

  loop();
}

/* ---------------- 11. EASTER EGGI ---------------- */
function initEasterEggs() {
  // 1. 5x kliknięcie w serduszko w stopce -> konfetti + tajna wiadomość
  const heart = document.getElementById("secret-heart");
  const modal = document.getElementById("secret-modal");
  const closeBtn = document.getElementById("secret-close");
  let clicks = 0;

  heart.addEventListener("click", () => {
    clicks += 1;
    if (clicks >= 5) {
      clicks = 0;
      launchConfetti(70);
      modal.classList.remove("hidden");
    }
  });

  closeBtn.addEventListener("click", () => modal.classList.add("hidden"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });

  // 2. Wpisanie "kocham" na klawiaturze -> deszcz konfetti
  let buffer = "";
  window.addEventListener("keydown", (e) => {
    if (document.activeElement.tagName === "INPUT") return;
    buffer = (buffer + e.key.toLowerCase()).slice(-6);
    if (buffer === "kocham") {
      buffer = "";
      launchConfetti(50);
    }
  });

  // 3. 3x kliknięcie w główny tytuł -> ukryty toast
  const title = document.querySelector(".hero-title");
  let titleClicks = 0;
  title.addEventListener("click", () => {
    titleClicks += 1;
    if (titleClicks === 3) {
      titleClicks = 0;
      title.textContent = "Kocham Cię najbardziej ♥";
      launchConfetti(35);
    }
  });
}

function launchConfetti(count) {
  const colors = ["#e86a92", "#f2c57c", "#ffffff", "#ff8fab", "#c94b76"];
  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    el.className = "confetti-piece";
    el.style.left = `${Math.random() * 100}vw`;
    el.style.background = colors[Math.floor(Math.random() * colors.length)];
    el.style.animationDuration = `${1.8 + Math.random() * 1.4}s`;
    el.style.animationDelay = `${Math.random() * 0.3}s`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }
}

/* ---------------- 12. WSPÓLNA BUCKET LIST ---------------- */
function initBucketList() {
  const listEl = document.getElementById("bucket-list");
  const form = document.getElementById("bucket-form");
  const input = document.getElementById("bucket-input");
  const STORAGE_KEY = "bucket_list_v1";

  let items = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  if (!items) {
    items = CONFIG.bucketList.map((text) => ({ text, done: false }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function render() {
    listEl.innerHTML = "";
    items.forEach((item, idx) => {
      const li = document.createElement("li");
      li.className = `bucket-item ${item.done ? "done" : ""}`;
      li.innerHTML = `
        <input type="checkbox" ${item.done ? "checked" : ""} />
        <span>${item.text}</span>
      `;
      li.addEventListener("click", (e) => {
        if (e.target.tagName !== "INPUT") {
          item.done = !item.done;
        } else {
          item.done = e.target.checked;
        }
        save();
        render();
      });
      listEl.appendChild(li);
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = input.value.trim();
    if (!val) return;
    items.unshift({ text: val, done: false });
    input.value = "";
    save();
    render();
  });

  render();
}
