/**
 * Module B — Itinerary + weather + flexible spot planner UI
 * Mounts: #weatherStrip, #dayAccordion, #spotsRoot, #spotDayFilter
 */
(function () {
  "use strict";

  const WX_ICONS = {
    sunny:
      '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
    partly_cloudy:
      '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="9" cy="9" r="3.2" fill="currentColor"/><path d="M8 18h9.5a3.5 3.5 0 0 0 .2-7 5 5 0 0 0-9.4 1.4A3.8 3.8 0 0 0 8 18z" fill="currentColor" opacity="0.85"/></svg>',
    overcast:
      '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 18h10.5a3.5 3.5 0 0 0 .3-7 5.2 5.2 0 0 0-10.1 1.2A4 4 0 0 0 7 18z" fill="currentColor"/></svg>',
    patchy_rain:
      '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 14h10.5a3.5 3.5 0 0 0 .3-7 5.2 5.2 0 0 0-10.1 1.2A4 4 0 0 0 7 14z" fill="currentColor"/><path d="M9 17v3M12 16.5v3M15 17v3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    rain:
      '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 13h10.5a3.5 3.5 0 0 0 .3-7 5.2 5.2 0 0 0-10.1 1.2A4 4 0 0 0 7 13z" fill="currentColor"/><path d="M8 16v4M12 15.5v4M16 16v4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
  };

  let openDayIndex = 1;
  let spotFilter = "all";
  let highlightSpotId = null;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getData() {
    const d = window.TOKYO_DATA;
    if (!d) {
      console.error("[itinerary] TOKYO_DATA missing");
      return null;
    }
    return d;
  }

  function plan() {
    return window.TokyoPlan || null;
  }

  function wxClass(condition) {
    const known = ["sunny", "partly_cloudy", "overcast", "patchy_rain", "rain"];
    return known.indexOf(condition) >= 0 ? condition : "overcast";
  }

  function wxIcon(condition) {
    return WX_ICONS[wxClass(condition)] || WX_ICONS.overcast;
  }

  function isRainy(condition) {
    return condition === "rain" || condition === "patchy_rain";
  }

  function foodIdsOf(spot) {
    if (!spot) return [];
    return spot.nearbyFoodIds || spot.localFoodIds || [];
  }

  function resolveFood(data, foodId) {
    return (data.foods || []).find(function (f) {
      return f.id === foodId;
    });
  }

  function foodMiniHtml(data, foodId) {
    const food = resolveFood(data, foodId);
    const label = food ? food.nameZh : "見美食 tab";
    return (
      '<button type="button" class="food-mini" data-food-id="' +
      esc(foodId) +
      '" aria-label="查看美食：' +
      esc(label) +
      '">' +
      esc(label) +
      "</button>"
    );
  }

  function weatherByDay(data, dayIndex) {
    return (data.weatherDays || []).find(function (w) {
      return w.dayIndex === dayIndex;
    });
  }

  function assignedSpots(dayIndex) {
    const p = plan();
    if (p) return p.spotsForDay(dayIndex);
    const data = getData();
    const day = (data.days || []).find(function (d) {
      return d.dayIndex === dayIndex;
    });
    return (day && day.spotIds || [])
      .map(function (id) {
        return (data.spots || []).find(function (s) {
          return s.id === id;
        });
      })
      .filter(Boolean);
  }

  function renderWeatherStrip(root, data) {
    const days = data.weatherDays || [];
    if (!days.length) {
      root.innerHTML = '<p class="weather-empty">天氣資料尚未載入</p>';
      return;
    }
    root.innerHTML = days
      .map(function (w) {
        const cls = wxClass(w.condition);
        return (
          '<button type="button" class="weather-chip wx-' +
          cls +
          '" data-day-index="' +
          w.dayIndex +
          '" aria-label="' +
          esc(w.labelZh) +
          " " +
          esc(w.conditionZh) +
          '">' +
          '<span class="wx-icon" style="color:var(--wx,var(--navy-700));display:inline-flex;justify-content:center">' +
          wxIcon(w.condition) +
          "</span>" +
          "<strong>Day" +
          w.dayIndex +
          "</strong>" +
          '<span class="wx-temps">' +
          w.highC +
          "° / " +
          w.lowC +
          "°</span>" +
          '<span class="wx-cond" style="display:block;font-size:10px;margin-top:2px">' +
          esc(w.conditionZh) +
          "</span>" +
          "</button>"
        );
      })
      .join("");
  }

  function filterBlocks(blocks, dayIndex) {
    const spots = assignedSpots(dayIndex);
    const ids = {};
    spots.forEach(function (s) {
      ids[s.id] = true;
    });
    return (blocks || []).filter(function (b) {
      if (!b.spotId) return true;
      return Boolean(ids[b.spotId]);
    });
  }

  function renderBlocks(blocks, weather) {
    const rainy = weather && isRainy(weather.condition);
    if (!blocks || !blocks.length) {
      return '<p class="fine-print">這天尚未安排景點。到「景點」頁把想去的點指到 Day 即可。</p>';
    }
    return (
      '<ol class="day-actions" style="list-style:none;margin:0;padding:0;display:grid;gap:12px">' +
      blocks
        .map(function (b) {
          const showAlt = Boolean(b.indoorAltZh);
          return (
            '<li class="day-block" style="display:grid;grid-template-columns:88px 1fr;gap:8px">' +
            '<div class="day-block-time" style="font-size:12px;font-weight:700;color:var(--navy-800)">' +
            esc(b.timeZh) +
            "</div>" +
            "<div>" +
            '<strong style="font-size:14px;color:var(--navy-900)">' +
            esc(b.titleZh) +
            "</strong>" +
            '<p style="margin:4px 0 0;font-size:13px;color:var(--ink-soft)">' +
            esc(b.bodyZh) +
            "</p>" +
            (showAlt
              ? '<p class="day-block-alt" style="margin:8px 0 0;padding:8px 10px;border-radius:10px;background:rgba(74,127,168,0.1);font-size:12px;color:var(--ink-soft)"><strong style="display:block;color:#3D6F9C;font-size:11px;margin-bottom:2px">室內備案</strong>' +
                esc(b.indoorAltZh) +
                "</p>"
              : "") +
            "</div>" +
            "</li>"
          );
        })
        .join("") +
      "</ol>"
    );
  }

  function spotChipsHtml(spots) {
    if (!spots.length) {
      return '<p class="fine-print" style="margin:0">尚未指派景點 — 打開「景點」分頁選擇 Day</p>';
    }
    return (
      '<div class="day-spot-chips">' +
      spots
        .map(function (s) {
          const thumb = s.imageUrl
            ? '<img class="spot-chip-img" src="' +
              esc(s.imageUrl) +
              '" alt="" loading="lazy" width="28" height="28" />'
            : "";
          return (
            '<button type="button" class="spot-chip" data-goto-spot="' +
            esc(s.id) +
            '">' +
            thumb +
            '<span>' +
            esc(s.nameZh) +
            "</span></button>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function spotPhotoHtml(spot) {
    if (!spot || !spot.imageUrl) return "";
    const alt = spot.imageAltZh || spot.nameZh || "";
    return (
      '<div class="spot-card-photo">' +
      '<img src="' +
      esc(spot.imageUrl) +
      '" alt="' +
      esc(alt) +
      '" loading="lazy" decoding="async" width="960" height="640" />' +
      "</div>"
    );
  }

  function mapsLinksHtml(spot) {
    const links = [];
    if (spot.mapsUrl) links.push({ labelZh: "在地圖開啟景點", url: spot.mapsUrl });
    (spot.mapsLinks || []).forEach(function (l) {
      if (l && l.url) links.push(l);
    });
    const seen = {};
    const uniq = links.filter(function (l) {
      if (seen[l.url]) return false;
      seen[l.url] = true;
      return true;
    });
    if (!uniq.length) return "";
    return (
      '<div class="spot-maps">' +
      '<strong class="spot-maps-title">地圖／路線</strong>' +
      uniq
        .map(function (l) {
          return (
            '<a class="maps-link spot-maps-link" href="' +
            esc(l.url) +
            '" target="_blank" rel="noopener noreferrer">' +
            esc(l.labelZh || "開啟地圖") +
            "</a>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function dayAssignerHtml(spotId, currentDay) {
    const buttons = [0, 1, 2, 3, 4, 5]
      .map(function (d) {
        const label = d === 0 ? "不排" : "D" + d;
        const on = Number(currentDay) === d;
        return (
          '<button type="button" class="day-assign-btn' +
          (on ? " active" : "") +
          '" data-assign-spot="' +
          esc(spotId) +
          '" data-assign-day="' +
          d +
          '" aria-pressed="' +
          (on ? "true" : "false") +
          '">' +
          label +
          "</button>"
        );
      })
      .join("");
    return '<div class="day-assigner" role="group" aria-label="安排到哪一天">' + buttons + "</div>";
  }

  function renderSpotCard(data, spot, weather, opts) {
    opts = opts || {};
    const ids = foodIdsOf(spot);
    const rainy = weather && isRainy(weather.condition);
    const outdoorNote =
      rainy && spot.outdoor
        ? '<p style="margin:6px 0 0;font-size:12px;color:#3D6F9C">今日偏雨：戶外景點請縮短停留或改走覆蓋動線。</p>'
        : "";
    const foodsHtml =
      ids.length > 0
        ? ids
            .map(function (id) {
              return foodMiniHtml(data, id);
            })
            .join("")
        : '<p style="margin:6px 0 0;font-size:12px;color:var(--muted)">當地美食見「美食」分頁</p>';

    const timeHtml = spot.bestTimeZh
      ? '<p class="spot-best-time"><strong>建議時段</strong> ' +
        esc(spot.bestTimeZh) +
        "</p>"
      : "";
    const bookHtml = spot.bookingUrl
      ? '<a class="maps-link spot-book-link" href="' +
        esc(spot.bookingUrl) +
        '" target="_blank" rel="noopener noreferrer">線上預約／購票</a>'
      : "";

    const p = plan();
    const dayNow = p ? p.dayOf(spot.id) : 0;
    const assignHtml = opts.showAssigner !== false ? dayAssignerHtml(spot.id, dayNow) : "";
    const dayBadge =
      dayNow > 0
        ? '<span class="spot-day-badge">Day' + dayNow + "</span>"
        : '<span class="spot-day-badge muted">未安排</span>';

    const hi = highlightSpotId === spot.id ? " is-highlight" : "";

    return (
      '<article class="spot-card' +
      hi +
      '" id="spot-card-' +
      esc(spot.id) +
      '" data-spot-id="' +
      esc(spot.id) +
      '">' +
      spotPhotoHtml(spot) +
      '<div class="spot-card-head">' +
      "<h4>" +
      esc(spot.nameZh) +
      (spot.areaZh
        ? ' <span style="font-weight:500;font-size:12px;color:var(--muted)">' +
          esc(spot.areaZh) +
          "</span>"
        : "") +
      "</h4>" +
      dayBadge +
      "</div>" +
      '<p style="margin:0;font-size:13px;color:var(--ink-soft)">' +
      esc(spot.summaryZh || "") +
      "</p>" +
      outdoorNote +
      timeHtml +
      assignHtml +
      '<div class="route-box"><strong>推薦路線</strong><p style="margin:0">' +
      esc(spot.recommendedRouteZh) +
      "</p></div>" +
      mapsLinksHtml(spot) +
      bookHtml +
      '<div style="margin-top:8px"><strong style="display:block;font-size:11px;letter-spacing:0.04em;color:var(--vermillion-deep)">當地美食</strong>' +
      foodsHtml +
      "</div>" +
      "</article>"
    );
  }

  function dynamicTitle(day) {
    const p = plan();
    if (p) return p.titleForDay(day.dayIndex, day.titleZh);
    return day.titleZh;
  }

  function renderDayItem(data, day, open) {
    const weather = weatherByDay(data, day.dayIndex);
    const cls = weather ? wxClass(weather.condition) : "overcast";
    const badge = weather
      ? '<span class="wx-badge wx-' +
        cls +
        '" style="display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:600;color:var(--wx,var(--ink-soft));margin-top:4px">' +
        wxIcon(weather.condition) +
        " " +
        esc(weather.conditionZh) +
        " · " +
        weather.highC +
        "°/" +
        weather.lowC +
        "°</span>"
      : "";

    const spots = assignedSpots(day.dayIndex);
    const blocks = filterBlocks(day.blocks, day.dayIndex);

    return (
      '<div class="day-item' +
      (open ? " open" : "") +
      '" data-day-index="' +
      day.dayIndex +
      '">' +
      '<button type="button" class="day-header day-item-toggle" aria-expanded="' +
      (open ? "true" : "false") +
      '" id="day-toggle-' +
      day.dayIndex +
      '" style="width:100%;border:0;background:transparent;text-align:left">' +
      "<span>" +
      "<strong>Day" +
      day.dayIndex +
      " · " +
      esc(dynamicTitle(day)) +
      "</strong>" +
      '<span style="display:block;font-size:12px;font-weight:500;color:var(--muted);margin-top:2px">' +
      esc(day.themeZh || "") +
      "</span>" +
      badge +
      "</span>" +
      '<span style="flex-shrink:0;font-size:12px;font-weight:700;color:var(--vermillion)">怎麼行動</span>' +
      "</button>" +
      '<div class="day-body day-item-panel" role="region" aria-labelledby="day-toggle-' +
      day.dayIndex +
      '">' +
      '<p style="margin:12px 0;font-size:13px;color:var(--ink-soft)">' +
      esc(day.weatherAwareNoteZh || (weather && weather.planningTipZh) || "") +
      "</p>" +
      '<h4 style="margin:0 0 8px;font-size:13px;font-family:var(--font-display);color:var(--navy-900)">今日景點</h4>' +
      spotChipsHtml(spots) +
      '<h4 style="margin:16px 0 10px;font-size:13px;font-family:var(--font-display);color:var(--navy-900)">怎麼行動</h4>' +
      renderBlocks(blocks, weather) +
      "</div>" +
      "</div>"
    );
  }

  function renderAccordion(root, data, openDay) {
    const days = (data.days || []).slice().sort(function (a, b) {
      return a.dayIndex - b.dayIndex;
    });
    if (!days.length) {
      root.innerHTML = '<p class="day-empty">行程資料尚未載入</p>';
      return;
    }
    const active = openDay || openDayIndex || 1;
    openDayIndex = active;
    root.innerHTML = days
      .map(function (day) {
        return renderDayItem(data, day, day.dayIndex === active);
      })
      .join("");
  }

  function renderSpotsCatalog() {
    const root = document.getElementById("spotsRoot");
    const filterRoot = document.getElementById("spotDayFilter");
    const data = getData();
    if (!root || !data) return;

    const p = plan();
    const pool = p ? p.poolSpots() : data.spots || [];
    const assignments = p ? p.getAssignments() : {};

    if (filterRoot) {
      const filters = ["all", "0", "1", "2", "3", "4", "5"];
      filterRoot.innerHTML = filters
        .map(function (f) {
          const label =
            f === "all" ? "全部" : f === "0" ? "未安排" : "Day" + f;
          const on = String(spotFilter) === String(f);
          return (
            '<button type="button" class="cat-tab' +
            (on ? " active" : "") +
            '" data-spot-filter="' +
            f +
            '" role="tab" aria-selected="' +
            (on ? "true" : "false") +
            '">' +
            label +
            "</button>"
          );
        })
        .join("");
    }

    let list = pool.slice();
    if (spotFilter !== "all") {
      const want = Number(spotFilter);
      list = list.filter(function (s) {
        const d = assignments[s.id] || 0;
        return d === want;
      });
    }

    // group: unassigned first when all, else by day order within filter
    list.sort(function (a, b) {
      const da = assignments[a.id] || 0;
      const db = assignments[b.id] || 0;
      if (da !== db) {
        if (da === 0) return 1;
        if (db === 0) return -1;
        return da - db;
      }
      return String(a.nameZh).localeCompare(String(b.nameZh), "zh-Hant");
    });

    if (!list.length) {
      root.innerHTML = '<p class="fine-print">此篩選沒有景點。</p>';
      return;
    }

    let html = "";
    let lastGroup = null;
    list.forEach(function (spot) {
      const d = assignments[spot.id] || 0;
      const group = d === 0 ? "未安排（可選）" : "Day" + d;
      if (group !== lastGroup) {
        html += '<h4 class="spots-group-title">' + esc(group) + "</h4>";
        lastGroup = group;
      }
      const weather = d ? weatherByDay(data, d) : null;
      html += renderSpotCard(data, spot, weather, { showAssigner: true });
    });
    root.innerHTML = html;

    if (highlightSpotId) {
      const el = document.getElementById("spot-card-" + highlightSpotId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(function () {
          highlightSpotId = null;
          el.classList.remove("is-highlight");
        }, 2200);
      }
    }
  }

  function setOpenDay(accordion, dayIndex) {
    openDayIndex = Number(dayIndex);
    accordion.querySelectorAll(".day-item").forEach(function (item) {
      const on = Number(item.getAttribute("data-day-index")) === Number(dayIndex);
      item.classList.toggle("open", on);
      const btn = item.querySelector(".day-item-toggle");
      if (btn) btn.setAttribute("aria-expanded", on ? "true" : "false");
    });
    const openEl = accordion.querySelector(".day-item.open");
    if (openEl) openEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function gotoFood(foodId) {
    document.dispatchEvent(
      new CustomEvent("tokyo:goto-food", {
        detail: { foodId: foodId },
        bubbles: true
      })
    );
  }

  function gotoSpot(spotId) {
    highlightSpotId = spotId;
    document.dispatchEvent(
      new CustomEvent("tokyo:goto-tab", {
        detail: { tab: "spots" },
        bubbles: true
      })
    );
    setTimeout(renderSpotsCatalog, 50);
  }

  function refreshAll() {
    const data = getData();
    const weatherStrip = document.getElementById("weatherStrip");
    const accordion = document.getElementById("dayAccordion");
    if (!data || !weatherStrip || !accordion) return;
    renderWeatherStrip(weatherStrip, data);
    renderAccordion(accordion, data, openDayIndex);
    const chip = weatherStrip.querySelector(
      '.weather-chip[data-day-index="' + openDayIndex + '"]'
    );
    weatherStrip.querySelectorAll(".weather-chip").forEach(function (c) {
      c.classList.toggle("active", c === chip);
    });
    renderSpotsCatalog();
  }

  function bind(weatherStrip, accordion) {
    weatherStrip.addEventListener("click", function (e) {
      const chip = e.target.closest(".weather-chip");
      if (!chip) return;
      const dayIndex = Number(chip.getAttribute("data-day-index"));
      weatherStrip.querySelectorAll(".weather-chip").forEach(function (c) {
        c.classList.toggle("active", c === chip);
      });
      setOpenDay(accordion, dayIndex);
    });

    accordion.addEventListener("click", function (e) {
      const spotChip = e.target.closest("[data-goto-spot]");
      if (spotChip) {
        e.preventDefault();
        gotoSpot(spotChip.getAttribute("data-goto-spot"));
        return;
      }
      const foodBtn = e.target.closest(".food-mini");
      if (foodBtn) {
        e.preventDefault();
        gotoFood(foodBtn.getAttribute("data-food-id"));
        return;
      }
      const toggle = e.target.closest(".day-item-toggle");
      if (!toggle) return;
      const item = toggle.closest(".day-item");
      if (!item) return;
      const dayIndex = Number(item.getAttribute("data-day-index"));
      const wasOpen = item.classList.contains("open");
      if (wasOpen) {
        setOpenDay(accordion, -1);
        weatherStrip.querySelectorAll(".weather-chip").forEach(function (c) {
          c.classList.remove("active");
        });
      } else {
        setOpenDay(accordion, dayIndex);
        const chip = weatherStrip.querySelector(
          '.weather-chip[data-day-index="' + dayIndex + '"]'
        );
        weatherStrip.querySelectorAll(".weather-chip").forEach(function (c) {
          c.classList.toggle("active", c === chip);
        });
      }
    });

    const spotsPanel = document.getElementById("panel-spots");
    if (spotsPanel) {
      spotsPanel.addEventListener("click", function (e) {
        const filterBtn = e.target.closest("[data-spot-filter]");
        if (filterBtn) {
          spotFilter = filterBtn.getAttribute("data-spot-filter");
          renderSpotsCatalog();
          return;
        }
        const assignBtn = e.target.closest("[data-assign-spot]");
        if (assignBtn && plan()) {
          const id = assignBtn.getAttribute("data-assign-spot");
          const day = Number(assignBtn.getAttribute("data-assign-day"));
          plan().setSpotDay(id, day);
          if (window.TokyoApp && window.TokyoApp.showToast) {
            window.TokyoApp.showToast(
              day > 0 ? "已排到 Day" + day : "已移出行程"
            );
          }
          return;
        }
        const foodBtn = e.target.closest(".food-mini");
        if (foodBtn) {
          e.preventDefault();
          gotoFood(foodBtn.getAttribute("data-food-id"));
        }
      });
    }

    const resetBtn = document.getElementById("resetSpotPlan");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (!plan()) return;
        plan().resetToDefaults();
        if (window.TokyoApp && window.TokyoApp.showToast) {
          window.TokyoApp.showToast("已恢復建議安排");
        }
      });
    }

    document.addEventListener("tokyo:plan-changed", function () {
      refreshAll();
    });

    document.addEventListener("tokyo:open-day", function (ev) {
      const dayIndex = ev && ev.detail && ev.detail.dayIndex;
      if (!dayIndex) return;
      setOpenDay(accordion, dayIndex);
      weatherStrip.querySelectorAll(".weather-chip").forEach(function (c) {
        c.classList.toggle(
          "active",
          Number(c.getAttribute("data-day-index")) === Number(dayIndex)
        );
      });
    });

    document.addEventListener("tokyo:goto-spot", function (ev) {
      const id = ev && ev.detail && ev.detail.spotId;
      if (id) gotoSpot(id);
    });
  }

  function init() {
    const data = getData();
    const weatherStrip = document.getElementById("weatherStrip");
    const accordion = document.getElementById("dayAccordion");
    if (!weatherStrip || !accordion) {
      console.error("[itinerary] missing #weatherStrip or #dayAccordion");
      return;
    }
    if (!data) {
      weatherStrip.innerHTML = "";
      accordion.innerHTML =
        '<p class="day-empty" role="alert">無法載入行程資料（TOKYO_DATA）。</p>';
      return;
    }

    try {
      const today = new Date();
      const ymd =
        today.getFullYear() +
        "-" +
        String(today.getMonth() + 1).padStart(2, "0") +
        "-" +
        String(today.getDate()).padStart(2, "0");
      const match = (data.days || []).find(function (d) {
        return d.date === ymd;
      });
      if (match) openDayIndex = match.dayIndex;
    } catch (_) {
      /* ignore */
    }

    refreshAll();
    bind(weatherStrip, accordion);
  }

  window.TokyoItinerary = { init: init, refresh: refreshAll };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
