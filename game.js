(() => {
  "use strict";

  const GAME_STATES = {
    MAIN_MENU: "MAIN_MENU",
    PLAYING: "PLAYING",
    CUSTOMER_SUCCESS: "CUSTOMER_SUCCESS",
    CUSTOMER_FAILED: "CUSTOMER_FAILED",
    GAME_OVER: "GAME_OVER"
  };

  const MAX_LIVES = 3;
  const MAX_MISTAKES_PER_CUSTOMER = 3;
  const HIGH_SCORE_KEY = "sandwich_shop_high_score";

  const state = {
    gameState: GAME_STATES.MAIN_MENU,
    score: 0,
    highScore: 0,
    lives: MAX_LIVES,
    mistakes: 0,
    currentRecipe: null,
    builtIngredients: [],
    timerRemaining: 0,
    timerMax: 0,
    lastTick: 0,
    rafId: null
  };

  const el = {
    mainMenu: document.getElementById("main-menu"),
    gameScreen: document.getElementById("game-screen"),
    gameOver: document.getElementById("game-over"),
    playBtn: document.getElementById("play-btn"),
    playAgainBtn: document.getElementById("play-again-btn"),
    backMenuBtn: document.getElementById("back-menu-btn"),
    menuHighScore: document.getElementById("menu-high-score"),
    score: document.getElementById("score"),
    highScore: document.getElementById("high-score"),
    lives: document.getElementById("lives"),
    orderName: document.getElementById("order-name"),
    orderSequence: document.getElementById("order-sequence"),
    timerText: document.getElementById("timer-text"),
    timerBar: document.getElementById("timer-bar"),
    feedback: document.getElementById("feedback"),
    sandwichStack: document.getElementById("sandwich-stack"),
    ingredientButtons: document.getElementById("ingredient-buttons"),
    undoBtn: document.getElementById("undo-btn"),
    serveBtn: document.getElementById("serve-btn"),
    finalScore: document.getElementById("final-score"),
    finalHighScore: document.getElementById("final-high-score"),
    tapPanBtn: document.getElementById("tap-pan"),
    tapToasterBtn: document.getElementById("tap-toaster"),
    placeBtn: document.getElementById("place-btn"),
    stationStatus: document.getElementById("station-status")
  };

  function init() {
    loadHighScore();
    buildIngredientButtons();
    bindEvents();
    showScreen(GAME_STATES.MAIN_MENU);
    updateHUD();
  }

  function bindEvents() {
    el.playBtn.addEventListener("click", startNewGame);
    el.playAgainBtn.addEventListener("click", startNewGame);
    el.backMenuBtn.addEventListener("click", () => showScreen(GAME_STATES.MAIN_MENU));
    el.undoBtn.addEventListener("click", undoIngredient);
    el.serveBtn.addEventListener("click", serveSandwich);
    el.tapPanBtn.addEventListener("click", () => onStationTap("pan"));
    el.tapToasterBtn.addEventListener("click", () => onStationTap("toaster"));
    el.placeBtn.addEventListener("click", placeFromHand);
  }

  function showScreen(screen) {
    state.gameState = screen;
    el.mainMenu.hidden = screen !== GAME_STATES.MAIN_MENU;
    el.gameScreen.hidden = screen !== GAME_STATES.PLAYING;
    el.gameOver.hidden = screen !== GAME_STATES.GAME_OVER;
  }

  function buildIngredientButtons() {
    el.ingredientButtons.innerHTML = "";
    Object.keys(INGREDIENTS).forEach((id) => {
      const ingredient = INGREDIENTS[id];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn";
      btn.dataset.ingredientId = id;
      btn.innerHTML = `${ingredient.svg}<span>${ingredient.label}</span>`;
      btn.addEventListener("click", () => onIngredientTap(id));
      el.ingredientButtons.appendChild(btn);
    });
  }

  function startNewGame() {
    state.score = 0;
    state.lives = MAX_LIVES;
    updateHUD();
    showScreen(GAME_STATES.PLAYING);
    nextCustomer();
  }

  function nextCustomer() {
    state.currentRecipe = RECIPES[Math.floor(Math.random() * RECIPES.length)];
    state.builtIngredients = [];
    state.mistakes = 0;
    state.timerMax = state.currentRecipe.time_limit;
    state.timerRemaining = state.currentRecipe.time_limit;
    Station.reset();

    renderOrder();
    renderStack();
    renderStationUI();
    refreshPlaceButton();
    setFeedback("Customer is waiting...", "");
    el.serveBtn.disabled = true;
    startTimer();
  }

  function renderOrder() {
    el.orderName.textContent = state.currentRecipe.name;
    el.orderSequence.textContent = state.currentRecipe.ingredients.map((id) => INGREDIENTS[id].label).join(" → ");
  }

  function onIngredientTap(ingredientId) {
    if (state.gameState !== GAME_STATES.PLAYING) return;

    const ingredient = INGREDIENTS[ingredientId];
    const expected = getNextExpectedIngredient();

    if (ingredient.raw && ingredient.station) {
      const result = Station.load(ingredient.station, ingredientId);
      if (!result.ok) {
        if (result.reason === "no_empty_slot") {
          setFeedback("Station is busy right now.", "bad");
        }
      } else {
        const verb = ingredient.station === "pan" ? "Cooking" : "Toasting";
        setFeedback(`${ingredient.station === "pan" ? "🍳" : "🍞"} ${verb} ${ingredient.label}...`, "");
      }
      renderStationUI();
      refreshPlaceButton();
      return;
    }

    if (ingredientId === expected) {
      state.builtIngredients.push(ingredientId);
      renderStack();
      setFeedback("Nice! Correct ingredient.", "good");
      if (isSandwichComplete()) {
        el.serveBtn.disabled = false;
        setFeedback("Sandwich complete! Tap Serve.", "good");
      }
    } else {
      applyMistake();
    }
  }

  function onStationTap(stationId) {
    if (state.gameState !== GAME_STATES.PLAYING) return;
    const result = Station.tap(stationId);

    if (result.action === "pickup") {
      setFeedback(`Picked up ${INGREDIENTS[result.hand.ingredientId].label}!`, "good");
    } else if (result.reason === "not_ready_yet") {
      setFeedback("⏳ Not ready yet!", "bad");
    } else if (result.action === "discard_burned") {
      setFeedback("🔥 Burned! Discarded.", "bad");
    }

    renderStationUI();
    refreshPlaceButton();
  }

  function placeFromHand() {
    const expected = getNextExpectedIngredient();
    const result = Station.placeFromHand(expected);

    if (result.ok) {
      state.builtIngredients.push(result.ingredientId);
      renderStack();
      setFeedback(`Placed ${INGREDIENTS[result.ingredientId].label}.`, "good");
      if (isSandwichComplete()) {
        el.serveBtn.disabled = false;
        setFeedback("Sandwich complete! Tap Serve.", "good");
      }
    } else {
      setFeedback("That ingredient is not next in the recipe.", "bad");
    }

    renderStationUI();
    refreshPlaceButton();
  }

  function getNextExpectedIngredient() {
    return state.currentRecipe.ingredients[state.builtIngredients.length];
  }

  function refreshPlaceButton() {
    const expected = getNextExpectedIngredient();
    const canPlace = state.gameState === GAME_STATES.PLAYING && Station.canPlaceHand(expected);
    el.placeBtn.hidden = !canPlace;
  }

  function applyMistake() {
    state.mistakes += 1;
    setFeedback(`Oops! Wrong ingredient. Mistakes: ${state.mistakes}/${MAX_MISTAKES_PER_CUSTOMER}`, "bad");
    if (state.mistakes >= MAX_MISTAKES_PER_CUSTOMER) {
      failCustomer("Too many mistakes! Customer left.");
    }
  }

  function undoIngredient() {
    if (state.gameState !== GAME_STATES.PLAYING || state.builtIngredients.length === 0) return;
    state.builtIngredients.pop();
    el.serveBtn.disabled = true;
    renderStack();
    refreshPlaceButton();
  }

  function isSandwichComplete() {
    return state.builtIngredients.length === state.currentRecipe.ingredients.length;
  }

  function serveSandwich() {
    if (!isSandwichComplete()) return;
    const reward = state.currentRecipe.reward_coins;
    const scoreGained = reward + Math.floor(reward * (state.timerRemaining / state.timerMax));
    state.score += scoreGained;
    stopTimer();
    updateHUD();
    setFeedback(`Served! +${scoreGained} points`, "good");
    setTimeout(nextCustomer, 900);
  }

  function startTimer() {
    stopTimer();
    state.lastTick = performance.now();

    function tick(now) {
      if (state.gameState !== GAME_STATES.PLAYING) return;
      const delta = (now - state.lastTick) / 1000;
      state.lastTick = now;

      state.timerRemaining = Math.max(0, state.timerRemaining - delta);
      const events = Station.tick(delta);
      for (const event of events) {
        if (event.type === "ready") setFeedback(`✅ ${INGREDIENTS[event.ingredientId].label} is ready!`, "good");
        if (event.type === "burned") setFeedback(`🔥 ${INGREDIENTS[event.ingredientId].label} burned!`, "bad");
      }

      updateTimerUI();
      renderStationUI();
      refreshPlaceButton();

      if (state.timerRemaining <= 0) {
        failCustomer("Time's up! Customer left.");
        return;
      }

      state.rafId = requestAnimationFrame(tick);
    }

    updateTimerUI();
    state.rafId = requestAnimationFrame(tick);
  }

  function renderStationUI() {
    GameUI.renderStations(el.stationStatus, Station.getState());
  }

  function stopTimer() {
    if (state.rafId) cancelAnimationFrame(state.rafId);
    state.rafId = null;
  }

  function updateTimerUI() {
    el.timerText.textContent = `${state.timerRemaining.toFixed(1)}s`;
    const ratio = state.timerMax ? state.timerRemaining / state.timerMax : 0;
    el.timerBar.style.width = `${Math.max(0, ratio * 100)}%`;
  }

  function renderStack() {
    el.sandwichStack.innerHTML = "";
    state.builtIngredients.forEach((id) => {
      const layer = document.createElement("div");
      layer.className = "stack-layer";
      layer.innerHTML = `${INGREDIENTS[id].svg}<span>${INGREDIENTS[id].label}</span>`;
      el.sandwichStack.appendChild(layer);
    });
  }

  function failCustomer(message) {
    stopTimer();
    state.lives -= 1;
    setFeedback(message, "bad");
    updateHUD();
    if (state.lives <= 0) {
      endGame();
      return;
    }
    setTimeout(nextCustomer, 1000);
  }

  function updateHUD() {
    if (state.score > state.highScore) {
      state.highScore = state.score;
      localStorage.setItem(HIGH_SCORE_KEY, String(state.highScore));
    }
    el.score.textContent = state.score;
    el.highScore.textContent = state.highScore;
    el.menuHighScore.textContent = state.highScore;
    el.lives.textContent = "❤️".repeat(Math.max(0, state.lives));
  }

  function loadHighScore() {
    const saved = Number(localStorage.getItem(HIGH_SCORE_KEY) || 0);
    state.highScore = Number.isFinite(saved) ? saved : 0;
  }

  function endGame() {
    showScreen(GAME_STATES.GAME_OVER);
    el.finalScore.textContent = state.score;
    el.finalHighScore.textContent = state.highScore;
  }

  function setFeedback(message, tone) {
    el.feedback.textContent = message;
    el.feedback.className = tone;
  }

  init();
})();
