/**
 * Station state machine module (Step 3).
 *
 * States per slot:
 * EMPTY -> COOKING -> READY -> BURNED -> EMPTY
 */
const Station = (() => {
  const SLOT_STATE = {
    EMPTY: "EMPTY",
    COOKING: "COOKING",
    READY: "READY",
    BURNED: "BURNED"
  };

  const COOK_SECONDS = {
    pan: 4,
    toaster: 3
  };

  const BURN_AFTER_READY_SECONDS = 6;

  function createSlot() {
    return {
      state: SLOT_STATE.EMPTY,
      ingredientId: null,
      cookRemaining: 0,
      readyElapsed: 0
    };
  }

  const stations = {
    pan: {
      id: "pan",
      slots: [createSlot()]
    },
    toaster: {
      id: "toaster",
      slots: [createSlot(), createSlot()]
    }
  };

  let hand = null;

  function getStationOrThrow(stationId) {
    const station = stations[stationId];
    if (!station) {
      throw new Error(`Unknown station: ${stationId}`);
    }
    return station;
  }

  function findFirstSlotByState(slots, state) {
    for (let i = 0; i < slots.length; i += 1) {
      if (slots[i].state === state) return i;
    }
    return -1;
  }

  function findReadyOrBurnedSlotIndex(station) {
    const readyIndex = findFirstSlotByState(station.slots, SLOT_STATE.READY);
    if (readyIndex !== -1) return readyIndex;

    return findFirstSlotByState(station.slots, SLOT_STATE.BURNED);
  }

  function toPublicSlot(slot, index) {
    return {
      index,
      state: slot.state,
      ingredientId: slot.ingredientId,
      cookRemaining: slot.cookRemaining,
      readyElapsed: slot.readyElapsed,
      glow: slot.state === SLOT_STATE.READY
    };
  }

  function load(stationId, ingredientId) {
    if (!ingredientId) {
      return { ok: false, reason: "ingredient_required" };
    }

    const station = getStationOrThrow(stationId);
    const emptyIndex = findFirstSlotByState(station.slots, SLOT_STATE.EMPTY);

    if (emptyIndex === -1) {
      return { ok: false, reason: "no_empty_slot", stationId };
    }

    const slot = station.slots[emptyIndex];
    slot.state = SLOT_STATE.COOKING;
    slot.ingredientId = ingredientId;
    slot.cookRemaining = COOK_SECONDS[stationId];
    slot.readyElapsed = 0;

    return {
      ok: true,
      stationId,
      slotIndex: emptyIndex,
      state: slot.state,
      ingredientId: slot.ingredientId,
      cookRemaining: slot.cookRemaining
    };
  }

  function tap(stationId) {
    const station = getStationOrThrow(stationId);
    const slotIndex = findReadyOrBurnedSlotIndex(station);

    if (slotIndex === -1) {
      const cookingIndex = findFirstSlotByState(station.slots, SLOT_STATE.COOKING);
      if (cookingIndex !== -1) {
        return { ok: false, reason: "not_ready_yet", stationId, slotIndex: cookingIndex };
      }
      return { ok: false, reason: "empty", stationId };
    }

    const slot = station.slots[slotIndex];

    if (slot.state === SLOT_STATE.READY) {
      if (hand !== null) {
        return { ok: false, reason: "hand_full", stationId, handIngredientId: hand.ingredientId };
      }

      hand = {
        ingredientId: slot.ingredientId,
        stationId,
        slotIndex
      };

      station.slots[slotIndex] = createSlot();

      return {
        ok: true,
        action: "pickup",
        stationId,
        slotIndex,
        hand: { ...hand }
      };
    }

    if (slot.state === SLOT_STATE.BURNED) {
      const discardedIngredientId = slot.ingredientId;
      station.slots[slotIndex] = createSlot();
      return {
        ok: true,
        action: "discard_burned",
        stationId,
        slotIndex,
        ingredientId: discardedIngredientId
      };
    }

    return { ok: false, reason: "invalid_state", stationId, slotIndex, state: slot.state };
  }

  function tick(deltaSeconds) {
    if (typeof deltaSeconds !== "number" || Number.isNaN(deltaSeconds) || deltaSeconds < 0) {
      throw new Error("tick requires a non-negative number of seconds");
    }

    const events = [];
    Object.keys(stations).forEach((stationId) => {
      const station = stations[stationId];
      station.slots.forEach((slot, index) => {
        if (slot.state === SLOT_STATE.COOKING) {
          slot.cookRemaining = Math.max(0, slot.cookRemaining - deltaSeconds);
          if (slot.cookRemaining === 0) {
            slot.state = SLOT_STATE.READY;
            slot.readyElapsed = 0;
            events.push({ type: "ready", stationId, slotIndex: index, ingredientId: slot.ingredientId });
          }
          return;
        }

        if (slot.state === SLOT_STATE.READY) {
          slot.readyElapsed += deltaSeconds;
          if (slot.readyElapsed >= BURN_AFTER_READY_SECONDS) {
            slot.state = SLOT_STATE.BURNED;
            events.push({ type: "burned", stationId, slotIndex: index, ingredientId: slot.ingredientId });
          }
        }
      });
    });

    return events;
  }

  function getState(stationId) {
    if (stationId) {
      const station = getStationOrThrow(stationId);
      return {
        id: station.id,
        cookSeconds: COOK_SECONDS[station.id],
        slots: station.slots.map(toPublicSlot),
        hand: hand ? { ...hand } : null
      };
    }

    return {
      stations: Object.values(stations).map((station) => ({
        id: station.id,
        cookSeconds: COOK_SECONDS[station.id],
        slots: station.slots.map(toPublicSlot)
      })),
      hand: hand ? { ...hand } : null
    };
  }

  function canPlaceHand(nextExpectedIngredientId) {
    return Boolean(hand && hand.ingredientId === nextExpectedIngredientId);
  }

  function placeFromHand(nextExpectedIngredientId) {
    if (!hand) {
      return { ok: false, reason: "hand_empty" };
    }

    if (hand.ingredientId !== nextExpectedIngredientId) {
      return {
        ok: false,
        reason: "wrong_next_ingredient",
        handIngredientId: hand.ingredientId,
        expectedIngredientId: nextExpectedIngredientId
      };
    }

    const placed = { ...hand };
    hand = null;
    return {
      ok: true,
      action: "place",
      ingredientId: placed.ingredientId,
      sourceStationId: placed.stationId,
      sourceSlotIndex: placed.slotIndex
    };
  }

  function clearHand() {
    hand = null;
  }

  function reset() {
    Object.values(stations).forEach((station) => {
      station.slots = station.slots.map(() => createSlot());
    });
    hand = null;
  }

  return {
    load,
    tap,
    tick,
    getState,
    canPlaceHand,
    placeFromHand,
    clearHand,
    reset
  };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = { Station };
}
