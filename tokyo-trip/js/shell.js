/**
 * Module A — Shell / PWA / UI chrome
 * Tabs, share, toast, greeting by name, today's plan.
 */
(function (global) {
  "use strict";

  const TABS = ["itinerary", "spots", "food", "checklist", "transit"];
  const NAME_KEY = "tokyo-trip-user-name-v1";

  const toastEl = document.getElementById("toast");
  const shareBtn = document.getElementById("shareBtn");
  const heroEl = document.getElementById("homeHero");
  const greetingRoot = document.getElementById("heroGreeting");
  const tabButtons = Array.from(document.querySelectorAll(".tabbar .tab[data-tab]"));
  const panels = Array.from(document.querySelectorAll(".panel[data-panel]"));

  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl || !msg) return;
    toastEl.textContent = String(msg);
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2200);
  }

  function setHeroVisible(visible) {
    if (!heroEl) return;
    heroEl.hidden = !visible;
    heroEl.classList.toggle("hero-hidden", !visible);
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getUserName() {
    try {
      return (localStorage.getItem(NAME_KEY) || "").trim();
    } catch (_) {
      return "";
    }
  }

  function setUserName(name) {
    const n = String(name || "").trim();
    try {
      if (n) localStorage.setItem(NAME_KEY, n);
      else localStorage.removeItem(NAME_KEY);
    } catch (_) {
      /* ignore */
    }
    return n;
  }

  function todayYmd(d) {
    const x = d || new Date();
    const y = x.getFullYear();
    const m = String(x.getMonth() + 1).padStart(2, "0");
    const day = String(x.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function formatMd(ymd) {
    if (!ymd) return "";
    const p = ymd.split("-");
    return Number(p[1]) + "/" + Number(p[2]);
  }

  function weekdayZh(ymd) {
    const map = ["日", "一", "二", "三", "四", "五", "六"];
    const dt = new Date(ymd + "T12:00:00");
    return map[dt.getDay()] || "";
  }

  function spotNamesForDay(day, data) {
    const byId = {};
    (data.spots || []).forEach(function (s) {
      byId[s.id] = s;
    });
    return (day.spotIds || [])
      .map(function (id) {
        return byId[id] && byId[id].nameZh;
      })
      .filter(Boolean);
  }

  function resolveTodayPlan(data) {
    const days = (data.days || []).slice().sort(function (a, b) {
      return a.dayIndex - b.dayIndex;
    });
    if (!days.length) return null;

    const today = todayYmd();
    const start = (data.tripDates && data.tripDates.start) || days[0].date;
    const end = (data.tripDates && data.tripDates.end) || days[days.length - 1].date;

    const match = days.find(function (d) {
      return d.date === today;
    });
    if (match) {
      return {
        kind: "today",
        day: match,
        labelDate: formatMd(match.date) + "（週" + weekdayZh(match.date) + "）",
        places: spotNamesForDay(match, data)
      };
    }

    if (today < start) {
      const first = days[0];
      const startDt = new Date(start + "T12:00:00");
      const now = new Date();
      now.setHours(12, 0, 0, 0);
      const diff = Math.ceil((startDt - now) / 86400000);
      return {
        kind: "before",
        day: first,
        daysLeft: Math.max(diff, 0),
        labelDate: formatMd(first.date) + "（週" + weekdayZh(first.date) + "）",
        places: spotNamesForDay(first, data)
      };
    }

    return {
      kind: "after",
      day: days[days.length - 1],
      labelDate: formatMd(end),
      places: []
    };
  }

  function greetLine(name) {
    const h = new Date().getHours();
    let hi = "你好";
    if (h < 11) hi = "早安";
    else if (h < 17) hi = "午安";
    else hi = "晚安";
    return hi + "，" + name;
  }

  function openDayAccordion(dayIndex) {
    document.dispatchEvent(
      new CustomEvent("tokyo:open-day", { detail: { dayIndex: dayIndex } })
    );
  }

  function renderNameForm() {
    if (!greetingRoot) return;
    greetingRoot.innerHTML =
      '<p class="hero-hi">嗨，怎麼稱呼你？</p>' +
      '<form id="nameForm" class="name-form" autocomplete="name">' +
      '<input id="nameInput" class="name-input" type="text" maxlength="20" placeholder="輸入你的名字" required />' +
      '<button type="submit" class="name-submit">開始</button>' +
      "</form>" +
      '<p class="hero-sub">之後會用這個名字跟你打招呼，並告訴你今天要去哪。</p>';

    const form = document.getElementById("nameForm");
    const input = document.getElementById("nameInput");
    if (form && input) {
      setTimeout(function () {
        input.focus();
      }, 40);
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        const n = setUserName(input.value);
        if (!n) {
          showToast("請輸入名字");
          return;
        }
        renderGreeting();
        showToast(greetLine(n));
      });
    }
  }

  function renderGreeting() {
    if (!greetingRoot) return;
    const name = getUserName();
    if (!name) {
      renderNameForm();
      return;
    }

    const data = global.TOKYO_DATA || {};
    const plan = resolveTodayPlan(data);
    let body = "";
    let ctaDay = plan && plan.day ? plan.day.dayIndex : 1;

    if (!plan) {
      body = '<p class="hero-sub">行程載入中…</p>';
    } else if (plan.kind === "today") {
      body =
        '<p class="hero-today-label">今天 ' +
        esc(plan.labelDate) +
        "</p>" +
        '<p class="hero-today-title">Day' +
        plan.day.dayIndex +
        " · " +
        esc(plan.day.titleZh) +
        "</p>" +
        '<p class="hero-places">要去：' +
        esc((plan.places || []).join("、") || plan.day.themeZh || "") +
        "</p>";
    } else if (plan.kind === "before") {
      body =
        '<p class="hero-today-label">距離出發還有 ' +
        plan.daysLeft +
        " 天</p>" +
        '<p class="hero-today-title">第一天是 ' +
        esc(plan.labelDate) +
        "</p>" +
        '<p class="hero-places">那天要去：' +
        esc((plan.places || []).join("、") || plan.day.titleZh) +
        "</p>";
    } else {
      body =
        '<p class="hero-today-label">這趟旅程已經結束了</p>' +
        '<p class="hero-places">有空可以回顧照片與清單。謝謝你，' +
        esc(name) +
        "。</p>";
    }

    greetingRoot.innerHTML =
      '<p class="hero-hi">' +
      esc(greetLine(name)) +
      "</p>" +
      body +
      '<div class="hero-actions">' +
      (plan && plan.kind !== "after"
        ? '<button type="button" class="hero-day-btn" id="openTodayBtn">看怎麼走</button>'
        : "") +
      '<button type="button" class="hero-rename" id="renameBtn">更改名字</button>' +
      "</div>";

    const openBtn = document.getElementById("openTodayBtn");
    if (openBtn) {
      openBtn.addEventListener("click", function () {
        gotoTab("itinerary");
        openDayAccordion(ctaDay);
      });
    }
    const renameBtn = document.getElementById("renameBtn");
    if (renameBtn) {
      renameBtn.addEventListener("click", function () {
        setUserName("");
        renderNameForm();
      });
    }

    if (plan && plan.kind === "today") {
      setTimeout(function () {
        openDayAccordion(plan.day.dayIndex);
      }, 80);
    }
  }

  function gotoTab(tab) {
    if (!TABS.includes(tab)) return;

    tabButtons.forEach(function (btn) {
      const on = btn.dataset.tab === tab;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });

    panels.forEach(function (panel) {
      const on = panel.dataset.panel === tab;
      panel.classList.toggle("active", on);
      if (on) panel.removeAttribute("hidden");
      else panel.setAttribute("hidden", "");
    });

    setHeroVisible(tab === "itinerary");

    try {
      if (global.history && global.history.replaceState) {
        const url = new URL(global.location.href);
        if (tab === "itinerary") url.searchParams.delete("tab");
        else url.searchParams.set("tab", tab);
        global.history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
    } catch (_) {
      /* ignore */
    }
  }

  function appUrl() {
    return global.location.href.split("#")[0];
  }

  async function copyUrl() {
    const url = appUrl();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      showToast("已複製網址");
      return true;
    } catch (_) {
      showToast("複製失敗，請手動複製網址列");
      return false;
    }
  }

  async function shareApp() {
    const data = global.TOKYO_DATA || {};
    const title = data.shareTitleZh || "東京五日行";
    const text = data.shareTextZh || "日本橋濱町五日旅伴";
    const url = appUrl();
    if (navigator.share) {
      try {
        await navigator.share({ title: title, text: text, url: url });
        showToast("已開啟分享");
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    await copyUrl();
  }

  function warnMissingData() {
    if (global.TOKYO_DATA) return;
    const banner = document.createElement("div");
    banner.className = "data-missing";
    banner.setAttribute("role", "alert");
    banner.textContent = "無法載入行程資料（js/data.js）。請用本機伺服器開啟。";
    const app = document.querySelector(".app");
    if (app) app.insertBefore(banner, app.firstChild.nextSibling);
    else document.body.prepend(banner);
  }

  function bindTabs() {
    tabButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        gotoTab(btn.dataset.tab);
      });
    });
  }

  function bindShare() {
    if (shareBtn) shareBtn.addEventListener("click", shareApp);
  }

  function bindEvents() {
    document.addEventListener("tokyo:goto-tab", function (ev) {
      const tab = ev && ev.detail && ev.detail.tab;
      if (tab) gotoTab(tab);
    });
    document.addEventListener("tokyo:goto-food", function () {
      gotoTab("food");
    });
  }

  function readInitialTab() {
    try {
      const params = new URLSearchParams(global.location.search);
      const tab = params.get("tab");
      if (tab && TABS.includes(tab)) return tab;
      const hash = (global.location.hash || "").replace(/^#/, "");
      if (TABS.includes(hash)) return hash;
    } catch (_) {
      /* ignore */
    }
    return "itinerary";
  }

  function registerSW() {
    if (!("serviceWorker" in navigator)) return;
    const isHttp =
      global.location.protocol === "https:" ||
      global.location.hostname === "localhost" ||
      global.location.hostname === "127.0.0.1";
    if (!isHttp) return;
    navigator.serviceWorker.register("./sw.js").catch(function () {});
  }

  global.TokyoApp = {
    showToast: showToast,
    gotoTab: gotoTab,
    copyUrl: copyUrl,
    shareApp: shareApp,
    renderGreeting: renderGreeting,
    getUserName: getUserName
  };
  global.shell = global.TokyoApp;

  function init() {
    warnMissingData();
    bindTabs();
    bindShare();
    bindEvents();
    gotoTab(readInitialTab());
    renderGreeting();
    registerSW();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(typeof window !== "undefined" ? window : globalThis);
