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
