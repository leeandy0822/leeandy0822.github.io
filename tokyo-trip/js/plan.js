/**
 * Flexible day–spot planner
 * Persists assignments: spotId → dayIndex (1–5) or 0 (unassigned)
 */
(function (global) {
  "use strict";

  const PLAN_KEY = "tokyo-trip-spot-plan-v1";
  let memoryMap = null;

  function getData() {
    return global.TOKYO_DATA || null;
  }

  function cloneDefaults(data) {
    const src = (data && data.planDefaults) || {};
    const out = {};
    Object.keys(src).forEach(function (id) {
      const v = src[id];
      out[id] = v == null ? 0 : Number(v);
    });
    return out;
  }

  function loadRaw() {
    try {
      if (typeof localStorage === "undefined") return null;
      const raw = localStorage.getItem(PLAN_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return null;
      return parsed.assignments && typeof parsed.assignments === "object"
        ? parsed.assignments
        : parsed;
    } catch (_) {
      return null;
    }
  }

  function saveAssignments(map) {
    memoryMap = Object.assign({}, map);
    try {
      if (typeof localStorage === "undefined") return;
      localStorage.setItem(
        PLAN_KEY,
        JSON.stringify({ v: 1, assignments: map, savedAt: Date.now() })
      );
    } catch (_) {
      /* ignore */
    }
  }

  function normalize(map, data) {
    const defaults = cloneDefaults(data);
    const unavailable = {};
    ((data && data.unavailableSpotIds) || []).forEach(function (id) {
      unavailable[id] = true;
    });
    const out = {};
    Object.keys(defaults).forEach(function (id) {
      if (unavailable[id]) return;
      let v = map && Object.prototype.hasOwnProperty.call(map, id) ? map[id] : defaults[id];
      v = Number(v);
      if (!v || v < 1 || v > 5) v = 0;
      out[id] = v;
    });
    return out;
  }

  function getAssignments() {
    const data = getData();
    if (memoryMap) return Object.assign({}, memoryMap);
    memoryMap = normalize(loadRaw(), data);
    return Object.assign({}, memoryMap);
  }

  function emitChanged(detail) {
    try {
      if (typeof document !== "undefined" && document.dispatchEvent) {
        document.dispatchEvent(
          new CustomEvent("tokyo:plan-changed", {
            detail: detail || {},
            bubbles: true
          })
        );
      }
    } catch (_) {
      /* ignore */
    }
  }

  function setSpotDay(spotId, dayIndex) {
    const data = getData();
    if (!data) return getAssignments();
    const unavailable = (data.unavailableSpotIds || []).indexOf(spotId) >= 0;
    if (unavailable) return getAssignments();
    const map = getAssignments();
    let v = Number(dayIndex);
    if (!v || v < 1 || v > 5) v = 0;
    map[spotId] = v;
    saveAssignments(map);
    emitChanged({ spotId: spotId, dayIndex: v });
    return map;
  }

  function resetToDefaults() {
    const data = getData();
    const map = cloneDefaults(data);
    memoryMap = null;
    saveAssignments(map);
    emitChanged({ reset: true });
    return map;
  }

  function dayOf(spotId) {
    const map = getAssignments();
    return map[spotId] || 0;
  }

  function spotsForDay(dayIndex) {
    const data = getData();
    const map = getAssignments();
    const d = Number(dayIndex);
    return ((data && data.spots) || []).filter(function (s) {
      return s && map[s.id] === d;
    });
  }

  function poolSpots() {
    const data = getData();
    const unavailable = {};
    ((data && data.unavailableSpotIds) || []).forEach(function (id) {
      unavailable[id] = true;
    });
    const defaults = (data && data.planDefaults) || {};
    return ((data && data.spots) || []).filter(function (s) {
      if (!s || !s.id || unavailable[s.id]) return false;
      return Object.prototype.hasOwnProperty.call(defaults, s.id);
    });
  }

  function titleForDay(dayIndex, fallbackTitle) {
    const spots = spotsForDay(dayIndex);
    if (!spots.length) return fallbackTitle || "Day" + dayIndex;
    const names = spots
      .slice(0, 3)
      .map(function (s) {
        return s.nameZh;
      });
    const more = spots.length > 3 ? "…" : "";
    return names.join("・") + more;
  }

  global.TokyoPlan = {
    getAssignments: getAssignments,
    setSpotDay: setSpotDay,
    resetToDefaults: resetToDefaults,
    dayOf: dayOf,
    spotsForDay: spotsForDay,
    poolSpots: poolSpots,
    titleForDay: titleForDay,
    PLAN_KEY: PLAN_KEY
  };
})(typeof window !== "undefined" ? window : globalThis);
