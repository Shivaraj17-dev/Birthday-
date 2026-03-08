// Main interactive birthday experience logic

document.addEventListener("DOMContentLoaded", () => {
  const screens = Array.from(document.querySelectorAll(".screen"));
  const dots = Array.from(document.querySelectorAll(".dot"));
  const backBtn = document.getElementById("back-btn");
  const nextBtn = document.getElementById("next-btn");
  const startBtn = document.getElementById("start-btn");
  const blowBtn = document.getElementById("blow-btn");
  const makeWishMsg = document.getElementById("make-wish-msg");
  const giftBox = document.getElementById("gift-box");
  const giftMessage = document.getElementById("gift-message");
  const typingTextEl = document.getElementById("typing-text");
  const confettiContainer = document.getElementById("confetti-container");
  const fireworksCanvas = document.getElementById("fireworks-canvas");
  const wishContinueBtn = document.getElementById("wish-continue-btn");
  const wishGuardText = document.getElementById("wish-guard-text");

  let currentScreen = 0;
  let wishConfirmed = false;

  // Typing animation for the welcome headline
  const typingMessage = "🎉 Happy Birthday Sandhya! 🎉";
  function runTypingAnimation() {
    typingTextEl.textContent = "";
    let index = 0;
    const speed = 90;

    function typeNext() {
      if (index <= typingMessage.length) {
        typingTextEl.textContent = typingMessage.slice(0, index);
        index += 1;
        setTimeout(typeNext, speed);
      }
    }

    typeNext();
  }

  // Screen navigation helpers
  function updateNavButtons() {
    backBtn.disabled = currentScreen === 0;
    const isLast = currentScreen === screens.length - 1;
    const isWishStepGuarded = currentScreen === 2 && !wishConfirmed;
    nextBtn.disabled = isLast || isWishStepGuarded;
  }

  function updateDots() {
    dots.forEach((dot, idx) => {
      if (idx === currentScreen) {
        dot.classList.add("dot-active");
      } else {
        dot.classList.remove("dot-active");
      }
    });
  }

  function showScreen(index) {
    if (index < 0 || index >= screens.length) return;

    screens[currentScreen].classList.remove("screen-active");
    currentScreen = index;
    screens[currentScreen].classList.add("screen-active");
    updateNavButtons();
    updateDots();

    if (currentScreen === 0) {
      runTypingAnimation();
    }

    if (currentScreen === screens.length - 1) {
      startFireworks();
    } else {
      stopFireworks();
    }
  }

  function goNext() {
    if (currentScreen === 2 && !wishConfirmed) {
      if (wishGuardText) {
        wishGuardText.classList.add("highlight-guard");
      }
      return;
    }
    if (currentScreen < screens.length - 1) {
      showScreen(currentScreen + 1);
    }
  }

  function goBack() {
    if (currentScreen > 0) {
      showScreen(currentScreen - 1);
    }
  }

  // Button navigation
  if (startBtn) {
    startBtn.addEventListener("click", () => {
      goNext();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      goNext();
    });
  }

  if (backBtn) {
    backBtn.addEventListener("click", () => {
      goBack();
    });
  }

  // Swipe navigation for mobile
  let touchStartX = 0;
  let touchStartY = 0;
  let touchEndX = 0;
  let touchEndY = 0;

  function handleTouchStart(e) {
    const touch = e.changedTouches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
  }

  function handleTouchEnd(e) {
    const touch = e.changedTouches[0];
    touchEndX = touch.clientX;
    touchEndY = touch.clientY;

    const dx = touchEndX - touchStartX;
    const dy = touchEndY - touchStartY;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);
    const swipeThreshold = 50;

    if (absDx > absDy && absDx > swipeThreshold) {
      if (dx < 0) {
        goNext();
      } else {
        goBack();
      }
    }
  }

  document.addEventListener("touchstart", handleTouchStart, { passive: true });
  document.addEventListener("touchend", handleTouchEnd, { passive: true });

  // Confirm wish step before allowing navigation forward
  if (wishContinueBtn) {
    wishContinueBtn.addEventListener("click", () => {
      wishConfirmed = true;
      if (wishGuardText) {
        wishGuardText.classList.remove("highlight-guard");
        wishGuardText.textContent = "Thank you for sharing your wish ✨";
      }
      updateNavButtons();
    });
  }

  // Confetti generation for celebrations
  function triggerConfetti() {
    if (!confettiContainer) return;
    confettiContainer.innerHTML = "";

    const colors = [
      "#f97316",
      "#22c55e",
      "#38bdf8",
      "#e879f9",
      "#facc15",
      "#fb7185",
    ];

    const pieces = 160;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < pieces; i += 1) {
      const piece = document.createElement("div");
      piece.className = "confetti-piece";
      const left = Math.random() * 100;
      const delay = Math.random() * 0.8;
      const durationOffset = Math.random() * 0.8;
      const color = colors[Math.floor(Math.random() * colors.length)];

      piece.style.left = `${left}vw`;
      piece.style.backgroundColor = color;
      piece.style.animationDelay = `${delay}s`;
      piece.style.animationDuration = `${2.6 + durationOffset}s`;
      piece.style.opacity = "1";

      fragment.appendChild(piece);
    }

    confettiContainer.appendChild(fragment);

    setTimeout(() => {
      confettiContainer.innerHTML = "";
    }, 4200);
  }

  // Candle interaction
  if (blowBtn) {
    blowBtn.addEventListener("click", () => {
      const cake = document.querySelector(".cake");
      if (cake && !cake.classList.contains("cake-blown")) {
        cake.classList.add("cake-blown");
        if (makeWishMsg) {
          makeWishMsg.textContent = "Make a Birthday Wish!";
          makeWishMsg.classList.remove("hidden");
        }
        triggerConfetti();
      }
    });
  }

  // Gift box interaction
  if (giftBox) {
    giftBox.addEventListener("click", () => {
      if (!giftBox.classList.contains("gift-box-opened")) {
        giftBox.classList.add("gift-box-opened");
        if (giftMessage) {
          giftMessage.classList.remove("hidden");
        }
        triggerConfetti();
      }
    });
  }

  // Fireworks animation on canvas
  let fwCtx = null;
  if (fireworksCanvas && fireworksCanvas.getContext) {
    fwCtx = fireworksCanvas.getContext("2d");
  }

  let fireworksActive = false;
  let fireworksRunning = false;
  let particles = [];
  let lastLaunchTime = 0;

  function resizeCanvas() {
    if (!fireworksCanvas) return;
    const { innerWidth, innerHeight } = window;
    fireworksCanvas.width = innerWidth;
    fireworksCanvas.height = innerHeight;
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function createFireworkBurst() {
    if (!fireworksCanvas) return;
    const x = Math.random() * fireworksCanvas.width;
    const y = Math.random() * (fireworksCanvas.height * 0.5);
    const colorsCount = 40 + Math.floor(Math.random() * 40);
    const hueBase = Math.floor(Math.random() * 360);

    for (let i = 0; i < colorsCount; i += 1) {
      const angle = (Math.PI * 2 * i) / colorsCount;
      const speed = 2 + Math.random() * 3.2;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      const hue = (hueBase + Math.random() * 60 - 30 + 360) % 360;
      particles.push({
        x,
        y,
        vx,
        vy,
        life: 0,
        maxLife: 60 + Math.random() * 20,
        alpha: 1,
        color: `hsl(${hue}, 90%, 60%)`,
      });
    }
  }

  function updateFireworks() {
    if (!fwCtx || !fireworksCanvas) return;

    fwCtx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);

    particles = particles.filter((p) => p.life < p.maxLife);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.03;
      p.life += 1;
      p.alpha = 1 - p.life / p.maxLife;

      fwCtx.save();
      fwCtx.globalCompositeOperation = "lighter";
      fwCtx.globalAlpha = p.alpha;
      fwCtx.fillStyle = p.color;
      fwCtx.beginPath();
      fwCtx.arc(p.x, p.y, 2.1, 0, Math.PI * 2);
      fwCtx.fill();
      fwCtx.restore();
    }
  }

  function fireworksLoop(timestamp) {
    if (!fireworksRunning) return;

    if (fireworksActive) {
      if (!lastLaunchTime || timestamp - lastLaunchTime > 520 + Math.random() * 600) {
        createFireworkBurst();
        lastLaunchTime = timestamp;
      }
      updateFireworks();
    } else if (particles.length > 0) {
      updateFireworks();
    } else if (fwCtx && fireworksCanvas) {
      fwCtx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
    }

    requestAnimationFrame(fireworksLoop);
  }

  function startFireworks() {
    if (!fwCtx) return;
    fireworksActive = true;
    if (!fireworksRunning) {
      fireworksRunning = true;
      requestAnimationFrame(fireworksLoop);
    }
  }

  function stopFireworks() {
    fireworksActive = false;
  }

  // Initialize first screen state and typing effect
  updateNavButtons();
  updateDots();
  runTypingAnimation();
  triggerConfetti();
});

