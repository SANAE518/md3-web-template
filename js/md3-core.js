/* ==========================================================================
   MD3 Core Runtime (零依赖 · 支持 file:// 本地直接运行)
   提供：主题/强调色、滑出抽屉、溢出菜单、下拉菜单、对话框、Bottom Sheet、
         轮廓输入框标签联动、水波纹、Snackbar 与 Esc 快捷键
   ========================================================================== */
(function (global) {
  const $ = s => document.querySelector(s);
  const $$ = s => document.querySelectorAll(s);

  const ACCENT_NAMES = {
    teal: "青绿",
    blue: "蓝色",
    purple: "紫色",
    amber: "琥珀",
    green: "绿色",
    sanae: "早苗",
    cyan: "青色",
    rose: "玫瑰",
    orange: "橙色",
    slate: "灰蓝"
  };

  const sysDarkMQ = matchMedia("(prefers-color-scheme: dark)");
  let themeMode = document.documentElement.dataset.theme || "light";
  let accent = document.documentElement.dataset.accent || "blue";
  let uiStyle = document.documentElement.dataset.ui || "md3";
  let toastTimer = null;
  let themeListeners = [];

  /* ---------- 主题、强调色与界面风格（默认 MD3 / 旧版经典） ---------- */
  function applyTheme() {
    const actual = themeMode === "system" ? (sysDarkMQ.matches ? "dark" : "light") : themeMode;
    document.documentElement.dataset.theme = actual;
    document.documentElement.dataset.accent = accent;
    document.documentElement.dataset.ui = uiStyle;

    const icon = actual === "dark" ? "light_mode" : "dark_mode";
    ["#themeTopIcon", "#themeDrawerIcon"].forEach(sel => {
      const el = $(sel);
      if (el) el.textContent = icon;
    });

    $$("[data-set-theme]").forEach(el =>
      el.classList.toggle("selected", el.dataset.setTheme === themeMode)
    );
    $$("[data-set-accent]").forEach(el =>
      el.classList.toggle("active", el.dataset.setAccent === accent)
    );
    $$("[data-set-ui]").forEach(el =>
      el.classList.toggle("selected", el.dataset.setUi === uiStyle)
    );

    const accentName = ACCENT_NAMES[accent] || accent;
    const modeName = { system: "跟随系统", light: "浅色", dark: "深色" }[themeMode] || themeMode;
    const uiName = uiStyle === "classic" ? "旧版主题" : "默认主题";
    const preview = $("#accentPreview");
    if (preview) preview.textContent = `预览 · ${accentName}`;
    const summary = $("#appearanceSummary");
    if (summary) summary.textContent = `${uiName} · ${modeName} · ${accentName}`;
    const themeCardSub = $("#themeCardSub");
    if (themeCardSub) themeCardSub.textContent = `${uiName} · ${modeName} · ${accentName}`;
    const menuToggle = $("#btnToggleUiMenu");
    if (menuToggle) menuToggle.textContent = uiStyle === "classic" ? "切换默认主题" : "切换旧版主题";

    themeListeners.forEach(fn => fn({ themeMode, actual, accent, accentName, uiStyle, uiName }));
  }

  sysDarkMQ.addEventListener("change", () => {
    if (themeMode === "system") applyTheme();
  });

  function setTheme(mode) {
    themeMode = mode;
    applyTheme();
  }

  function setAccent(key) {
    accent = key;
    applyTheme();
  }

  function setUiStyle(style) {
    uiStyle = style === "classic" ? "classic" : "md3";
    applyTheme();
  }

  function toggleUiStyle() {
    setUiStyle(uiStyle === "classic" ? "md3" : "classic");
    toast(uiStyle === "classic" ? "已切换为旧版主题（经典 MD2）" : "已切换为默认主题（Material Design 3）");
  }

  function toggleDark() {
    const isDark = document.documentElement.dataset.theme === "dark";
    setTheme(isDark ? "light" : "dark");
    toast(themeMode === "dark" ? "已切换至深色主题" : "已切换至浅色主题");
  }

  /* ---------- Snackbar ---------- */
  function toast(msg) {
    const bar = $("#snackbar");
    if (!bar) return;
    bar.textContent = msg;
    bar.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => bar.classList.remove("show"), 2200);
  }

  /* ---------- 抽屉、溢出菜单、弹窗、下拉 ---------- */
  function toggleDrawer(open) {
    const d = $("#drawer"), s = $("#scrim");
    if (!d) return;
    const next = typeof open === "boolean" ? open : !d.classList.contains("open");
    d.classList.toggle("open", next);
    if (s) s.classList.toggle("show", next);
  }

  function toggleMenu(open) {
    const m = $("#overflowMenu"), c = $("#menuCover");
    if (!m) return;
    const next = typeof open === "boolean" ? open : !m.classList.contains("show");
    m.classList.toggle("show", next);
    if (c) c.classList.toggle("show", next);
  }

  function closeAllDropdowns() {
    $$(".dd-menu.show").forEach(m => m.classList.remove("show"));
  }

  function openDialog(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add("show");
  }

  function closeAllModals() {
    $$(".dialog-wrap.show").forEach(d => d.classList.remove("show"));
    const sw = $("#sheetWrap");
    if (sw) sw.classList.remove("show");
    closeAllDropdowns();
    document.dispatchEvent(new CustomEvent("md3:modals-closed"));
  }

  /* ---------- 轮廓输入框浮动标签同步 ---------- */
  function syncFields() {
    $$(".outlined-field").forEach(f => {
      const inp = f.querySelector("input, textarea");
      if (!inp) return;
      if (!inp.dataset.md3Bound) {
        inp.addEventListener("input", () => f.classList.toggle("has-val", inp.value.trim() !== ""));
        inp.dataset.md3Bound = "1";
      }
      f.classList.toggle("has-val", inp.value.trim() !== "");
    });
  }

  /* ---------- 搜索框一键清除按钮（圈圈叉号 cancel，自动适配全站 .search-bar） ---------- */
  function initSearchClear() {
    $$(".search-bar").forEach(bar => {
      const inp = bar.querySelector("input");
      if (!inp || bar.querySelector(".search-clear")) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "icon-btn ripple search-clear";
      btn.setAttribute("aria-label", "清除输入");
      btn.title = "清除";
      btn.innerHTML = '<span class="ms">cancel</span>';
      inp.insertAdjacentElement("afterend", btn);

      const sync = () => btn.classList.toggle("show", inp.value.length > 0);
      inp.addEventListener("input", sync);
      btn.addEventListener("click", () => {
        inp.value = "";
        sync();
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        inp.focus();
      });
      sync();
    });
  }

  /* ---------- 抽屉与页内卡片折叠组初始化（动态测量高度，缩放窗口永不裁切） ---------- */
  function initCollapsibles() {
    $$("[data-collapse]").forEach(h => {
      const g = document.getElementById(h.dataset.collapse);
      if (!g) return;
      g.style.maxHeight = "none";
      h.addEventListener("click", () => {
        const willCollapse = !h.classList.contains("collapsed");
        if (willCollapse) {
          g.style.maxHeight = g.scrollHeight + "px";
          g.offsetHeight; // 强制回流以触发过渡
          h.classList.add("collapsed");
          g.classList.add("is-collapsed");
          g.style.maxHeight = "0px";
        } else {
          h.classList.remove("collapsed");
          g.classList.remove("is-collapsed");
          g.style.maxHeight = g.scrollHeight + "px";
          setTimeout(() => { if (!h.classList.contains("collapsed")) g.style.maxHeight = "none"; }, 280);
        }
      });
    });
    $$("[data-card-collapse]").forEach(h => {
      const body = document.getElementById(h.dataset.cardCollapse);
      if (!body) return;
      body.style.maxHeight = "none";
      h.addEventListener("click", () => {
        const willCollapse = !h.classList.contains("collapsed");
        if (willCollapse) {
          body.style.maxHeight = body.scrollHeight + "px";
          body.offsetHeight;
          h.classList.add("collapsed");
          body.classList.add("collapsed");
        } else {
          h.classList.remove("collapsed");
          body.classList.remove("collapsed");
          body.style.maxHeight = body.scrollHeight + "px";
          setTimeout(() => { if (!h.classList.contains("collapsed")) body.style.maxHeight = "none"; }, 300);
        }
      });
    });
  }

  /* ---------- 全局基础交互绑定 ---------- */
  function initCore() {
    // 滚动条自动隐藏：滚动时显示，停止滚动 1 秒后自动消失
    const scrollTimers = new WeakMap();
    document.addEventListener("scroll", e => {
      const el = e.target;
      if (!(el instanceof Element)) return;
      el.classList.add("is-scrolling");
      clearTimeout(scrollTimers.get(el));
      scrollTimers.set(el, setTimeout(() => el.classList.remove("is-scrolling"), 1000));
    }, true);

    // 水波纹（按点击点到最远顶点精确计算半径，适配小按钮与宽列表行）
    document.addEventListener("pointerdown", e => {
      const el = e.target.closest(".ripple");
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const sz = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) * 2;
      const w = document.createElement("span");
      w.className = "ripple-wave";
      w.style.cssText = `width:${sz}px;height:${sz}px;left:${x - sz / 2}px;top:${y - sz / 2}px`;
      el.appendChild(w);
      setTimeout(() => w.remove(), 480);
    });

    // 遮罩、菜单、弹窗背景点击关闭
    const scrim = $("#scrim");
    if (scrim) scrim.addEventListener("click", () => toggleDrawer(false));
    const cover = $("#menuCover");
    if (cover) cover.addEventListener("click", () => toggleMenu(false));
    const btnMore = $("#btnMore");
    if (btnMore) btnMore.addEventListener("click", () => toggleMenu(true));
    const sheetWrap = $("#sheetWrap");
    if (sheetWrap) sheetWrap.addEventListener("click", e => { if (e.target === sheetWrap) sheetWrap.classList.remove("show"); });
    $$(".dialog-wrap").forEach(w => w.addEventListener("click", e => { if (e.target === w) closeAllModals(); }));

    // 快捷主题切换按钮
    ["#btnThemeTop", "#btnThemeDrawer"].forEach(sel => {
      const btn = $(sel);
      if (btn) btn.addEventListener("click", toggleDark);
    });

    // 主题芯片、强调色板与界面风格切换
    $$("[data-set-theme]").forEach(el => el.addEventListener("click", () => setTheme(el.dataset.setTheme)));
    $$("[data-set-accent]").forEach(el => el.addEventListener("click", () => {
      setAccent(el.dataset.setAccent);
      toast(`强调色已切换为：${ACCENT_NAMES[el.dataset.setAccent] || el.dataset.setAccent}`);
    }));
    $$("[data-set-ui]").forEach(el => el.addEventListener("click", () => {
      setUiStyle(el.dataset.setUi);
      toast(el.dataset.setUi === "classic" ? "已切换为旧版主题（经典 MD2）" : "已切换为默认主题（MD3）");
    }));
    const btnToggleUiMenu = $("#btnToggleUiMenu");
    if (btnToggleUiMenu) btnToggleUiMenu.addEventListener("click", () => { toggleMenu(false); toggleUiStyle(); });

    // 通用下拉菜单开关
    document.addEventListener("click", e => {
      const trig = e.target.closest("[data-dd]");
      if (trig) {
        e.stopPropagation();
        const menu = document.getElementById(trig.dataset.dd);
        if (!menu) return;
        const wasOpen = menu.classList.contains("show");
        closeAllDropdowns();
        if (!wasOpen) menu.classList.add("show");
        return;
      }
      const opt = e.target.closest(".dd-option");
      if (opt) {
        const menu = opt.closest(".dd-menu");
        if (menu) {
          menu.querySelectorAll(".dd-option").forEach(x => x.classList.toggle("selected", x === opt));
          const val = opt.dataset.val || opt.textContent;
          const ev = new CustomEvent("md3:dropdown-select", { detail: { menuId: menu.id, value: val, option: opt } });
          document.dispatchEvent(ev);
          // 默认同步前一个触发器文案
          const btn = menu.previousElementSibling;
          if (btn && btn.hasAttribute("data-dd-sync")) {
            const sp = btn.querySelector("span");
            if (sp) sp.textContent = val;
          }
        }
        closeAllDropdowns();
        return;
      }
      closeAllDropdowns();
    });

    // 整行点击切换开关 / 打开关闭弹窗 / 提示
    document.addEventListener("click", e => {
      if (e.target.closest(".md-switch")) return;
      const rowWithSw = e.target.closest(".g-row");
      if (rowWithSw && !e.target.closest("button")) {
        const sw = rowWithSw.querySelector(".md-switch input");
        if (sw) { sw.checked = !sw.checked; sw.dispatchEvent(new Event("change", { bubbles: true })); return; }
      }
      const closeBtn = e.target.closest("[data-close]");
      if (closeBtn) { closeAllModals(); return; }
      const dlgBtn = e.target.closest("[data-dialog]");
      if (dlgBtn) { toggleMenu(false); openDialog(dlgBtn.dataset.dialog); }
      const toastBtn = e.target.closest("[data-toast]");
      if (toastBtn) { toggleMenu(false); toast(toastBtn.dataset.toast); }
    });

    // Esc 关闭全部浮层
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") {
        closeAllModals();
        toggleMenu(false);
        toggleDrawer(false);
      }
    });

    initCollapsibles();
    initSearchClear();
    syncFields();
    applyTheme();
  }

  global.MD3 = {
    $, $$,
    applyTheme, setTheme, setAccent, setUiStyle, toggleUiStyle, toggleDark,
    onThemeChange: fn => themeListeners.push(fn),
    toast,
    toggleDrawer, toggleMenu,
    openDialog, closeAllModals, closeAllDropdowns,
    syncFields, initCollapsibles
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCore);
  } else {
    initCore();
  }
})(window);
