/* ==================== S44 联动: 服务器浏览器 -> 迫击炮计算器 (2026-09-16) ====================
 * 协议: 公共 cookie "s44follow" = {"ip","game_port","online","ts"} (domain=.gt730.top, 双站可读写)
 *       计算器每 10s 经同源 /s44api/servers 拉服务器快照; 命中 ip:game_port 后按地图名翻译切图。
 * 状态机: idle / applying(新跟随, 先应用一次) / active(持续跟随) / locked(软停止)
 * 软停止: 计算器内"停止跟随"或手动改图 -> 清除 cookie 并锁定当前令牌;
 *          浏览器侧重新点击"跟随"(ts 变化=新令牌) -> 自动恢复。
 */
(function () {
  "use strict";
  var COOKIE = "s44follow";
  var API = "/s44api/servers";
  var MAPMAP_URL = "/js/mapmap.json";
  var MAPDATA_URL = "/mapdata.json";
  var TICK_MS = 10000;

  var calcNames = [];
  var exactMap = {};
  var phase = "idle";          // idle | applying | active | locked
  var stopToken = null;        // 软停止令牌(JSON 字符串)
  var followToken = null;      // 当前 cookie 令牌
  var follow = null;
  var lastApplied = null;      // 最近一次由我们应用的图名
  var hmStart = null;          // 进入 applying 时的 hash(用于捕捉跟随期间用户手动改图)
  var bar = null, barText = null, barStop = null;
  var curRaw = "", curCalc = null;

  function readCookie() {
    try {
      var m = document.cookie.match(new RegExp("(?:^|;\\s*)" + COOKIE + "=([^;]*)"));
      if (!m || !m[1]) return null;
      var s = decodeURIComponent(m[1]);
      if (s.indexOf("{") !== 0) return null;
      var f = JSON.parse(s);
      if (!f || !f.ip) return null;
      return f;
    } catch (e) { return null; }
  }
  function clearCookie() {
    document.cookie = COOKIE + "=; path=/; domain=.gt730.top; expires=Thu, 01 Jan 1970 00:00:00 GMT; secure; SameSite=None";
  }

  function stripDiacritics(s){ return s.normalize ? s.normalize("NFD").replace(/[\u0300-\u036f]/g, "") : s; }
  function norm(s) {
    return stripDiacritics(String(s || "").toLowerCase()).replace(/[^a-z0-9\/ ]+/g, " ").replace(/\s+/g, " ").trim();
  }

  function translate(raw) {
    if (!raw) return null;
    var r = String(raw).trim();
    if (Object.prototype.hasOwnProperty.call(exactMap, r)) return exactMap[r];
    var n = norm(r);
    if (!n) return null;
    for (var i = 0; i < calcNames.length; i++) {
      var cname = calcNames[i];
      var cn = norm(cname);
      if (!cn || cn.length < 3) continue;
      if (n.indexOf(cn) >= 0) return cname;
    }
    return null;
  }

  function ensureBar() {
    if (bar) return;
    bar = document.createElement("div");
    bar.id = "s44followBar";
    bar.innerHTML = '<span id="s44followText" class="s44f-text"></span>' +
                    '<button id="s44helpBtn" title="联动使用说明">?</button>' +
                    '<button id="s44followStop" title="停止跟随">停止跟随</button>';
    bar.style.cssText = [
      "display:flex", "position:fixed", "left:50%", "transform:translateX(-50%)", "bottom:16px",
      "z-index:2600", "align-items:center", "gap:10px", "padding:8px 14px", "border-radius:14px",
      "background:var(--p-surface)", "color:var(--p-text)", "box-shadow:var(--p-shadow)",
      "font:500 13px 'Roboto','Hack',monospace", "max-width:calc(100vw - 48px)"
    ].join(";");
    (function () {
      var st = document.createElement("style");
      st.textContent = [
        "#s44helpBtn { border:0; cursor:pointer; border-radius:50%; width:20px; height:20px; line-height:18px; font-weight:700; background:var(--p-hover); color:var(--p-text); }",
        "#s44followStop { border:1px solid var(--p-border); background:none; color:#e16b6b; cursor:pointer; padding:4px 10px; border-radius:8px; }",
        "#s44followStop:hover { background:var(--p-hover); }",
        "dialog#s44helpDlg { border:1px solid var(--p-border); border-radius:12px; padding:0; max-width:460px; width:calc(100vw - 56px); background:var(--p-elevated); color:var(--p-text); box-shadow:var(--p-shadow); position:fixed; inset:0; margin:auto; max-height:min(70vh,600px); overflow:auto; }",
        "dialog#s44helpDlg::backdrop { background: rgba(0,0,0,.45); }",
        ".s44help-head { display:flex; justify-content:space-between; align-items:center; padding:10px 14px; border-bottom:1px solid var(--p-border); font-weight:600; font-size:14px; }",
        ".s44help-head button { border:0; background:none; color:var(--p-text); font-size:20px; line-height:1; cursor:pointer; opacity:.7; }",
        ".s44help-head button:hover { opacity:1; }",
        "dialog#s44helpDlg ol { margin:10px 8px 14px 24px; padding:0; font:13px/1.9 'Roboto',system-ui; color:var(--p-text); }",
        "dialog#s44helpDlg li { margin-bottom:6px; }",
        "dialog#s44helpDlg .s44help-foot { padding:0 14px 12px; font:12px 'Roboto',system-ui; opacity:.65; }"
      ].join("\n");
      document.head.appendChild(st);
    })();
    document.body.appendChild(bar);
    barText = document.getElementById("s44followText");
    barStop = document.getElementById("s44followStop");
    barStop.addEventListener("click", function () {
      stopToken = JSON.stringify(follow || readCookie() || {});
      phase = "locked";
      clearCookie();
      hideBar();
    });
    // 教程说明 (与服务器浏览器侧同款交互)
    (function () {
      var btn = document.getElementById("s44helpBtn");
      var dlg = document.createElement("dialog");
      dlg.id = "s44helpDlg";
      dlg.innerHTML = '<div class="s44help-head">迫击炮计算器 × 服务器联动<button id="s44helpClose">\u00d7</button></div>' +
        "<ol>" +
        "<li>在 <b>服务器浏览器</b> 中点某台服务器的 <b>跟随</b>，返回本页地图会自动切换为该服务器的当前地图。</li>" +
        "<li>服务器在游戏内换图后，本页最迟约 <b>40 秒</b> 自动跟进（受 30 秒采集周期影响）。</li>" +
        "<li>跟随中手动选图、或点右侧 <b>停止跟随</b> 都会解除跟随；再去服务器浏览器重新点“跟随”即可恢复。</li>" +
        "<li>训练场 / 枪械游戏 / 沙盒等无对应地图时，本页保持原图并在状态条提示。</li>" +
        "</ol>" +
        '<div class="s44help-foot">提示：点击状态条的“?”可再次打开本说明。</div>';
      document.body.appendChild(dlg);
      btn.addEventListener("click", function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        if (dlg.open) dlg.close(); else dlg.showModal();
      });
      document.getElementById("s44helpClose").addEventListener("click", function () { dlg.close(); });
      dlg.addEventListener("click", function (ev) { if (ev.target === dlg) dlg.close(); });
    })();
  }
  function hideBar() { if (bar) bar.style.display = "none"; }
  function showText(t) { ensureBar(); bar.style.display = "flex"; barText.textContent = t; }

  function curHashMap() {
    var h = location.hash || "";
    if (h.indexOf("#/") !== 0) return "";
    var raw = h.slice(2);
    try { raw = decodeURIComponent(raw); } catch (e) {}
    return raw;
  }

  /* 应用地图: 写 selectedMap + 延迟 600ms 改 hash(等待 Vue watcher 回写 localStorage)。
     若用户在窗口期内改动了 hash, 放弃本次切换(交给下一 tick 的手动检测)。 */
  function applyMap(name) {
    if (!name) return false;
    if (calcNames.indexOf(name) === -1) return false;
    var hmBefore = curHashMap();
    if (hmBefore === name) { lastApplied = name; return true; }
    try { localStorage.setItem("selectedMap", name); } catch (e) {}
    lastApplied = name;
    setTimeout(function () {
      if (stopToken === null && curHashMap() === hmBefore) {
        location.hash = "/" + name;
      }
    }, 600);
    return true;
  }

  function lockAndHide(f) {
    stopToken = JSON.stringify(f);
    phase = "locked";
    clearCookie();
    hideBar();
  }

  function fetchServers() {
    return fetch(API, { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).then(function (d) { return (d && d.servers) || []; });
  }

  function followEnabled() {
    try {
      var raw = localStorage.getItem("followServerEnabled");
      if (raw === null || raw === undefined) return true;   // 未设置默认开
      return raw === "true";
    } catch (e) { return true; }
  }
  function tick() {
    var f = readCookie();

    // ---- 跟随开关关闭: 视为空闲，不切图 ----
    if (!followEnabled()) {
      phase = "idle";
      hideBar();
      return;
    }
    // ---- 无 cookie: 空闲 ----
    if (!f || !f.ip) {
      phase = "idle";
      hideBar();
      return;
    }

    var tok = JSON.stringify(f);
    // ---- locked: 仅当令牌变化(浏览器重新选择)才恢复 ----
    if (phase === "locked") {
      if (followToken !== null && tok !== stopToken) {
        stopToken = null;
        phase = "applying";
        hmStart = curHashMap();
        applyPending(f, tok, true);
      }
      return;
    }

    // ---- 新跟随/令牌变化 -> applying ----
    if (followToken !== tok) {
      followToken = tok;
      phase = "applying";
      hmStart = curHashMap();
      lastApplied = null;
      follow = f;
      applyPending(f, tok, false);
      return;
    }

    // ---- 持续状态 ----
    follow = f;
    applyPending(f, tok, false);
  }

  /* 拉取服务器状态并按状态机处理 */
  function applyPending(f, tok, resumed) {
    var key = f.ip + ":" + (f.game_port || "");
    fetchServers().then(function (list) {
      if (stopToken !== null) return;              // 已锁
      if (JSON.stringify(f) !== followToken) return; // 令牌已变

      var srv = null;
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        if (s && s.ip === f.ip && String(s.game_port || "") === String(f.game_port || "")) { srv = s; break; }
      }

      // 服务器不在目录/离线 -> 保持当前图, 重试
      if (!srv || !srv.online) {
        curCalc = null;
        showText("跟随 " + key + " · " + (srv ? "服务器离线" : "服务器不在目录") + "，10s 后重试");
        return;
      }

      var t = translate(srv.map);
      curRaw = srv.map || "";
      curCalc = t;

      // ---- applying 阶段: 跟随期间用户手动改了 hash -> 软停止 ----
      if (phase === "applying") {
        var hm = curHashMap();
        if (hm !== hmStart) {
          // 自己还没应用过, 任何偏离起始 hash 的变化都视为手动改图
          lockAndHide(f);
          return;
        }
        if (!t) {
          showText("跟随 " + key + " · 无对应地图：" + curRaw);
          return;               // 保持 applying, 下 tick 重试
        }
        applyMap(t);
        phase = "active";
        showText("跟随 " + key + " · " + t);
        return;
      }

      // ---- active 阶段 ----
      var hmA = curHashMap();
      if (hmA && hmA !== lastApplied && hmA !== t) {
        // 手动改图(且非服务器当前图) -> 软停止
        lockAndHide(f);
        return;
      }
      if (!t) {
        showText("跟随 " + key + " · 无对应地图：" + curRaw);
        return;                 // 保持 active, 现有图不动
      }
      if (lastApplied !== t) {
        applyMap(t);
      }
      showText("跟随 " + key + " · " + t);
    }).catch(function () {
      if (stopToken !== null) return;
      showText("跟随 " + key + " · 获取失败，10s 后重试");
    });
  }

  function init() {
    var p1 = fetch(MAPMAP_URL, { cache: "no-store" }).then(function (r) { return r.json(); })
      .then(function (j) { if (j && j.exact) exactMap = j.exact; })
      .catch(function () {});
    var p2 = fetch(MAPDATA_URL, { cache: "no-store" }).then(function (r) { return r.json(); })
      .then(function (j) {
        if (Array.isArray(j)) {
          calcNames = [];
          j.forEach(function (m) { if (m && m.name) calcNames.push(m.name); });
        }
      })
      .catch(function () {});
    Promise.all([p1, p2]).then(function () {
      setInterval(tick, TICK_MS);
      tick();
    });
  }

  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); }
  else { init(); }
})();
