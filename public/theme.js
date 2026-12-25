// ============================================================
// PostScriptumMC 主题管理（在应用挂载前运行，避免闪烁）
// 主题: auto(跟随系统) / light / dark
// ============================================================
(function () {
  var STORAGE_KEY = "psmc-theme";
  var root = document.documentElement;

  function systemPrefersDark() {
    try {
      return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    } catch (e) {
      return false;
    }
  }

  function applyTheme(dark, mode) {
    if (root) { root.setAttribute("data-theme", dark ? "dark" : "light"); }
    if (document.body) {
      document.body.classList.add(dark ? "theme-dark" : "theme-light");
      document.body.classList.remove(dark ? "theme-light" : "theme-dark");
      document.body.classList.add("theme-ready");
    }
  }

  // 1. 读取存储主题，默认 auto
  var stored = null;
  try { stored = localStorage.getItem(STORAGE_KEY); } catch (e) { stored = null; }
  var manual = (stored === "light" || stored === "dark") ? stored : "auto";
  var isDark = manual === "dark" || (manual === "auto" && systemPrefersDark());

  // 2. 立即设置 html[data-theme]（documentElement 一定存在）
  if (root) { root.setAttribute("data-theme", isDark ? "dark" : "light"); }

  // 3. body 可能尚未解析（theme.js 位于 head），通过回调延后处理 body class
  if (document.body) {
    applyTheme(isDark, manual);
  } else {
    document.addEventListener("DOMContentLoaded", function () { applyTheme(isDark, manual); });
  }

  // 4. Web 布局 API 导出
  window.__PSMC_THEME__ = {
    mode: manual,
    current: isDark ? "dark" : "light",
    systemPrefersDark: systemPrefersDark,
  };

  window.__PSMC_SET_THEME__ = function (mode) {
    var d = systemPrefersDark();
    if (mode !== "light" && mode !== "dark") { mode = "auto"; }
    // 用户选择非 auto 时直接按选择生效
    var dark = mode === "dark" || (mode === "auto" && d);
    window.__PSMC_THEME__.mode = mode;
    window.__PSMC_THEME__.current = dark ? "dark" : "light";
    try { localStorage.setItem(STORAGE_KEY, mode); } catch (e) { /* ignore */ }
    applyTheme(dark, mode);
    try {
      window.dispatchEvent(new CustomEvent("psmc-theme-change", { detail: { mode: mode, current: dark ? "dark" : "light" } }));
    } catch (e) { /* ignore */ }
    return { mode: mode, current: dark ? "dark" : "light" };
  };

  // 5. auto 模式下跟随系统主题变化
  var mq = null;
  try { mq = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)"); } catch (e) { mq = null; }
  if (mq) {
    var handler = function (e) {
      if (window.__PSMC_THEME__ && window.__PSMC_THEME__.mode === "auto") {
        var dark = e.matches;
        window.__PSMC_THEME__.current = dark ? "dark" : "light";
        applyTheme(dark, "auto");
        try { window.dispatchEvent(new CustomEvent("psmc-theme-change", { detail: { mode: "auto", current: dark ? "dark" : "light" } })); } catch (err) { /* ignore */ }
      }
    };
    if (mq.addEventListener) { mq.addEventListener("change", handler); } else if (mq.addListener) { mq.addListener(handler); }
  }
})();
