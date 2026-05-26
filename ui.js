(function () {
  "use strict";

  function ingredientSvg(id) {
    return (INGREDIENTS[id] && INGREDIENTS[id].svg) || "";
  }

  function renderStations(rootEl, stationState) {
    if (!rootEl) return;
    const stations = stationState.stations || [];
    rootEl.innerHTML = stations
      .map((station) => {
        const maxCook = station.cookSeconds;
        const slotsHtml = station.slots
          .map((slot) => {
            let label = "EMPTY";
            let timerRatio = 0;
            let classes = "slot";
            if (slot.state === "COOKING") {
              label = `COOKING ${slot.cookRemaining.toFixed(1)}s`;
              timerRatio = Math.max(0, Math.min(1, slot.cookRemaining / maxCook));
              classes += " cooking";
            }
            if (slot.state === "READY") {
              label = "READY ✅";
              classes += " ready";
            }
            if (slot.state === "BURNED") {
              label = "BURNED 🔥";
              classes += " burned";
            }

            return `
              <div class="${classes}">
                <div class="slot-label">${label}</div>
                <div class="slot-art">${slot.ingredientId ? ingredientSvg(slot.ingredientId) : ""}</div>
                ${slot.state === "COOKING" ? `<div class="timer-track"><div class="timer-bar" style="width:${timerRatio * 100}%"></div></div>` : ""}
              </div>`;
          })
          .join("");
        return `<article class="station"><h4>${station.id.toUpperCase()}</h4><div class="slots">${slotsHtml}</div></article>`;
      })
      .join("");

    const hand = stationState.hand;
    if (hand) {
      rootEl.innerHTML += `<p><strong>Hand:</strong> ${INGREDIENTS[hand.ingredientId].label}</p>`;
    } else {
      rootEl.innerHTML += `<p><strong>Hand:</strong> Empty</p>`;
    }
  }

  window.GameUI = { renderStations };
})();
