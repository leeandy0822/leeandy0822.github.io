/**
 * Module C — Food catalog
 * Mounts: #catTabs, #foodGrids
 * Listens: tokyo:goto-food → switch tab + highlight card
 */
(function () {
  "use strict";

  const CATEGORIES = [
    { id: "all", labelZh: "全部" },
    { id: "ekinaka", labelZh: "東京駅" },
    { id: "ramen", labelZh: "拉麵10" },
    { id: "sushi", labelZh: "壽司10" },
    { id: "yakiniku", labelZh: "燒肉10" },
    { id: "specialty", labelZh: "特色10" }
  ];

  const HIGHLIGHT_MS = 2800;
  let activeCat = "all";
  let highlightTimer = null;

  function getFoods() {
    const data = window.TOKYO_DATA;
    if (!data || !Array.isArray(data.foods)) {
      console.warn("[food] TOKYO_DATA.foods 未載入");
      return [];
    }
    return data.foods;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatScore(score) {
    return Number(score).toFixed(2);
  }

  function reasonText(food) {
    if (food.whyZh) return food.whyZh;
    if (Array.isArray(food.tagsZh) && food.tagsZh.length) {
      return food.tagsZh.join(" · ");
    }
    return food.scoreNoteZh || "行程沿線推薦";
  }

  function buildCard(food) {
    const note = food.scoreNoteZh || "公開參考，會變動";
    const price = food.priceHintZh
      ? `<span class="price-hint">${escapeHtml(food.priceHintZh)}</span>`
      : "";
    return (
      `<article class="food-card" id="${escapeHtml(food.id)}" data-food-id="${escapeHtml(food.id)}" data-cat="${escapeHtml(food.category)}">` +
      `<div class="food-top">` +
      `<div>` +
      `<h4>${escapeHtml(food.nameZh)}</h4>` +
      `<p class="area">${escapeHtml(food.areaZh)}${price ? " · " + price : ""}</p>` +
      `</div>` +
      `<div class="score score-pill" title="${escapeHtml(note)}">` +
      `<b>${formatScore(food.score)}</b>` +
      `<small>Tabelog</small>` +
      `</div>` +
      `</div>` +
      `<p class="why">${escapeHtml(reasonText(food))}</p>` +
      `<p class="score-disclaimer">${escapeHtml(note)}</p>` +
      `<a class="maps-link" href="${escapeHtml(food.mapsUrl)}" target="_blank" rel="noopener noreferrer">在 Google Maps 開啟</a>` +
      `</article>`
    );
  }

  function ensureDisclaimerStyle() {
    if (document.getElementById("food-module-style")) return;
    const style = document.createElement("style");
    style.id = "food-module-style";
    style.textContent = [
      ".food-card .score-disclaimer{margin:0 0 10px;font-size:11px;color:var(--muted,#6b7280);}",
      ".food-card .price-hint{font-weight:600;}",
      ".food-card.highlight{",
      "outline:2px solid var(--vermillion,#E85D4C);",
      "box-shadow:0 0 0 4px rgba(232,93,76,.22),var(--shadow,0 8px 24px rgba(11,27,58,.08));",
      "transition:box-shadow .2s ease,outline-color .2s ease;",
      "}"
    ].join("");
    document.head.appendChild(style);
  }

  function renderGrids(foods) {
    const root = document.getElementById("foodGrids");
    if (!root) return;

    if (!foods.length) {
      root.innerHTML =
        '<p class="fine-print">尚無美食資料。請確認 js/data.js 的 foods 陣列已載入。</p>';
      return;
    }

    root.innerHTML = CATEGORIES.map((cat) => {
      const items =
        cat.id === "all" ? foods : foods.filter((f) => f.category === cat.id);
      const cards = items.length
        ? items.map(buildCard).join("")
        : `<p class="fine-print">此分類暫無推薦。</p>`;
      return (
        `<div class="food-grid${cat.id === activeCat ? " active" : ""}" data-cat="${cat.id}" role="tabpanel" id="food-grid-${cat.id}" ${cat.id === activeCat ? "" : "hidden"}>` +
        cards +
        `</div>`
      );
    }).join("");
  }

  function setActiveCategory(catId, { focusFirst } = {}) {
    if (!CATEGORIES.some((c) => c.id === catId)) return;
    activeCat = catId;

    document.querySelectorAll("#catTabs .cat-tab").forEach((btn) => {
      const on = btn.getAttribute("data-cat") === catId;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });

    document.querySelectorAll("#foodGrids .food-grid").forEach((grid) => {
      const on = grid.getAttribute("data-cat") === catId;
      grid.classList.toggle("active", on);
      if (on) grid.removeAttribute("hidden");
      else grid.setAttribute("hidden", "");
    });

    if (focusFirst) {
      const first = document.querySelector(
        `#foodGrids .food-grid[data-cat="${catId}"] .food-card`
      );
      if (first) first.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function bindCatTabs() {
    const tabs = document.getElementById("catTabs");
    if (!tabs) return;

    tabs.querySelectorAll(".cat-tab").forEach((btn, i) => {
      const cat = btn.getAttribute("data-cat");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", cat === activeCat ? "true" : "false");
      btn.setAttribute("aria-controls", `food-grid-${cat}`);
      btn.id = btn.id || `cat-tab-${cat || i}`;

      btn.addEventListener("click", () => setActiveCategory(cat));
    });
  }

  function clearHighlight() {
    document.querySelectorAll(".food-card.highlight").forEach((el) => {
      el.classList.remove("highlight");
    });
    if (highlightTimer) {
      clearTimeout(highlightTimer);
      highlightTimer = null;
    }
  }

  function highlightFood(foodId) {
    const foods = getFoods();
    const food = foods.find((f) => f.id === foodId);
    if (!food) {
      if (window.shell && typeof window.shell.showToast === "function") {
        window.shell.showToast("找不到該美食項目");
      }
      return;
    }

    setActiveCategory("all");

    requestAnimationFrame(function () {
      const card =
        document.querySelector(
          '#food-grid-all .food-card[data-food-id="' + foodId + '"]'
        ) || document.getElementById(foodId);
      if (!card) return;

      clearHighlight();
      card.classList.add("highlight");
      card.scrollIntoView({ behavior: "smooth", block: "center" });

      highlightTimer = setTimeout(() => {
        card.classList.remove("highlight");
        highlightTimer = null;
      }, HIGHLIGHT_MS);
    });
  }

  function askShellSwitchToFood() {
    document.dispatchEvent(
      new CustomEvent("tokyo:goto-tab", { detail: { tab: "food" } })
    );
    if (window.shell && typeof window.shell.gotoTab === "function") {
      window.shell.gotoTab("food");
    } else if (window.TokyoApp && typeof window.TokyoApp.gotoTab === "function") {
      window.TokyoApp.gotoTab("food");
    }
  }

  function onGotoFood(ev) {
    const foodId = ev && ev.detail && ev.detail.foodId;
    if (!foodId) return;
    askShellSwitchToFood();
    // Allow tab panel to become visible before scroll/highlight
    requestAnimationFrame(() => {
      highlightFood(foodId);
    });
  }

  function init() {
    ensureDisclaimerStyle();
    const foods = getFoods();
    bindCatTabs();
    renderGrids(foods);
    setActiveCategory(activeCat);
    document.addEventListener("tokyo:goto-food", onGotoFood);
  }

  window.TokyoFood = {
    setCategory: setActiveCategory,
    highlight: highlightFood,
    getFoods
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
