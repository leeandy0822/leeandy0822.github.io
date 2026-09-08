/**
 * Module D — Checklist + transit tips relative to hotel base
 */
(function () {
  "use strict";

  const STORAGE_KEY = "tokyo-trip-checklist-v1";
  const LEGACY_STORAGE_KEY = "tokyo-trip-2026-checklist-v1";

  const GROUP_ORDER = [
    "docs",
    "comms",
    "money",
    "gadgets",
    "packing",
    "flight_day",
    "japan_arrival"
  ];

  const GROUP_TITLES = {
    docs: "證件與入境手續",
    comms: "通訊・SIM／eSIM・網路",
    money: "金錢與支付",
    gadgets: "電子設備與轉接",
    packing: "行李・衣物・日用品",
    flight_day: "9/11 起飛當日",
    japan_arrival: "抵日後立刻做"
  };

  function toast(msg) {
    if (window.shell && typeof window.shell.showToast === "function") {
      window.shell.showToast(msg);
      return;
    }
    if (window.TokyoApp && typeof window.TokyoApp.showToast === "function") {
      window.TokyoApp.showToast(msg);
      return;
    }
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 2200);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getChecklistItems() {
    const data = window.TOKYO_DATA;
    if (!data || !Array.isArray(data.checklist)) return [];
    return data.checklist;
  }

  function groupItems(items) {
    const map = new Map();
    GROUP_ORDER.forEach((id) => map.set(id, []));
    items.forEach((item) => {
      const g = item.group || "docs";
      if (!map.has(g)) map.set(g, []);
      map.get(g).push(item);
    });
    return GROUP_ORDER.filter((id) => (map.get(id) || []).length).map((id) => ({
      id,
      titleZh: GROUP_TITLES[id] || id,
      items: map.get(id)
    }));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) || {};

      const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacy) {
        const parsed = JSON.parse(legacy) || {};
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        localStorage.removeItem(LEGACY_STORAGE_KEY);
        return parsed;
      }
      return {};
    } catch {
      return {};
    }
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function updateProgress(items, state) {
    const total = items.length || 1;
    const done = items.filter((i) => state[i.id]).length;
    const pct = items.length ? Math.round((done / total) * 100) : 0;
    const ring = document.getElementById("progressRing");
    const pctEl = document.getElementById("progressPct");
    const label = document.getElementById("progressLabel");
    if (ring) ring.style.setProperty("--p", String(pct));
    if (pctEl) pctEl.textContent = pct + "%";
    if (label) {
      if (pct === 0) label.textContent = "尚未開始";
      else if (pct < 100) label.textContent = `已完成 ${done} / ${items.length} 項`;
      else label.textContent = "全部完成，可以出發！";
    }
  }

  function renderChecklist() {
    const root = document.getElementById("checklistRoot");
    if (!root) return;

    const items = getChecklistItems();
    if (!items.length) {
      root.innerHTML =
        '<p class="fine-print">清單資料尚未載入。請確認 <code>js/data.js</code> 已包含 checklist。</p>';
      updateProgress([], {});
      return;
    }

    const groups = groupItems(items);
    const state = loadState();

    root.innerHTML = groups
      .map(
        (g) => `
      <section class="check-group" aria-labelledby="cg-${escapeHtml(g.id)}">
        <h4 id="cg-${escapeHtml(g.id)}">${escapeHtml(g.titleZh)}</h4>
        ${g.items
          .map(
            (item) => `
          <label class="check-item" for="ck-${escapeHtml(item.id)}">
            <input type="checkbox" id="ck-${escapeHtml(item.id)}" data-id="${escapeHtml(item.id)}" ${
              state[item.id] ? "checked" : ""
            } />
            <span>
              <span class="label">${escapeHtml(item.labelZh)}</span>
              ${
                item.hintZh
                  ? `<span class="hint">${escapeHtml(item.hintZh)}</span>`
                  : ""
              }
            </span>
          </label>`
          )
          .join("")}
      </section>`
      )
      .join("");

    root.querySelectorAll('input[type="checkbox"]').forEach((input) => {
      input.addEventListener("change", () => {
        const s = loadState();
        s[input.dataset.id] = input.checked;
        saveState(s);
        updateProgress(items, s);
      });
    });

    updateProgress(items, state);
  }

  function stationListHtml(hotel) {
    const stations = hotel && Array.isArray(hotel.stations) ? hotel.stations : null;
    if (stations && stations.length) {
      return stations
        .map((s) => {
          const walk = s.walkMin != null ? `步行約 ${s.walkMin} 分` : "";
          const exit = s.exitHintZh ? ` · ${s.exitHintZh}` : "";
          const line = s.lineZh
            ? `<span class="line-pill">${escapeHtml(s.lineZh)}</span>`
            : "";
          return `<li>${line}${escapeHtml(s.stationZh || "")}${
            walk || exit ? ` · ${escapeHtml(walk + exit)}` : ""
          }</li>`;
        })
        .join("");
    }

    // Fallback aligned with DESIGN §11 + hotel.stationsZh
    return `
      <li><span class="line-pill line-shinjuku">都營新宿</span>濱町站 A2 · 步行約 1 分（直達新宿方向）</li>
      <li><span class="line-pill line-hibiya">日比谷</span><span class="line-pill line-asakusa">淺草</span>人形町站 · 步行約 6 分（秋葉原／上野／機場方便）</li>
      <li><span class="line-pill line-hanzomon">半藏門</span>水天宮前站 · 步行約 8–10 分（直達澀谷；連 T-CAT）</li>`;
  }

  function renderJrGuide(jr) {
    if (!jr) return "";
    const maps = (jr.officialMaps || [])
      .map(
        (m) =>
          `<a class="maps-link" href="${escapeHtml(m.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(m.labelZh)}</a>`
      )
      .join("");

    const stops = (jr.yamanoteStops || [])
      .map((s, i, arr) => {
        const key = /新宿|渋谷|原宿|上野|秋葉原|東京|品川|池袋/.test(s);
        return `<span class="jr-stop${key ? " jr-stop-key" : ""}">${escapeHtml(s)}</span>${
          i < arr.length - 1 ? '<span class="jr-arrow" aria-hidden="true">→</span>' : ""
        }`;
      })
      .join("");

    const routes = (jr.followRoutes || [])
      .map((r) => {
        const steps = (r.steps || [])
          .map(
            (st, idx) =>
              `<li><span class="jr-step-num">${idx + 1}</span><span>${escapeHtml(st)}</span></li>`
          )
          .join("");
        return `
      <div class="jr-route-card" style="--jr:${escapeHtml(r.color || "#9ACD32")}">
        <h5>${escapeHtml(r.dayLabelZh)}</h5>
        <ol class="jr-steps">${steps}</ol>
        ${
          r.mapsUrl
            ? `<a class="maps-link" href="${escapeHtml(r.mapsUrl)}" target="_blank" rel="noopener noreferrer">Google 地圖跟著走</a>`
            : ""
        }
      </div>`;
      })
      .join("");

    return `
      <div class="transit-card jr-guide">
        <h4>${escapeHtml(jr.titleZh || "JR 路線圖")}</h4>
        <p>${escapeHtml(jr.noteZh || "")}</p>
        <div class="jr-official">${maps}</div>
        <h5 class="jr-sub">山手線（綠・JY）站名順序・跟著對照車內圖</h5>
        <div class="jr-yamanote" role="list">${stops}</div>
        <p class="fine-print">粗體站＝本次行程常用轉乘／下車點。實際請以車內路線圖與月台標示為準。</p>
        <h5 class="jr-sub">本次行程・一步步</h5>
        ${routes}
      </div>`;
  }

  function renderTransit() {
    const panel = document.getElementById("panel-transit");
    if (!panel) return;

    const data = window.TOKYO_DATA || {};
    const hotel = data.hotel || {};
    const tips = Array.isArray(data.transitTips) ? data.transitTips : [];
    const hotelName = hotel.nameZh || "KOKO Hotel Premier 日本橋濱町";
    const mapsUrl = hotel.mapsUrl || "#";

    const tipCards = tips
      .map((tip) => {
        const items = Array.isArray(tip.itemsZh) ? tip.itemsZh : [];
        return `
      <div class="transit-card">
        <h4>${escapeHtml(tip.titleZh || "")}</h4>
        <ul>
          ${items.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}
        </ul>
      </div>`;
      })
      .join("");

    const hasStationsTip = tips.some(
      (t) => t.titleZh && /車站|酒店最近/.test(t.titleZh)
    );

    panel.innerHTML = `
      <div class="section-title">
        <h3>交通基地卡</h3>
        <small>相對酒店出發</small>
      </div>
      <div class="transit-card">
        <h4>基地酒店</h4>
        <p><strong>${escapeHtml(hotelName)}</strong></p>
        <p><a href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener noreferrer">在 Google Maps 開啟</a></p>
        ${
          hasStationsTip
            ? ""
            : `<ul>${stationListHtml(hotel)}</ul>`
        }
      </div>
      ${renderJrGuide(data.jrGuide)}
      ${tipCards}
      <div class="share-sheet">
        <strong>分享給同伴</strong>
        <ol>
          <li>點右上角「分享」→ 用 iOS 分享表傳送連結</li>
          <li>若無法分享，點「複製網址」貼到 LINE／訊息</li>
          <li>同伴用 Safari 打開後同樣可「加入主畫面」</li>
        </ol>
      </div>`;
  }

  function bindReset() {
    const resetBtn = document.getElementById("resetChecklist");
    if (!resetBtn) return;
    resetBtn.addEventListener("click", () => {
      if (!confirm("確定清除全部勾選？")) return;
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      renderChecklist();
      toast("已清除勾選");
    });
  }

  function init() {
    if (!window.TOKYO_DATA) {
      const root = document.getElementById("checklistRoot");
      if (root) {
        root.innerHTML =
          '<p class="fine-print">無法載入旅伴資料（TOKYO_DATA）。請確認 <code>js/data.js</code> 已正確載入。</p>';
      }
      return;
    }
    renderChecklist();
    renderTransit();
    bindReset();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
