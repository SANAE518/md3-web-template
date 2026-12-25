/* ==========================================================================
   MD3 完整演示应用逻辑 (依赖 md3-core.js)
   包含：
   - 默认单窗格 / 可切换双窗格文件管理器、目录浏览、面包屑导航
   - 多选模式（复选框 + 批量操作栏 + Ctrl/Shift/Ctrl+A 快捷键）
   - 右键二级菜单（打开/复制/剪切/粘贴/重命名/添加到收藏夹/属性/删除，支持单选与批量）
   - 模块多选 + 拖拽排序（图一样式）
   ========================================================================== */
(function () {
  const { $, $$, toast, toggleDrawer, toggleMenu, openDialog, closeAllModals, syncFields } = window.MD3;

  /* ---------- 辅助函数 ---------- */
  const pad2 = n => String(n).padStart(2, "0");
  function nowStamp() {
    const d = new Date();
    return `${String(d.getFullYear()).slice(-2)}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }
  const cloneNode = node => JSON.parse(JSON.stringify(node));
  const pathToStr = arr => "/" + arr.join("/") + (arr.length ? "/" : "");
  const fullPathOf = (dirArr, name) => "/" + [...dirArr, name].join("/");

  const mkDir = (date, children = {}) => ({ type: "dir", date, children });
  const mkFile = (type, date, size, content, extra = {}) => ({ type, date, size, content, ...extra });

  /* ---------- 虚拟文件系统树（对真实磁盘 files template 仅只读引用，绝不修改实体文件） ---------- */
  const fsRoot = mkDir("26-12-24 20:00", {
    workspace: mkDir("26-12-24 19:50", {
      project: mkDir("26-12-24 19:46", {
        "files template": mkDir("26-09-02 20:49", {
          bg: mkDir("26-09-02 20:49", {
            "bg002.png": mkFile("img", "26-09-02 20:49", "1.50 MB", "", { src: "./files template/bg/bg002.png" }),
            "bg018.png": mkFile("img", "26-09-02 20:49", "6.78 MB", "", { src: "./files template/bg/bg018.png" }),
            "bg027.png": mkFile("img", "26-09-02 20:49", "1.27 MB", "", { src: "./files template/bg/bg027.png" }),
            "bg057.png": mkFile("img", "26-09-02 20:49", "4.11 MB", "", { src: "./files template/bg/bg057.png" }),
            "bg059.png": mkFile("img", "26-09-02 20:49", "5.12 MB", "", { src: "./files template/bg/bg059.png" }),
            "bg102.png": mkFile("img", "26-09-02 20:49", "2.32 MB", "", { src: "./files template/bg/bg102.png" }),
            "bg149.png": mkFile("img", "26-09-02 20:49", "3.17 MB", "", { src: "./files template/bg/bg149.png" }),
            "bg166.png": mkFile("img", "26-09-02 20:49", "4.72 MB", "", { src: "./files template/bg/bg166.png" })
          }),
          inmuking: mkDir("26-12-25 03:38", {
            "INMU KING _ YAJU-MC.mp4": mkFile("video", "26-12-25 03:38", "382.64 MB", "", { src: "./files template/inmuking/INMU KING _ YAJU-MC.mp4" })
          }),
          "Ex-Otogibanashi.png": mkFile("img", "26-09-02 20:49", "847 KB", "", { src: "./files template/Ex-Otogibanashi.png" }),
          "Remember.png": mkFile("img", "26-09-02 20:49", "379 KB", "", { src: "./files template/Remember.png" }),
          "Tell Your World.png": mkFile("img", "26-09-02 20:49", "946 KB", "", { src: "./files template/Tell Your World.png" }),
          "トリノコシティ.png": mkFile("img", "26-09-02 20:49", "769 KB", "", { src: "./files template/トリノコシティ.png" }),
          "Ex-Otogibanashi_ya.mp3": mkFile("audio", "26-09-02 20:49", "5.31 MB", "", { src: "./files template/Ex-Otogibanashi_ya.mp3", cover: "./files template/Ex-Otogibanashi.png" }),
          "Remember.flac": mkFile("audio", "26-09-02 20:49", "56.27 MB", "", { src: "./files template/Remember.flac", cover: "./files template/Remember.png" }),
          "Tell Your World.mp3": mkFile("audio", "26-09-02 20:49", "9.74 MB", "", { src: "./files template/Tell Your World.mp3", cover: "./files template/Tell Your World.png" }),
          "トリノコシティ.mp3": mkFile("audio", "26-09-02 20:49", "7.83 MB", "", { src: "./files template/トリノコシティ.mp3", cover: "./files template/トリノコシティ.png" }),
          "Ex-Otogibanashi.webm": mkFile("video", "26-09-02 20:49", "196.2 MB", "", { src: "./files template/Ex-Otogibanashi.webm", poster: "./files template/Ex-Otogibanashi.png" }),
          "Remember.webm": mkFile("video", "26-09-02 20:49", "25.53 MB", "", { src: "./files template/Remember.webm", poster: "./files template/Remember.png" }),
          "Tell Your World.webm": mkFile("video", "26-09-02 20:49", "131.1 MB", "", { src: "./files template/Tell Your World.webm", poster: "./files template/Tell Your World.png" }),
          "トリノコシティ.webm": mkFile("video", "26-09-02 20:49", "133.5 MB", "", { src: "./files template/トリノコシティ.webm", poster: "./files template/トリノコシティ.png" })
        }),
        ".config": mkDir("26-07-29 19:46", {
          "settings.json": mkFile("code", "26-12-20 11:20", "1.4 KB", '{\n  "theme": "light",\n  "accent": "blue",\n  "dualPaneDefault": false\n}'),
          "keybindings.json": mkFile("code", "26-11-18 09:05", "620 B", '{\n  "selectAll": "Ctrl+A",\n  "rename": "F2",\n  "delete": "Delete"\n}')
        }),
        ".theme-cache": mkDir("26-12-11 13:28", {
          "blue.cache": mkFile("doc", "26-12-24 10:12", "4.2 KB", "/* Cached Material You Dynamic Palette: blue */")
        }),
        assets: mkDir("26-12-18 13:35", {
          fonts: mkDir("26-12-24 20:22", {
            "fonts.css": mkFile("code", "26-12-24 20:22", "1.0 KB", "@font-face { font-family: 'Material Symbols Rounded'; src: url('./material-symbols-rounded.woff2'); }"),
            "material-symbols-rounded.woff2": mkFile("doc", "26-12-24 20:22", "5.19 MB", "[二进制字体文件：Material Symbols Rounded Variable Font]"),
            "roboto-latin.woff2": mkFile("doc", "26-12-24 20:22", "42.1 KB", "[二进制字体文件：Roboto Variable Latin]")
          }),
          "logo.svg": mkFile("img", "26-12-16 15:40", "2.8 KB", "<svg viewBox=\"0 0 48 48\">...</svg>")
        }),
        components: mkDir("26-12-22 14:31", {
          "switch.css": mkFile("code", "26-12-22 14:31", "1.9 KB", ".md-switch { width: 52px; height: 32px; }\n.md-switch .track { border-radius: 16px; }"),
          "dialog.css": mkFile("code", "26-12-22 14:20", "2.3 KB", ".dialog { border-radius: 28px; background: var(--md-surface-container-high); }"),
          "context-menu.css": mkFile("code", "26-12-24 20:55", "1.5 KB", ".ctx-menu { border-radius: 14px; box-shadow: var(--md-shadow-3); }")
        }),
        docs: mkDir("26-12-07 01:15", {
          "guide.md": mkFile("doc", "26-12-24 18:10", "3.6 KB", "# Material Design 3 指南\n\n- 9 套 Material You 动态配色联动表面色\n- 支持文件与模块多选及批量操作\n- 右键任意文件/文件夹可弹出操作菜单"),
          "changelog.md": mkFile("doc", "26-12-24 21:20", "2.1 KB", "## v2.2.0\n- 新增 9 套三色圆盘动态主题色\n- 页内分类标题与可折叠圆角卡片\n- 文件管理器与模块页均支持多选批量操作")
        }),
        exports: mkDir("26-12-20 03:55", {
          "md3-template-export.zip": mkFile("zip", "26-12-24 20:26", "5.30 MB", "[离线导出归档包，含全部本地字体与组件代码]")
        }),
        icons: mkDir("26-08-29 23:53", {
          "app-icon.png": mkFile("img", "26-08-29 23:53", "18.4 KB", "[PNG 图标预览占位 · 512×512]")
        }),
        layouts: mkDir("26-09-12 16:56", {
          "starter.html": mkFile("code", "26-12-24 20:25", "6.5 KB", "<!DOCTYPE html>\n<html lang=\"zh-CN\" data-theme=\"light\">...</html>")
        }),
        reverse: mkDir("26-12-23 18:40", {
          "analysis-report.md": mkFile("doc", "26-12-23 18:40", "12.4 KB", "# 逆向分析报告\n\n- 资源包索引解析完成\n- MonoBehaviour / Texture2D 引用映射已归档\n- 符号表校验通过", { cat: "reverse" }),
          "il2cpp-dump.cs": mkFile("code", "26-12-22 21:15", "84.6 KB", "// Dump generated for inspection\npublic class AssetRegistry {\n  public string BundleName;\n  public int EntryCount;\n}", { cat: "reverse" }),
          "symbols.map": mkFile("doc", "26-12-21 15:02", "29.1 KB", "0x00401000 AssetBundle::LoadFromFile\n0x00401A40 AudioClip::DecodePCM\n0x00402380 Texture2D::ReadPixels", { cat: "reverse" }),
          "manifest.json": mkFile("code", "26-12-23 17:55", "3.2 KB", '{\n  "format": "UnityFS",\n  "assets": 18117,\n  "audioClips": 5054\n}', { cat: "reverse" })
        }),
        styles: mkDir("26-12-21 12:59", {
          "md3-tokens.css": mkFile("code", "26-12-24 21:20", "8.6 KB", ":root {\n  --md-bg: #F6F8FC;\n  --md-primary: #2B5EA7;\n}"),
          "md3-components.css": mkFile("code", "26-12-24 21:20", "46.8 KB", "/* MD3 Full Component Library */")
        }),
        "tokens.css": mkFile("code", "26-12-24 08:49", "5.5 KB", ":root {\n  --md-bg: #F6F8FC;\n  --md-surface: #FFFFFF;\n  --md-primary: #2B5EA7;\n}"),
        "readme.md": mkFile("doc", "26-12-23 17:05", "2.7 KB", "# MD3 Studio 模板\n\n双击文件夹可进入子目录；点「多选」或按住 Ctrl/Shift 可批量选择；右键弹出二级操作菜单。"),
        "preview.png": mkFile("img", "26-12-22 19:30", "248 KB", "[PNG 图片预览占位 · 1440×900 · Material You]")
      }),
      backups: mkDir("26-12-24 19:40", {
        "v1-classic": mkDir("26-12-10 10:15", {
          "index.backup.html": mkFile("code", "26-12-10 10:15", "37.9 KB", "<!-- v1 Classic Material Design Backup -->")
        }),
        "v2-material3": mkDir("26-12-24 19:40", {
          "index.html": mkFile("code", "26-12-24 19:40", "50.7 KB", "<!-- v2 Material Design 3 Template -->")
        }),
        snapshots: mkDir("26-12-21 18:02", {}),
        "release-notes.md": mkFile("doc", "26-12-24 12:30", "1.2 KB", "备份目录：用于对比历史版本与还原配置。"),
        "palette.json": mkFile("code", "26-12-24 14:18", "980 B", '{\n  "palettes": ["teal","blue","purple","amber","green","cyan","rose","orange","slate"]\n}'),
        "wireframe.svg": mkFile("img", "26-12-20 09:44", "6.1 KB", "<svg viewBox=\"0 0 800 600\">...</svg>")
      })
    })
  });

  function getNode(pathArr) {
    let cur = fsRoot;
    for (const seg of pathArr) {
      if (!cur || cur.type !== "dir" || !cur.children[seg]) return null;
      cur = cur.children[seg];
    }
    return cur;
  }

  function uniqueName(parentDir, baseName) {
    if (!parentDir.children[baseName]) return baseName;
    const dot = baseName.lastIndexOf(".");
    const hasExt = dot > 0 && parentDir.children[baseName].type !== "dir";
    const stem = hasExt ? baseName.slice(0, dot) : baseName;
    const ext = hasExt ? baseName.slice(dot) : "";
    let n = 1, cand = `${stem} (副本)${ext}`;
    while (parentDir.children[cand]) { n++; cand = `${stem} (副本 ${n})${ext}`; }
    return cand;
  }

  function isSubPath(parentArr, childArr) {
    if (childArr.length < parentArr.length) return false;
    return parentArr.every((seg, i) => childArr[i] === seg);
  }

  /* ---------- 应用状态 ---------- */
  const state = {
    gridCols: "自动",
    lang: "跟随系统",
    subInterval: "每 6 小时",
    showSkeleton: false,
    discoverCat: "all",
    history: ["discover"],
    multiSelect: false,
    fileView: "list", // list | grid
    fileLastDirView: "list",
    fileCat: "all", // all | img | audio | video | reverse | code
    fileCatGroup: null, // null = 全部, 或具体目录路径字符串
    fileFilter: "",
    treeExpanded: new Set(["/workspace/", "/workspace/project/", "/workspace/project/files template/"]),
    fileSort: "文件名 (从 A 到 Z)",
    showHidden: true,
    activePane: "L",
    panes: {
      L: { path: ["workspace", "project"], history: [], selected: [], lastAnchor: null }
    },
    clipboard: null, // { mode: 'copy' | 'cut', parentPath: [...], names: [...] }
    favorites: ["/workspace/project/files template", "/workspace/project/components", "/workspace/project/docs"],
    ctxTarget: null, // { side, dirPath, names: [...] } (names.length === 0 表示点击空白处)
    modMulti: false,
    modSelected: new Set(),
    modules: [
      { id: 1, code: "UI", color: "#2B5EA7", name: "MD3 Surface Engine", cat: "core", ver: "v2.0.4", next: "v2.0.7", tag: "核心 · 内置", desc: "动态表面层级与色调海拔映射", on: true },
      { id: 2, code: "PL", color: "#0F6B54", name: "Dynamic Palette 9", cat: "core", ver: "v2.1.0", next: "v2.1.2", tag: "主题 · 官方", desc: "9 套 Material You 配色，表面颜色自动适配主题", on: true },
      { id: 3, code: "FM", color: "#455D7A", name: "Adaptive File Explorer", cat: "core", ver: "v3.3.0", next: "", tag: "文件 · 内置", desc: "左侧分类与目录树浏览器，支持多选、打包下载与右键菜单", on: true },
      { id: 4, code: "MS", color: "#674799", name: "Media Previewer", cat: "media", ver: "v0.9.4", next: "v0.9.8", tag: "媒体 · 官方", desc: "响应式画廊网格、骨架屏与封面懒加载", on: true },
      { id: 5, code: "CS", color: "#825A0E", name: "Cloud Sync Bridge", cat: "sync", ver: "v1.1.0", next: "v1.2.0", tag: "同步 · 官方", desc: "增量备份配置、书签与订阅列表", on: false },
      { id: 6, code: "AI", color: "#933354", name: "OpenAI Connector", cat: "ai", ver: "v0.6.1", next: "v0.6.5", tag: "智能 · 可选", desc: "兼容多模型端点与自定义 Prompt 参数", on: true }
    ],
    feeds: [
      {
        section: "设计系统与组件", cat: "ui", badge: "MD", color: "#2B5EA7", source: "Material 3 Guidelines", hidden: false,
        items: [
          { title: "Tonal Surface 动态表面", meta: "评分 9.6 · 随主题色自适应", tag: "规范", icon: "layers" },
          { title: "9 套 Material You 色盘", meta: "评分 9.5 · 青绿 / 蓝 / 紫 / 琥珀", tag: "色彩", icon: "palette" },
          { title: "页内折叠分类卡片", meta: "评分 9.3 · 主题色标题分组", tag: "布局", icon: "view_agenda" },
          { title: "多选列表与批量操作栏", meta: "评分 9.4 · 复选框 + 拖拽排序", tag: "交互", icon: "checklist" }
        ]
      },
      {
        section: "画廊与内容流", cat: "media", badge: "MG", color: "#0F6B54", source: "Media Gallery Hub", hidden: false,
        items: [
          { title: "响应式卡片密度自适应", meta: "评分 8.9 · 自动 / 2 / 3 / 4 列", tag: "布局", icon: "grid_view" },
          { title: "骨架屏 Shimmer 过渡", meta: "评分 9.1 · 平滑加载占位", tag: "动效", icon: "blur_on" },
          { title: "空状态与引导 CTA", meta: "评分 8.8 · 清晰操作反馈", tag: "交互", icon: "inbox" }
        ]
      },
      {
        section: "文档与扩展服务", cat: "docs", badge: "EX", color: "#674799", source: "Workspace Extensions", hidden: false, errorDemo: true,
        items: [
          { title: "轮廓切口输入框表单", meta: "评分 9.3 · 浮动标签", tag: "表单", icon: "edit_note" },
          { title: "拖拽排序扩展列表", meta: "评分 9.0 · 原生 Drag & Drop", tag: "列表", icon: "drag_indicator" }
        ]
      }
    ],
    subscriptions: [],
    downloads: [],
    thanks: [
      ["设计语言参考", "融合了 Material Design 3 动态主题色、页内折叠分类卡片与多选交互规范。"],
      ["陈冠宇", "早期图标规范与结构建议；提供多尺寸排版测试支持。"],
      ["刘函 · Han", "忠实反馈者；协助梳理深浅模式下的对比度与可读性细节。"],
      ["naser si sny.", "收集反馈并提出弹窗内下拉菜单防裁切与桌面端适配方案。"],
      ["快乐小牛", "持续跟进组件交互一致性，协助测试无障碍与键盘 Esc 关闭逻辑。"],
      ["MonetCarlos", "长期关注设计模板演进，提供多套配色预览与高分辨率屏幕验证。"]
    ]
  };

  /* ---------- 收藏夹侧边栏渲染 ---------- */
  function renderFavorites() {
    const grp = $("#grpFavs");
    if (!grp) return;
    if (!state.favorites.length) {
      grp.innerHTML = `<div style="padding:8px 14px;font-size:12.5px;color:var(--md-on-surface-variant)">暂无收藏，右键文件项可添加</div>`;
    } else {
      grp.innerHTML = state.favorites.map(fp => {
        const parts = fp.split("/").filter(Boolean);
        const name = parts.at(-1) || "/";
        const node = getNode(parts);
        const ico = !node || node.type === "dir" ? "folder" : "description";
        return `<div class="drawer-item ripple" data-fav-jump="${fp}">
          <span class="ms fill" style="color:var(--md-primary)">${ico}</span>
          <span class="drawer-item-title">${name}</span>
        </div>`;
      }).join("");
    }
    const sec = document.querySelector('[data-collapse="grpFavs"]');
    if (sec && !sec.classList.contains("collapsed")) {
      grp.style.maxHeight = "none";
    }
  }

  /* ---------- 文件管理器核心渲染、多选与导航 ---------- */
  const iconOfType = t => ({ up: "drive_folder_upload", dir: "folder", code: "code", doc: "description", img: "image", audio: "music_note", video: "movie", zip: "folder_zip" }[t] || "draft");
  const typeLabel = t => ({ dir: "文件夹", code: "代码文件", doc: "文档文件", img: "图像文件", audio: "音频文件", video: "视频文件", zip: "压缩归档" }[t] || "文件");

  function parseBytes(sizeStr) {
    if (!sizeStr) return 0;
    const m = String(sizeStr).match(/([\d.]+)\s*(B|KB|MB|GB)/i);
    if (!m) return 0;
    const mult = { B: 1, KB: 1024, MB: 1048576, GB: 1073741824 }[m[2].toUpperCase()] || 1;
    return parseFloat(m[1]) * mult;
  }

  const FILE_CAT_META = {
    all: { label: "文件", allTitle: "全部文件", icon: "folder" },
    img: { label: "图片", allTitle: "全部图片", icon: "image" },
    audio: { label: "音频", allTitle: "全部音频", icon: "music_note" },
    video: { label: "视频", allTitle: "全部视频", icon: "movie" },
    reverse: { label: "逆向", allTitle: "全部逆向", icon: "memory" },
    code: { label: "代码", allTitle: "全部代码", icon: "code" }
  };

  function matchFileCat(cat, dirPath, name, node) {
    if (node.type === "dir") return false;
    if (cat === "img") return node.type === "img";
    if (cat === "audio") return node.type === "audio";
    if (cat === "video") return node.type === "video";
    if (cat === "reverse") return node.cat === "reverse" || dirPath.includes("reverse");
    if (cat === "code") return node.type === "code";
    return true;
  }

  function collectCatItems(cat, node = fsRoot, dirPath = [], out = []) {
    if (!node || node.type !== "dir") return out;
    for (const [name, child] of Object.entries(node.children)) {
      if (!state.showHidden && name.startsWith(".")) continue;
      if (child.type === "dir") {
        collectCatItems(cat, child, [...dirPath, name], out);
      } else if (matchFileCat(cat, dirPath, name, child)) {
        out.push({ name, node: child, dirPath: [...dirPath], dirStr: pathToStr(dirPath) });
      }
    }
    return out;
  }

  function countNodeItems(node) {
    if (!node || node.type !== "dir") return 0;
    let total = 0;
    for (const [n, child] of Object.entries(node.children)) {
      if (!state.showHidden && n.startsWith(".")) continue;
      total += child.type === "dir" ? countNodeItems(child) : 1;
    }
    return total;
  }

  function sortItemsList(items) {
    const mode = state.fileSort;
    return items.sort((a, b) => {
      const na = a.node, nb = b.node;
      if (na.type === "dir" && nb.type !== "dir") return -1;
      if (na.type !== "dir" && nb.type === "dir") return 1;
      if (mode === "文件名 (从 Z 到 A)") return b.name.localeCompare(a.name);
      if (mode === "修改日期 (从新到旧)") return (nb.date || "").localeCompare(na.date || "");
      if (mode === "修改日期 (从旧到新)") return (na.date || "").localeCompare(nb.date || "");
      if (mode === "类型 (从 A 到 Z)") return na.type.localeCompare(nb.type) || a.name.localeCompare(b.name);
      if (mode === "类型 (从 Z 到 A)") return nb.type.localeCompare(na.type) || b.name.localeCompare(a.name);
      if (mode === "大小 (从大到小)") {
        const sa = na.type === "dir" ? Object.keys(na.children).length : parseBytes(na.size);
        const sb = nb.type === "dir" ? Object.keys(nb.children).length : parseBytes(nb.size);
        return sb - sa || a.name.localeCompare(b.name);
      }
      if (mode === "大小 (从小到大)") {
        const sa = na.type === "dir" ? Object.keys(na.children).length : parseBytes(na.size);
        const sb = nb.type === "dir" ? Object.keys(nb.children).length : parseBytes(nb.size);
        return sa - sb || a.name.localeCompare(b.name);
      }
      return a.name.localeCompare(b.name);
    });
  }

  function getActiveEntries(side = "L") {
    const kw = (state.fileFilter || "").trim().toLowerCase();
    if (state.fileCat !== "all") {
      let items = collectCatItems(state.fileCat);
      if (state.fileCatGroup) items = items.filter(it => it.dirStr === state.fileCatGroup);
      if (kw) items = items.filter(it => it.name.toLowerCase().includes(kw) || it.dirStr.toLowerCase().includes(kw));
      return sortItemsList(items);
    }
    const p = state.panes[side];
    const dir = getNode(p.path) || fsRoot;
    const items = Object.keys(dir.children)
      .filter(n => (state.showHidden || !n.startsWith(".")) && (!kw || n.toLowerCase().includes(kw)))
      .map(name => ({ name, node: dir.children[name], dirPath: [...p.path], dirStr: pathToStr(p.path) }));
    return sortItemsList(items);
  }

  function getVisibleNames(side = "L") {
    return getActiveEntries(side).map(it => it.name);
  }

  function renderFilesRail() {
    $$("#filesCats .fcat-pill").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.fcat === state.fileCat);
    });
    const body = $("#filesTreeBody");
    if (!body) return;

    if (state.fileCat === "all") {
      const curStr = pathToStr(state.panes.L.path);
      const quickLocs = [
        { label: "工作区项目", path: ["workspace", "project"], icon: "home" },
        { label: "媒体样例", path: ["workspace", "project", "files template"], icon: "perm_media" },
        { label: "背景图库", path: ["workspace", "project", "files template", "bg"], icon: "photo_library" },
        { label: "逆向报告", path: ["workspace", "project", "reverse"], icon: "memory" },
        { label: "样式与组件", path: ["workspace", "project", "styles"], icon: "style" },
        { label: "历史备份", path: ["workspace", "backups"], icon: "history" }
      ];
      let html = `<div class="ftree-sec">位置</div>`;
      quickLocs.forEach(loc => {
        const node = getNode(loc.path);
        if (!node) return;
        const pStr = pathToStr(loc.path);
        const cnt = countNodeItems(node);
        html += `<button class="ftree-item ripple ${curStr === pStr ? "active" : ""}" type="button" data-tree-path="${pStr}">
          <span class="ms ftree-ico">${loc.icon}</span>
          <span class="ftree-lbl">${loc.label}</span>
          <span class="ftree-cnt">${cnt}</span>
        </button>`;
      });

      html += `<div class="ftree-div"></div><div class="ftree-sec">目录树</div>`;
      const renderTreeBranch = (node, pathArr, depth) => {
        const subDirs = Object.entries(node.children || {})
          .filter(([n, c]) => c.type === "dir" && (state.showHidden || !n.startsWith(".")))
          .sort(([a], [b]) => a.localeCompare(b));
        subDirs.forEach(([name, child]) => {
          const nextPath = [...pathArr, name];
          const pStr = pathToStr(nextPath);
          const hasSub = Object.entries(child.children || {}).some(([n, c]) => c.type === "dir" && (state.showHidden || !n.startsWith(".")));
          const isOpen = state.treeExpanded.has(pStr);
          const cnt = countNodeItems(child);
          const padL = 8 + depth * 14;
          html += `<button class="ftree-item ripple ${curStr === pStr ? "active" : ""}" style="padding-left:${padL}px" type="button" data-tree-path="${pStr}">
            <span class="ftree-caret ${hasSub ? (isOpen ? "open" : "") : "leaf"}" data-tree-toggle="${pStr}"><span class="ms">chevron_right</span></span>
            <span class="ms fill ftree-ico">folder</span>
            <span class="ftree-lbl">${name}</span>
            <span class="ftree-cnt">${cnt}</span>
          </button>`;
          if (hasSub && isOpen) renderTreeBranch(child, nextPath, depth + 1);
        });
      };
      renderTreeBranch(fsRoot, [], 0);
      body.innerHTML = html;
      return;
    }

    // 分类视图左侧分组树（参考图一：全部类别 + 按目录分组计数）
    const meta = FILE_CAT_META[state.fileCat];
    const allItems = collectCatItems(state.fileCat);
    const groups = new Map();
    allItems.forEach(it => {
      groups.set(it.dirStr, (groups.get(it.dirStr) || 0) + 1);
    });
    let html = `<button class="ftree-item ripple ${!state.fileCatGroup ? "active" : ""}" type="button" data-cat-group="">
      <span class="ms ftree-ico">${meta.icon}</span>
      <span class="ftree-lbl">${meta.allTitle}</span>
      <span class="ftree-cnt">${allItems.length}</span>
    </button>`;
    if (groups.size) {
      html += `<div class="ftree-div"></div><div class="ftree-sec">按目录分组</div>`;
      [...groups.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).forEach(([dirStr, cnt]) => {
        const segs = dirStr.split("/").filter(Boolean);
        const label = segs.length > 2 ? segs.slice(-2).join(" / ") : (segs.at(-1) || "/");
        html += `<button class="ftree-item ripple ${state.fileCatGroup === dirStr ? "active" : ""}" type="button" data-cat-group="${dirStr}" title="${dirStr}">
          <span class="ms ftree-ico">folder</span>
          <span class="ftree-lbl">${label}</span>
          <span class="ftree-cnt">${cnt}</span>
        </button>`;
      });
    }
    body.innerHTML = html;
  }

  function updateFilesTopbar() {
    const p = state.panes.L;
    let titleStr, subStr;
    if (state.fileCat !== "all") {
      const meta = FILE_CAT_META[state.fileCat];
      const entries = getActiveEntries("L");
      titleStr = state.fileCatGroup ? `${meta.label} · ${state.fileCatGroup}` : meta.allTitle;
      subStr = `共 ${entries.length} 项 · 已用 429.80G / 459.83G`;
    } else {
      const dir = getNode(p.path);
      const entries = dir ? Object.values(dir.children) : [];
      const dirs = entries.filter(x => x.type === "dir").length;
      const files = entries.length - dirs;
      titleStr = pathToStr(p.path);
      subStr = `文件夹: ${dirs} · 文件: ${files} · 已用 429.80G / 459.83G`;
    }
    const sec = $("#page-files");
    sec.dataset.title = titleStr;
    sec.dataset.sub = subStr;
    if (sec.classList.contains("active")) {
      $("#topTitle").textContent = titleStr;
      $("#topSub").textContent = subStr;
      $("#topSub").style.display = "";
    }
  }

  function updateBatchBar() {
    const side = state.activePane;
    const sel = state.panes[side].selected;
    const visible = getVisibleNames(side);
    const showBar = state.multiSelect || sel.length > 1;

    $("#page-files").classList.toggle("multi-mode", state.multiSelect || sel.length > 1);
    $("#fileToggleMulti").classList.toggle("active", state.multiSelect);
    $("#multiLbl").textContent = state.multiSelect ? "退出多选" : "多选";
    $("#fileBatchBar").classList.toggle("show", showBar);
    $("#batchCount").textContent = `已选 ${sel.length} 项`;
    const allSelected = visible.length > 0 && visible.every(n => sel.includes(n));
    $("#batchSelAllLbl").textContent = allSelected ? "取消全选" : "全选";

    const hasSel = sel.length > 0;
    ["#batchCopy", "#batchCut", "#batchFav", "#batchDelete"].forEach(id => {
      const btn = $(id);
      if (btn) btn.disabled = !hasSel;
    });
  }

  function updateClipboardBar() {
    const btn = $("#filePasteBar");
    if (!btn) return;
    if (state.clipboard && state.clipboard.names.length) {
      btn.style.display = "";
      const n = state.clipboard.names.length;
      $("#pasteBarLbl").textContent = n === 1 ? `粘贴「${state.clipboard.names[0]}」` : `粘贴 (${n} 项)`;
    } else {
      btn.style.display = "none";
    }
  }

  // 仅原地更新选中态，不重建 DOM（确保双击 dblclick 正常触发、按钮定位不丢失）
  function updateSelectionUI(side = "L") {
    state.activePane = "L";
    const selSet = new Set(state.panes.L.selected);
    $$(`#listL .file-row`).forEach(el => {
      el.classList.toggle("selected", el.dataset.name !== ".." && selSet.has(el.dataset.name));
    });
    updateFilesTopbar();
    updateBatchBar();
  }

  function renderPane(side = "L") {
    const p = state.panes.L;
    while (p.path.length && !getNode(p.path)) p.path.pop();
    const isCatMode = state.fileCat !== "all";
    const entries = getActiveEntries("L");
    const validNames = new Set(entries.map(e => e.name));
    p.selected = p.selected.filter(n => validNames.has(n));

    const pathEl = $("#pathL");
    if (isCatMode) {
      const meta = FILE_CAT_META[state.fileCat];
      const grpSeg = state.fileCatGroup
        ? `<span class="crumb-sep">/</span><span style="padding:2px 6px">${state.fileCatGroup}</span>`
        : "";
      pathEl.innerHTML = `<button class="crumb" data-cat-reset="1">${meta.allTitle}</button>${grpSeg}`;
    } else {
      let crumbs = `<button class="crumb" data-crumb-side="L" data-crumb-idx="0">/</button>`;
      p.path.forEach((seg, idx) => {
        crumbs += `<span class="crumb-sep">/</span><button class="crumb" data-crumb-side="L" data-crumb-idx="${idx + 1}">${seg}</button>`;
      });
      pathEl.innerHTML = crumbs;
    }

    const listEl = $("#listL");
    const isGrid = state.fileView === "grid";
    listEl.classList.toggle("grid-view", isGrid);

    const selSet = new Set(p.selected);
    $("#cntL").textContent = `${entries.length} 项`;
    const isCutItem = it => state.clipboard && state.clipboard.mode === "cut" &&
      pathToStr(state.clipboard.parentPath) === it.dirStr &&
      state.clipboard.names.includes(it.name);

    if (!entries.length) {
      const upHtml = (!isCatMode && p.path.length > 0 && !state.fileFilter) ? `
        <div class="file-row ripple ${isGrid ? "grid-dir" : ""}" style="${isGrid ? "margin-bottom:12px" : ""}" data-side="L" data-name=".." data-type="up">
          <div class="file-icon"><span class="ms">drive_folder_upload</span></div>
          <div class="file-meta"><div class="file-name">..</div><div class="file-date">返回上级目录</div></div>
        </div>` : "";
      listEl.innerHTML = upHtml + `<div class="empty-state" style="padding:40px 16px">
        <div class="empty-circle" style="width:60px;height:60px"><span class="ms" style="font-size:26px">folder_open</span></div>
        <h3 style="font-size:15.5px">${state.fileFilter ? "未找到匹配项目" : (isCatMode ? "该分类下暂无文件" : "此文件夹为空")}</h3>
        <p style="font-size:12.5px">${state.fileFilter ? "尝试更换关键词或清除过滤条件" : "可从左侧切换其他分类或目录"}</p>
      </div>`;
      return;
    }

    if (isGrid) {
      const dirItems = entries.filter(e => e.node.type === "dir");
      const fileItems = entries.filter(e => e.node.type !== "dir");
      let html = "";

      if (!isCatMode && (p.path.length > 0 || dirItems.length)) {
        html += `<div class="grid-sec-title">文件夹</div><div class="file-grid-dirs">`;
        if (p.path.length > 0 && !state.fileFilter) {
          html += `
            <div class="file-row grid-dir ripple" data-side="L" data-name=".." data-type="up">
              <div class="file-icon"><span class="ms">drive_folder_upload</span></div>
              <div class="file-meta"><div class="file-name">.. 返回上级</div></div>
            </div>`;
        }
        dirItems.forEach(it => {
          const { name, dirPath, dirStr } = it;
          const fp = fullPathOf(dirPath, name);
          const isSel = selSet.has(name), isFav = state.favorites.includes(fp), cut = isCutItem(it);
          html += `
            <div class="file-row grid-dir ripple ${isSel ? "selected" : ""} ${cut ? "is-cut" : ""}" data-side="L" data-name="${name}" data-dir="${dirStr}" data-type="dir">
              <span class="file-chk" data-row-chk="1"><span class="ms">check</span></span>
              <div class="file-icon"><span class="ms fill">folder</span></div>
              <div class="file-meta"><div class="file-name">${name}</div></div>
              <div class="file-badges">
                ${isFav ? '<span class="ms fill file-fav" title="已收藏">star</span>' : ""}
                <button class="file-more" data-row-menu="1" title="更多操作" aria-label="操作菜单"><span class="ms" style="font-size:18px">more_vert</span></button>
              </div>
            </div>`;
        });
        html += `</div>`;
      }

      if (fileItems.length) {
        html += `<div class="grid-sec-title">${isCatMode ? FILE_CAT_META[state.fileCat].label : "文件"}</div><div class="file-grid-files">`;
        fileItems.forEach(it => {
          const { name, node, dirPath, dirStr } = it;
          const fp = fullPathOf(dirPath, name);
          const isSel = selSet.has(name), isFav = state.favorites.includes(fp), cut = isCutItem(it);
          const ext = (name.split(".").pop() || "").toUpperCase();
          let thumbBody = `<span class="ms gf-thumb-ico">${iconOfType(node.type)}</span>`;
          if (node.type === "img") {
            thumbBody = node.src
              ? `<img class="gf-img" src="${encodeURI(node.src)}" alt="${name}" loading="lazy" decoding="async"><button class="gf-expand" type="button" data-row-expand="1" title="查看大图" aria-label="查看大图"><span class="ms">open_in_full</span></button>`
              : `<span class="ms gf-thumb-ico">image</span><button class="gf-expand" type="button" data-row-expand="1" title="预览" aria-label="预览"><span class="ms">open_in_full</span></button>`;
          } else if (node.type === "video") {
            thumbBody = (node.poster ? `<img class="gf-img" src="${encodeURI(node.poster)}" alt="${name}" loading="lazy" decoding="async">` : `<span class="ms gf-thumb-ico">movie</span>`)
              + `<span class="gf-play-badge"><span class="ms fill">play_arrow</span></span><span class="gf-ext-tag">${ext}</span>`;
          } else if (node.type === "audio") {
            thumbBody = (node.cover ? `<img class="gf-img" src="${encodeURI(node.cover)}" alt="${name}" loading="lazy" decoding="async">` : `<span class="ms gf-thumb-ico">music_note</span>`)
              + `<span class="gf-play-badge"><span class="ms fill">music_note</span></span><span class="gf-ext-tag">${ext}</span>`;
          } else if (node.type === "code" || node.type === "doc") {
            thumbBody = `<div class="gf-snippet">${(node.content || "").replace(/</g, "&lt;")}</div>`;
          }
          const footMeta = isCatMode
            ? `${node.size || "0 B"} · ${dirPath.at(-1) || "/"}`
            : `${node.size || "0 B"} · ${node.date.split(" ")[0]}`;
          html += `
            <div class="file-row grid-file ripple ${isSel ? "selected" : ""} ${cut ? "is-cut" : ""}" data-side="L" data-name="${name}" data-dir="${dirStr}" data-type="${node.type}">
              <div class="gf-thumb ${(node.type === "img" && !node.src) ? "img-art" : ""}">
                <span class="file-chk" data-row-chk="1"><span class="ms">check</span></span>
                ${thumbBody}
              </div>
              <div class="gf-foot">
                <span class="ms fill gf-type-ico ${node.type}">${iconOfType(node.type)}</span>
                <div class="file-meta">
                  <div class="file-name">${name}</div>
                  <div class="file-date">${footMeta}</div>
                </div>
                <div class="file-badges">
                  ${isFav ? '<span class="ms fill file-fav" style="font-size:16px" title="已收藏">star</span>' : ""}
                  <button class="file-more" data-row-menu="1" title="更多操作" aria-label="操作菜单"><span class="ms" style="font-size:18px">more_vert</span></button>
                </div>
              </div>
            </div>`;
        });
        html += `</div>`;
      }
      listEl.innerHTML = html;
      return;
    }

    const rows = [];
    if (!isCatMode && p.path.length > 0 && !state.fileFilter) {
      rows.push(`
        <div class="file-row ripple" data-side="L" data-name=".." data-type="up">
          <div class="file-icon"><span class="ms">drive_folder_upload</span></div>
          <div class="file-meta"><div class="file-name">..</div><div class="file-date">返回上级目录</div></div>
        </div>`);
    }
    entries.forEach(it => {
      const { name, node, dirPath, dirStr } = it;
      const fp = fullPathOf(dirPath, name);
      const isSel = selSet.has(name), isFav = state.favorites.includes(fp), cut = isCutItem(it);
      const subMeta = node.type === "dir"
        ? `${node.date} · ${Object.keys(node.children).length} 项`
        : (isCatMode ? `${node.size || "0 B"} · ${dirStr}` : `${node.date} · ${node.size || "0 B"}`);
      rows.push(`
        <div class="file-row ripple ${isSel ? "selected" : ""} ${cut ? "is-cut" : ""}" data-side="L" data-name="${name}" data-dir="${dirStr}" data-type="${node.type}">
          <span class="file-chk" data-row-chk="1"><span class="ms">check</span></span>
          <div class="file-icon"><span class="ms ${node.type === "dir" ? "fill" : ""}">${iconOfType(node.type)}</span></div>
          <div class="file-meta">
            <div class="file-name">${name}</div>
            <div class="file-date">${subMeta}</div>
          </div>
          <div class="file-badges">
            ${isFav ? '<span class="ms fill file-fav" title="已收藏">star</span>' : ""}
            <button class="file-more" data-row-menu="1" title="更多操作" aria-label="操作菜单"><span class="ms" style="font-size:19px">more_vert</span></button>
          </div>
        </div>`);
    });
    listEl.innerHTML = rows.join("");
  }

  function renderFiles() {
    $("#fileToggleView").classList.toggle("active", state.fileView === "grid");
    $("#viewIcon").textContent = state.fileView === "grid" ? "view_list" : "grid_view";
    $("#viewLbl").textContent = state.fileView === "grid" ? "列表视图" : "网格视图";

    state.activePane = "L";
    renderFilesRail();
    renderPane("L");
    updateFilesTopbar();
    updateBatchBar();
    updateClipboardBar();
    renderFavorites();
  }

  function navigatePane(side, newPath, pushHistory = true) {
    const p = state.panes.L;
    if (!getNode(newPath)) return;
    if (pushHistory && pathToStr(p.path) !== pathToStr(newPath)) {
      p.history.push([...p.path]);
    }
    state.fileCat = "all";
    state.fileCatGroup = null;
    p.path = [...newPath];
    p.selected = [];
    p.lastAnchor = null;
    // 自动展开父目录节点以便目录树高亮可见
    for (let i = 1; i <= newPath.length; i++) {
      state.treeExpanded.add(pathToStr(newPath.slice(0, i)));
    }
    renderFiles();
  }

  function openEntry(side, name, overrideDirPath = null) {
    const p = state.panes.L;
    if (name === "..") {
      if (p.path.length > 0) navigatePane("L", p.path.slice(0, -1));
      else toast("已在根目录");
      return;
    }
    const targetDir = overrideDirPath || p.path;
    const dir = getNode(targetDir);
    const node = dir?.children?.[name];
    if (!node) return;
    if (node.type === "dir") {
      navigatePane("L", [...targetDir, name]);
    } else if (node.type === "audio" && node.src) {
      openAudioPlayer(targetDir, name);
    } else if (node.type === "video" && node.src) {
      openVideoPlayer(targetDir, name);
    } else if (node.type === "img" && node.src) {
      openImgViewer(targetDir, name);
    } else {
      previewNodeRef = { name, node };
      $("#previewTitle").textContent = name;
      $("#previewMeta").textContent = `${typeLabel(node.type)} · ${node.size || "0 B"} · 修改于 ${node.date} · ${fullPathOf(targetDir, name)}`;
      $("#previewContent").textContent = node.content || "(空文件)";
      openDialog("dlgFilePreview");
    }
  }

  /* ---------- 统一下载与文件夹打包 ZIP 辅助函数 (严格只读，不修改原文件) ---------- */
  let previewNodeRef = null;

  // 纯前端零依赖标准 ZIP 生成器 (支持 UTF-8 中文路径、递归子目录、CRC32 校验)
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[i] = c >>> 0;
    }
    return t;
  })();
  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  function buildZipBlob(entries) {
    const enc = new TextEncoder();
    const now = new Date();
    const dosTime = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((now.getSeconds() >> 1) & 31);
    const dosDate = (((Math.max(1980, now.getFullYear()) - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);
    const localParts = [], centralParts = [];
    let offset = 0;

    for (const entry of entries) {
      const nameBytes = enc.encode(entry.path);
      const data = entry.bytes || new Uint8Array(0);
      const isDir = entry.path.endsWith("/");
      const crc = crc32(data);

      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true);
      lh.setUint16(4, 20, true);
      lh.setUint16(6, 0x0800, true); // UTF-8
      lh.setUint16(8, 0, true);      // Store
      lh.setUint16(10, dosTime, true);
      lh.setUint16(12, dosDate, true);
      lh.setUint32(14, crc, true);
      lh.setUint32(18, data.length, true);
      lh.setUint32(22, data.length, true);
      lh.setUint16(26, nameBytes.length, true);
      lh.setUint16(28, 0, true);

      localParts.push(new Uint8Array(lh.buffer), nameBytes, data);

      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true);
      ch.setUint16(4, 20, true);
      ch.setUint16(6, 20, true);
      ch.setUint16(8, 0x0800, true);
      ch.setUint16(10, 0, true);
      ch.setUint16(12, dosTime, true);
      ch.setUint16(14, dosDate, true);
      ch.setUint32(16, crc, true);
      ch.setUint32(20, data.length, true);
      ch.setUint32(24, data.length, true);
      ch.setUint16(28, nameBytes.length, true);
      ch.setUint16(30, 0, true);
      ch.setUint16(32, 0, true);
      ch.setUint16(34, 0, true);
      ch.setUint16(36, 0, true);
      ch.setUint32(38, isDir ? 0x10 : 0, true);
      ch.setUint32(42, offset, true);

      centralParts.push(new Uint8Array(ch.buffer), nameBytes);
      offset += 30 + nameBytes.length + data.length;
    }

    const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
    const eocd = new DataView(new ArrayBuffer(22));
    eocd.setUint32(0, 0x06054b50, true);
    eocd.setUint16(4, 0, true);
    eocd.setUint16(6, 0, true);
    eocd.setUint16(8, entries.length, true);
    eocd.setUint16(10, entries.length, true);
    eocd.setUint32(12, centralSize, true);
    eocd.setUint32(16, offset, true);
    eocd.setUint16(20, 0, true);

    return new Blob([...localParts, ...centralParts, new Uint8Array(eocd.buffer)], { type: "application/zip" });
  }

  function triggerBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  async function collectZipEntries(name, node, prefix, out, stats) {
    const enc = new TextEncoder();
    if (node.type === "dir") {
      const dirPrefix = `${prefix}${name}/`;
      const keys = Object.keys(node.children || {});
      if (!keys.length) {
        out.push({ path: dirPrefix, bytes: new Uint8Array(0) });
      } else {
        for (const k of keys) {
          await collectZipEntries(k, node.children[k], dirPrefix, out, stats);
        }
      }
      return;
    }
    const filePath = `${prefix}${name}`;
    if (node.src) {
      try {
        const res = await fetch(encodeURI(node.src));
        if (!res.ok) throw new Error("HTTP " + res.status);
        const bytes = new Uint8Array(await res.arrayBuffer());
        out.push({ path: filePath, bytes });
      } catch {
        // file:// 协议下浏览器会拦截跨文件 fetch，保留清单说明以确保 ZIP 结构完整不报错
        stats.localBlocked++;
        const note = `[本地媒体占位说明]\n文件名：${name}\n原始路径：${node.src}\n文件大小：${node.size || "未知"}\n说明：当前通过 file:// 直接打开本地网页，浏览器安全策略禁止脚本读取本地二进制媒体；如需打包原始媒体字节，请通过本地服务打开或直接单文件下载。\n`;
        out.push({ path: filePath + ".txt", bytes: enc.encode(note) });
      }
    } else {
      const bytes = enc.encode(node.content || `// ${name}\n`);
      out.push({ path: filePath, bytes });
    }
  }

  function downloadFileNode(name, node) {
    if (!node || node.type === "dir") return false;
    if (node.src) {
      const a = document.createElement("a");
      a.href = encodeURI(node.src);
      a.download = name;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } else {
      const blob = new Blob([node.content || `// ${name}\n`], { type: "text/plain;charset=utf-8" });
      triggerBlobDownload(blob, name);
    }
    return true;
  }

  async function downloadSelection(dirPath, names) {
    const dir = getNode(dirPath);
    if (!dir || !names.length) { toast("请先选择要下载的文件或文件夹"); return; }
    const items = names.map(n => ({ name: n, node: dir.children[n] })).filter(x => x.node);
    if (!items.length) return;

    // 单个普通文件直接下载；包含文件夹或多选多项时自动打包为 ZIP 压缩包
    if (items.length === 1 && items[0].node.type !== "dir") {
      downloadFileNode(items[0].name, items[0].node);
      toast(`已开始下载：${items[0].name}`);
      return;
    }

    const zipName = items.length === 1
      ? `${items[0].name}.zip`
      : `${(dirPath.at(-1) || "archive")}_${items.length}项.zip`;
    toast(`正在打包压缩 ${zipName}...`);

    const entries = [];
    const stats = { localBlocked: 0 };
    for (const item of items) {
      await collectZipEntries(item.name, item.node, "", entries, stats);
    }
    const zipBlob = buildZipBlob(entries);
    triggerBlobDownload(zipBlob, zipName);
    if (stats.localBlocked > 0) {
      toast(`已下载 ${zipName}（file:// 模式下 ${stats.localBlocked} 个本地媒体已写入清单说明）`);
    } else {
      toast(`已打包下载：${zipName}（共 ${entries.length} 项）`);
    }
  }

  /* ==========================================================================
     MD3 媒体播放器 (音频 / 视频 / 图片 + 常驻底部播放栏，严格只读访问媒体文件)
     ========================================================================== */
  const fmtMediaTime = sec => {
    if (!isFinite(sec) || sec < 0) return "00:00";
    const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return `${pad2(m)}:${pad2(s)}`;
  };
  const setSliderFill = (el, pct) => el.style.setProperty("--p", `${Math.max(0, Math.min(100, pct))}%`);

  /* --- 通用倍速上浮选择菜单 (参考图三，遵循 MD3 / Classic 设计语言) --- */
  function closeAllSpeedPickers(except = null) {
    $$(".speed-picker.open").forEach(p => { if (p !== except) p.classList.remove("open"); });
  }
  function bindSpeedPicker(pickerId, onSelect) {
    const picker = $(pickerId);
    const btn = picker.querySelector(".speed-trigger");
    const valEl = btn.querySelector("span");
    const menu = picker.querySelector(".speed-menu");
    btn.addEventListener("click", e => {
      e.stopPropagation();
      const willOpen = !picker.classList.contains("open");
      closeAllSpeedPickers(picker);
      picker.classList.toggle("open", willOpen);
    });
    menu.addEventListener("click", e => {
      const opt = e.target.closest(".speed-opt");
      if (!opt) return;
      e.stopPropagation();
      const rate = parseFloat(opt.dataset.speed);
      const label = opt.textContent.trim();
      menu.querySelectorAll(".speed-opt").forEach(o => o.classList.toggle("active", o === opt));
      valEl.textContent = label;
      picker.classList.remove("open");
      onSelect(rate, label);
    });
  }
  document.addEventListener("click", () => closeAllSpeedPickers());

  /* --- 常驻底部播放栏状态管理 (图四样式，位于底部导航栏上方) --- */
  let activeMedia = null; // null | "audio" | "video"
  const miniPlayer = $("#miniPlayer");

  function syncMiniPlayer() {
    if (!activeMedia) {
      miniPlayer.classList.remove("show");
      return;
    }
    miniPlayer.classList.add("show");
    const isAudio = activeMedia === "audio";
    const el = isAudio ? audioEl : videoEl;
    const item = isAudio ? apList[apIdx] : vpList[vpIdx];
    const thumbImg = $("#mpThumbImg"), thumbIco = $("#mpThumbIco");

    if (item) {
      const ext = (item.name.split(".").pop() || (isAudio ? "AUDIO" : "VIDEO")).toUpperCase();
      $("#mpTitle").textContent = item.name;
      $("#mpSub").textContent = `${isAudio ? "音频" : "视频"} · ${ext} · ${item.node.size || "0 B"}`;
      const imgSrc = isAudio ? item.node.cover : item.node.poster;
      if (imgSrc) {
        thumbImg.src = encodeURI(imgSrc);
        thumbImg.style.display = "block";
        thumbIco.style.display = "none";
      } else {
        thumbImg.style.display = "none";
        thumbIco.style.display = "";
        thumbIco.textContent = isAudio ? "music_note" : "movie";
      }
    }

    $("#mpPlayIco").textContent = el.paused ? "play_arrow" : "pause";
    const pct = el.duration ? (el.currentTime / el.duration) * 100 : 0;
    $("#mpProgressFill").style.width = `${Math.max(0, Math.min(100, pct))}%`;
    $("#mpTime").textContent = `${fmtMediaTime(el.currentTime)} / ${fmtMediaTime(el.duration)}`;
    const volPct = el.muted ? 0 : Math.round(el.volume * 100);
    $("#mpVol").value = volPct;
    setSliderFill($("#mpVol"), volPct);
    $("#mpVolIco").textContent = volPct === 0 ? "volume_off" : volPct < 50 ? "volume_down" : "volume_up";

    const mpLoop = $("#mpLoop");
    mpLoop.style.display = isAudio ? "" : "none";
    if (isAudio) syncLoopButtons();
  }

  function stopAndDismissMiniPlayer() {
    if (!audioEl.paused) audioEl.pause();
    if (!videoEl.paused) videoEl.pause();
    activeMedia = null;
    miniPlayer.classList.remove("show");
  }

  /* --- 1. MD3 音频播放器 (含列表循环/单曲循环/乱序播放 + 拖拽重排播放列表) --- */
  const audioEl = $("#audioEl");
  const LOOP_MODES = [
    { id: "all", icon: "repeat", label: "列表循环" },
    { id: "one", icon: "repeat_one", label: "单曲循环" },
    { id: "shuffle", icon: "shuffle", label: "乱序播放" }
  ];
  let apList = [], apIdx = 0, apLoopIdx = 0, apRate = 1, apSeeking = false;
  let apChecked = new Set();
  let apSleepEndAt = 0, apSleepInterval = null, apSleepPreset = "0";

  function updateSleepTimerUI() {
    const btn = $("#apTimerBtn"), lbl = $("#apTimerLbl");
    if (!apSleepEndAt) {
      btn.classList.remove("active");
      lbl.textContent = "定时关闭";
      btn.title = "定时关闭：未开启";
      return;
    }
    const remSec = Math.max(0, Math.ceil((apSleepEndAt - Date.now()) / 1000));
    if (remSec <= 0) {
      clearSleepTimer(false);
      if (!audioEl.paused) audioEl.pause();
      toast("定时关闭已生效，已暂停播放");
      return;
    }
    const mm = Math.floor(remSec / 60), ss = remSec % 60;
    const text = mm >= 60 ? `${Math.floor(mm / 60)}:${pad2(mm % 60)}:${pad2(ss)}` : `${pad2(mm)}:${pad2(ss)}`;
    btn.classList.add("active");
    lbl.textContent = text;
    btn.title = `定时关闭剩余 ${text}`;
  }

  function clearSleepTimer(showMsg = true) {
    clearInterval(apSleepInterval);
    apSleepInterval = null;
    apSleepEndAt = 0;
    apSleepPreset = "0";
    $$("#apTimerMenu .speed-opt").forEach(o => o.classList.toggle("active", o.dataset.sleep === "0"));
    updateSleepTimerUI();
    if (showMsg) toast("已关闭定时关闭");
  }

  function startSleepTimer(minutes, presetKey) {
    clearInterval(apSleepInterval);
    apSleepPreset = presetKey;
    apSleepEndAt = Date.now() + minutes * 60 * 1000;
    $$("#apTimerMenu .speed-opt").forEach(o => o.classList.toggle("active", o.dataset.sleep === presetKey));
    updateSleepTimerUI();
    apSleepInterval = setInterval(updateSleepTimerUI, 1000);
    toast(`已设置 ${minutes} 分钟后自动暂停`);
  }

  // 定时关闭菜单绑定
  $("#apTimerBtn").addEventListener("click", e => {
    e.stopPropagation();
    const picker = $("#apTimerPicker");
    const willOpen = !picker.classList.contains("open");
    closeAllSpeedPickers(picker);
    picker.classList.toggle("open", willOpen);
  });
  $("#apTimerMenu").addEventListener("click", e => {
    const opt = e.target.closest("[data-sleep]");
    if (!opt) return;
    e.stopPropagation();
    $("#apTimerPicker").classList.remove("open");
    const val = opt.dataset.sleep;
    if (val === "0") {
      clearSleepTimer(true);
    } else if (val === "custom") {
      const inp = $("#sleepCustomInput");
      inp.value = "";
      syncFields();
      openDialog("dlgSleepTimer");
      setTimeout(() => inp.focus(), 60);
    } else {
      startSleepTimer(parseInt(val, 10), val);
    }
  });
  $("#btnSleepCancel").onclick = () => $("#dlgSleepTimer").classList.remove("show");
  $("#dlgSleepTimer").addEventListener("click", e => {
    if (e.target === $("#dlgSleepTimer")) {
      e.stopImmediatePropagation();
      $("#dlgSleepTimer").classList.remove("show");
    }
  }, true);
  $("#btnSleepOk").onclick = () => {
    const mins = parseInt($("#sleepCustomInput").value, 10);
    if (!mins || mins < 1 || mins > 999) {
      toast("请输入 1-999 之间的整数分钟");
      return;
    }
    $("#dlgSleepTimer").classList.remove("show");
    startSleepTimer(mins, "custom");
  };
  $("#sleepCustomInput").addEventListener("keydown", e => {
    if (e.key === "Enter") $("#btnSleepOk").click();
  });

  // 定位到当前播放曲目
  $("#apLocate").onclick = () => {
    const activeRow = $("#apPlaylist .ap-pl-item.active");
    if (!activeRow) return;
    activeRow.scrollIntoView({ behavior: "smooth", block: "center" });
    activeRow.classList.remove("locate-pulse");
    activeRow.offsetWidth;
    activeRow.classList.add("locate-pulse");
    toast(`已定位到：${apList[apIdx]?.name || ""}`);
  };

  function syncLoopButtons() {
    const m = LOOP_MODES[apLoopIdx];
    const active = m.id !== "all";
    $("#apLoopIco").textContent = m.icon;
    $("#apLoop").title = m.label;
    $("#apLoop").classList.toggle("mode-active", active);
    $("#mpLoopIco").textContent = m.icon;
    $("#mpLoop").title = m.label;
    $("#mpLoop").classList.toggle("mode-active", active);
  }

  function cycleApLoopMode() {
    apLoopIdx = (apLoopIdx + 1) % LOOP_MODES.length;
    syncLoopButtons();
    toast(`播放顺序：${LOOP_MODES[apLoopIdx].label}`);
  }

  function pickNextAudioIdx(step) {
    if (apList.length <= 1) return 0;
    if (LOOP_MODES[apLoopIdx].id === "shuffle") {
      let next = apIdx;
      while (next === apIdx) next = Math.floor(Math.random() * apList.length);
      return next;
    }
    return (apIdx + step + apList.length) % apList.length;
  }

  function syncApPlaylistHeader() {
    const valid = new Set(apList.map(x => x.name));
    apChecked.forEach(n => { if (!valid.has(n)) apChecked.delete(n); });
    const cnt = apChecked.size, total = apList.length;
    $("#apPlHeadLbl").textContent = cnt ? `已选 ${cnt} / ${total} 首` : `播放列表 (${total})`;
    $("#apPlSelectAll").textContent = (total > 0 && cnt === total) ? "取消全选" : "全选";
    $("#apPlSelectAll").disabled = total === 0;
    $("#apPlDeleteSel").disabled = cnt === 0;
    $("#apPlDelLbl").textContent = cnt ? `删除 (${cnt})` : "删除";
  }

  function removeApTracks(namesToRemove) {
    const rmSet = new Set(namesToRemove);
    if (!rmSet.size) return;
    const curItem = apList[apIdx];
    const wasPlaying = !audioEl.paused;
    const removedCurrent = curItem && rmSet.has(curItem.name);

    apList = apList.filter(x => !rmSet.has(x.name));
    rmSet.forEach(n => apChecked.delete(n));

    if (!apList.length) {
      audioEl.pause();
      audioEl.removeAttribute("src");
      audioEl.load();
      apIdx = 0;
      $("#apCounter").textContent = "0 / 0";
      $("#apTitle").textContent = "播放列表为空";
      $("#apMeta").textContent = "已从列表移除全部曲目";
      $("#apCoverImg").style.display = "none";
      $("#apFallbackIco").style.display = "";
      $("#apSeek").value = 0; setSliderFill($("#apSeek"), 0);
      $("#apCur").textContent = "00:00"; $("#apDur").textContent = "00:00";
      if (activeMedia === "audio") { activeMedia = null; miniPlayer.classList.remove("show"); }
      renderApPlaylist();
      toast("已清空播放列表（不影响原文件）");
      return;
    }

    if (removedCurrent) {
      const nextIdx = Math.min(apIdx, apList.length - 1);
      loadAudioTrack(nextIdx, wasPlaying);
    } else {
      apIdx = Math.max(0, apList.indexOf(curItem));
      $("#apCounter").textContent = `${apIdx + 1} / ${apList.length}`;
      renderApPlaylist();
      if (activeMedia === "audio") syncMiniPlayer();
    }
    toast(rmSet.size === 1 ? "已从播放列表移除 1 首曲目" : `已从播放列表移除 ${rmSet.size} 首曲目`);
  }

  function renderApPlaylist() {
    syncApPlaylistHeader();
    if (!apList.length) {
      $("#apPlaylist").innerHTML = '<div class="ap-pl-empty">当前播放列表为空</div>';
      return;
    }
    $("#apPlaylist").innerHTML = apList.map((item, i) => {
      const isChk = apChecked.has(item.name);
      return `
      <div class="ap-pl-item ripple ${i === apIdx ? "active" : ""} ${isChk ? "checked" : ""}" data-ap-idx="${i}">
        <span class="ap-pl-chk" data-ap-chk="${i}" title="选择曲目"><span class="ms">check</span></span>
        <span class="ms" style="font-size:18px;flex:none">${i === apIdx ? "graphic_eq" : "music_note"}</span>
        <span class="ap-pl-name">${item.name}</span>
        <span class="ap-pl-size">${item.node.size || ""}</span>
        <button class="ap-pl-del" type="button" data-ap-del="${i}" title="从播放列表移除"><span class="ms">delete_outline</span></button>
        <span class="ap-drag-handle" title="拖动调整顺序"><span class="ms">reorder</span></span>
      </div>`;
    }).join("");
  }

  function loadAudioTrack(idx, autoPlay = true) {
    if (!apList.length) return;
    if (!videoEl.paused) videoEl.pause();
    apIdx = (idx + apList.length) % apList.length;
    activeMedia = "audio";
    const { name, node } = apList[apIdx];
    const ext = (name.split(".").pop() || "AUDIO").toUpperCase();
    $("#apCounter").textContent = `${apIdx + 1} / ${apList.length}`;
    $("#apTitle").textContent = name;
    $("#apMeta").textContent = `${ext} · ${node.size || "0 B"} · ${node.date}`;

    if (node.cover) {
      $("#apCoverImg").src = encodeURI(node.cover);
      $("#apCoverImg").style.display = "block";
      $("#apFallbackIco").style.display = "none";
    } else {
      $("#apCoverImg").style.display = "none";
      $("#apFallbackIco").style.display = "";
    }

    audioEl.src = encodeURI(node.src);
    audioEl.playbackRate = apRate;
    $("#apSeek").value = 0; setSliderFill($("#apSeek"), 0);
    $("#apCur").textContent = "00:00"; $("#apDur").textContent = "00:00";
    renderApPlaylist();
    syncMiniPlayer();
    if (autoPlay) audioEl.play().catch(() => {});
  }

  function openAudioPlayer(dirPath, name) {
    const dir = getNode(dirPath);
    if (!dir) return;
    const sameTrack = activeMedia === "audio" && apList[apIdx]?.name === name;
    if (!sameTrack) {
      apChecked.clear();
      apList = Object.entries(dir.children)
        .filter(([, n]) => n.type === "audio" && n.src)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([n, node]) => ({ name: n, node }));
      const idx = Math.max(0, apList.findIndex(x => x.name === name));
      openDialog("dlgAudioPlayer");
      loadAudioTrack(idx, true);
    } else {
      openDialog("dlgAudioPlayer");
      renderApPlaylist();
    }
  }

  audioEl.volume = 0.85; setSliderFill($("#apVol"), 85);
  syncLoopButtons();
  bindSpeedPicker("#apSpeedPicker", (rate, label) => {
    apRate = rate;
    audioEl.playbackRate = rate;
    toast(`音频播放速度：${label}`);
  });

  audioEl.addEventListener("play", () => {
    if (!videoEl.paused) videoEl.pause();
    activeMedia = "audio";
    $("#apPlayIco").textContent = "pause";
    $("#apCover").classList.add("playing");
    syncMiniPlayer();
  });
  audioEl.addEventListener("pause", () => {
    $("#apPlayIco").textContent = "play_arrow";
    $("#apCover").classList.remove("playing");
    if (activeMedia === "audio") syncMiniPlayer();
  });
  audioEl.addEventListener("loadedmetadata", () => {
    $("#apDur").textContent = fmtMediaTime(audioEl.duration);
    if (activeMedia === "audio") syncMiniPlayer();
  });
  audioEl.addEventListener("timeupdate", () => {
    if (apSeeking || !audioEl.duration) return;
    const pct = (audioEl.currentTime / audioEl.duration) * 100;
    $("#apSeek").value = Math.round(pct * 10);
    setSliderFill($("#apSeek"), pct);
    $("#apCur").textContent = fmtMediaTime(audioEl.currentTime);
    if (activeMedia === "audio") {
      $("#mpProgressFill").style.width = `${pct}%`;
      $("#mpTime").textContent = `${fmtMediaTime(audioEl.currentTime)} / ${fmtMediaTime(audioEl.duration)}`;
    }
  });
  audioEl.addEventListener("ended", () => {
    if (LOOP_MODES[apLoopIdx].id === "one") {
      audioEl.currentTime = 0;
      audioEl.play().catch(() => {});
    } else {
      loadAudioTrack(pickNextAudioIdx(1), true);
    }
  });

  $("#apPlay").onclick = () => { audioEl.paused ? audioEl.play().catch(() => {}) : audioEl.pause(); };
  $("#apPrev").onclick = () => loadAudioTrack(pickNextAudioIdx(-1), true);
  $("#apNext").onclick = () => loadAudioTrack(pickNextAudioIdx(1), true);
  $("#apLoop").onclick = cycleApLoopMode;
  $("#apMinimize").onclick = () => {
    closeAllModals();
    syncMiniPlayer();
  };
  $("#apStopClose").onclick = () => {
    audioEl.pause();
    if (activeMedia === "audio") { activeMedia = null; miniPlayer.classList.remove("show"); }
    closeAllModals();
  };
  $("#apSeek").addEventListener("input", () => {
    apSeeking = true;
    const pct = $("#apSeek").value / 10;
    setSliderFill($("#apSeek"), pct);
    if (audioEl.duration) $("#apCur").textContent = fmtMediaTime((pct / 100) * audioEl.duration);
  });
  $("#apSeek").addEventListener("change", () => {
    if (audioEl.duration) audioEl.currentTime = ($("#apSeek").value / 1000) * audioEl.duration;
    apSeeking = false;
    if (activeMedia === "audio") syncMiniPlayer();
  });
  $("#apVol").addEventListener("input", () => {
    const v = +$("#apVol").value;
    audioEl.muted = v === 0;
    audioEl.volume = v / 100;
    setSliderFill($("#apVol"), v);
    $("#apVolIco").textContent = v === 0 ? "volume_off" : v < 50 ? "volume_down" : "volume_up";
    if (activeMedia === "audio") syncMiniPlayer();
  });
  $("#apMute").onclick = () => {
    audioEl.muted = !audioEl.muted;
    $("#apVolIco").textContent = audioEl.muted ? "volume_off" : "volume_up";
    if (activeMedia === "audio") syncMiniPlayer();
  };

  // 音频播放列表：复选框勾选 / 单项移除 / 批量删除 / 点击切歌 / 指针拖拽排序
  $("#apPlSelectAll").onclick = () => {
    if (!apList.length) return;
    if (apChecked.size === apList.length) apChecked.clear();
    else apList.forEach(x => apChecked.add(x.name));
    renderApPlaylist();
  };
  $("#apPlDeleteSel").onclick = () => {
    if (!apChecked.size) return;
    removeApTracks([...apChecked]);
  };

  let apDragJustEnded = false;
  $("#apPlaylist").addEventListener("click", e => {
    if (apDragJustEnded || e.target.closest(".ap-drag-handle")) return;
    const chk = e.target.closest("[data-ap-chk]");
    if (chk) {
      e.stopPropagation();
      const idx = +chk.dataset.apChk;
      const name = apList[idx]?.name;
      if (name) {
        if (apChecked.has(name)) apChecked.delete(name);
        else apChecked.add(name);
        renderApPlaylist();
      }
      return;
    }
    const delBtn = e.target.closest("[data-ap-del]");
    if (delBtn) {
      e.stopPropagation();
      const idx = +delBtn.dataset.apDel;
      const name = apList[idx]?.name;
      if (name) removeApTracks([name]);
      return;
    }
    const item = e.target.closest("[data-ap-idx]");
    if (item) loadAudioTrack(+item.dataset.apIdx, true);
  });
  $("#apPlaylist").addEventListener("pointerdown", e => {
    const handle = e.target.closest(".ap-drag-handle");
    if (!handle || apList.length < 2) return;
    e.preventDefault();
    const listEl = $("#apPlaylist");
    const row = handle.closest(".ap-pl-item");
    const rows = [...listEl.querySelectorAll(".ap-pl-item")];
    const fromIdx = rows.indexOf(row);
    if (fromIdx < 0) return;

    const rects = rows.map(r => r.getBoundingClientRect());
    const rowH = rects[fromIdx].height + 2;
    const startY = e.clientY;
    let toIdx = fromIdx;

    row.classList.add("is-dragging");
    rows.forEach(r => { if (r !== row) r.classList.add("is-shifting"); });
    handle.setPointerCapture?.(e.pointerId);

    const onMove = ev => {
      const dy = ev.clientY - startY;
      row.style.transform = `translateY(${dy}px)`;
      const center = rects[fromIdx].top + rects[fromIdx].height / 2 + dy;
      let target = fromIdx;
      for (let i = 0; i < rects.length; i++) {
        if (i < fromIdx && center < rects[i].top + rects[i].height * 0.55) { target = i; break; }
        if (i > fromIdx && center > rects[i].top + rects[i].height * 0.45) target = i;
      }
      if (target !== toIdx) {
        toIdx = target;
        rows.forEach((r, i) => {
          if (i === fromIdx) return;
          if (fromIdx < toIdx && i > fromIdx && i <= toIdx) r.style.transform = `translateY(${-rowH}px)`;
          else if (fromIdx > toIdx && i >= toIdx && i < fromIdx) r.style.transform = `translateY(${rowH}px)`;
          else r.style.transform = "";
        });
      }
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      row.classList.remove("is-dragging");
      rows.forEach(r => { r.classList.remove("is-shifting"); r.style.transform = ""; });

      if (toIdx !== fromIdx) {
        const curItem = apList[apIdx];
        const [moved] = apList.splice(fromIdx, 1);
        apList.splice(toIdx, 0, moved);
        apIdx = apList.indexOf(curItem);
        $("#apCounter").textContent = `${apIdx + 1} / ${apList.length}`;
        renderApPlaylist();
        toast("已调整播放列表顺序");
        apDragJustEnded = true;
        setTimeout(() => { apDragJustEnded = false; }, 120);
      }
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  });

  /* --- 2. MD3 视频播放器 (含带完整控件的全屏模式 + 倍速上浮菜单) --- */
  const videoEl = $("#videoEl");
  const vpPlayer = $("#vpPlayer");
  let vpList = [], vpIdx = 0, vpRate = 1, vpSeeking = false, vpFsTimer = null;

  function showFsControls() {
    if (document.fullscreenElement !== vpPlayer) return;
    vpPlayer.classList.add("fs-active");
    clearTimeout(vpFsTimer);
    if (!videoEl.paused && !$("#vpSpeedPicker").classList.contains("open")) {
      vpFsTimer = setTimeout(() => {
        if (document.fullscreenElement === vpPlayer && !videoEl.paused && !$("#vpSpeedPicker").classList.contains("open")) {
          vpPlayer.classList.remove("fs-active");
        }
      }, 2600);
    }
  }

  function toggleVideoFullscreen() {
    if (document.fullscreenElement === vpPlayer) document.exitFullscreen().catch(() => {});
    else vpPlayer.requestFullscreen?.().catch(() => {});
  }

  function loadVideoItem(idx, autoPlay = true) {
    if (!vpList.length) return;
    if (!audioEl.paused) audioEl.pause();
    vpIdx = (idx + vpList.length) % vpList.length;
    activeMedia = "video";
    const { name, node } = vpList[vpIdx];
    const ext = (name.split(".").pop() || "VIDEO").toUpperCase();
    $("#vpTitle").textContent = name;
    $("#vpFsTitle").textContent = name;
    $("#vpMeta").textContent = `${ext} · ${node.size || "0 B"} · ${vpIdx + 1} / ${vpList.length}`;
    videoEl.poster = node.poster ? encodeURI(node.poster) : "";
    videoEl.src = encodeURI(node.src);
    videoEl.playbackRate = vpRate;
    $("#vpSeek").value = 0; setSliderFill($("#vpSeek"), 0);
    $("#vpCur").textContent = "00:00"; $("#vpDur").textContent = "00:00";
    syncMiniPlayer();
    if (autoPlay) videoEl.play().catch(() => {});
  }

  function openVideoPlayer(dirPath, name) {
    const dir = getNode(dirPath);
    if (!dir) return;
    const sameVideo = activeMedia === "video" && vpList[vpIdx]?.name === name;
    if (!sameVideo) {
      vpList = Object.entries(dir.children)
        .filter(([, n]) => n.type === "video" && n.src)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([n, node]) => ({ name: n, node }));
      const idx = Math.max(0, vpList.findIndex(x => x.name === name));
      openDialog("dlgVideoPlayer");
      loadVideoItem(idx, true);
    } else {
      openDialog("dlgVideoPlayer");
    }
  }

  videoEl.volume = 0.85; setSliderFill($("#vpVol"), 85);
  bindSpeedPicker("#vpSpeedPicker", (rate, label) => {
    vpRate = rate;
    videoEl.playbackRate = rate;
    toast(`视频播放速度：${label}`);
    showFsControls();
  });

  const toggleVideoPlay = () => { videoEl.paused ? videoEl.play().catch(() => {}) : videoEl.pause(); };
  videoEl.addEventListener("play", () => {
    if (!audioEl.paused) audioEl.pause();
    activeMedia = "video";
    $("#vpPlayIco").textContent = "pause";
    $("#vpStage").classList.remove("paused");
    syncMiniPlayer();
    showFsControls();
  });
  videoEl.addEventListener("pause", () => {
    $("#vpPlayIco").textContent = "play_arrow";
    $("#vpStage").classList.add("paused");
    if (activeMedia === "video") syncMiniPlayer();
    if (document.fullscreenElement === vpPlayer) { clearTimeout(vpFsTimer); vpPlayer.classList.add("fs-active"); }
  });
  videoEl.addEventListener("loadedmetadata", () => {
    $("#vpDur").textContent = fmtMediaTime(videoEl.duration);
    if (activeMedia === "video") syncMiniPlayer();
  });
  videoEl.addEventListener("timeupdate", () => {
    if (vpSeeking || !videoEl.duration) return;
    const pct = (videoEl.currentTime / videoEl.duration) * 100;
    $("#vpSeek").value = Math.round(pct * 10);
    setSliderFill($("#vpSeek"), pct);
    $("#vpCur").textContent = fmtMediaTime(videoEl.currentTime);
    if (activeMedia === "video") {
      $("#mpProgressFill").style.width = `${pct}%`;
      $("#mpTime").textContent = `${fmtMediaTime(videoEl.currentTime)} / ${fmtMediaTime(videoEl.duration)}`;
    }
  });
  videoEl.addEventListener("ended", () => {
    if (vpList.length > 1) loadVideoItem(vpIdx + 1, true);
  });

  vpPlayer.addEventListener("mousemove", showFsControls);
  vpPlayer.addEventListener("pointerdown", showFsControls);
  document.addEventListener("fullscreenchange", () => {
    const isFs = document.fullscreenElement === vpPlayer;
    $("#vpFullIco").textContent = isFs ? "fullscreen_exit" : "fullscreen";
    $("#vpFull").title = isFs ? "退出全屏" : "全屏";
    if (isFs) showFsControls();
    else { clearTimeout(vpFsTimer); vpPlayer.classList.remove("fs-active"); }
  });

  $("#vpStage").onclick = toggleVideoPlay;
  $("#vpStage").ondblclick = toggleVideoFullscreen;
  $("#vpPlay").onclick = toggleVideoPlay;
  $("#vpBack10").onclick = () => { videoEl.currentTime = Math.max(0, videoEl.currentTime - 10); showFsControls(); };
  $("#vpFwd10").onclick = () => { videoEl.currentTime = Math.min(videoEl.duration || 0, videoEl.currentTime + 10); showFsControls(); };
  $("#vpPrev").onclick = () => loadVideoItem(vpIdx - 1, true);
  $("#vpNext").onclick = () => loadVideoItem(vpIdx + 1, true);
  $("#vpMinimize").onclick = () => {
    if (document.fullscreenElement === vpPlayer) document.exitFullscreen().catch(() => {});
    closeAllModals();
    syncMiniPlayer();
  };
  $("#vpStopClose").onclick = () => {
    if (document.fullscreenElement === vpPlayer) document.exitFullscreen().catch(() => {});
    videoEl.pause();
    if (activeMedia === "video") { activeMedia = null; miniPlayer.classList.remove("show"); }
    closeAllModals();
  };
  $("#vpSeek").addEventListener("input", () => {
    vpSeeking = true;
    const pct = $("#vpSeek").value / 10;
    setSliderFill($("#vpSeek"), pct);
    if (videoEl.duration) $("#vpCur").textContent = fmtMediaTime((pct / 100) * videoEl.duration);
    showFsControls();
  });
  $("#vpSeek").addEventListener("change", () => {
    if (videoEl.duration) videoEl.currentTime = ($("#vpSeek").value / 1000) * videoEl.duration;
    vpSeeking = false;
    if (activeMedia === "video") syncMiniPlayer();
  });
  $("#vpVol").addEventListener("input", () => {
    const v = +$("#vpVol").value;
    videoEl.muted = v === 0;
    videoEl.volume = v / 100;
    setSliderFill($("#vpVol"), v);
    $("#vpVolIco").textContent = v === 0 ? "volume_off" : v < 50 ? "volume_down" : "volume_up";
    if (activeMedia === "video") syncMiniPlayer();
    showFsControls();
  });
  $("#vpMute").onclick = () => {
    videoEl.muted = !videoEl.muted;
    $("#vpVolIco").textContent = videoEl.muted ? "volume_off" : "volume_up";
    if (activeMedia === "video") syncMiniPlayer();
    showFsControls();
  };
  $("#vpPip").onclick = () => {
    if (document.pictureInPictureElement) document.exitPictureInPicture().catch(() => {});
    else videoEl.requestPictureInPicture?.().catch(() => toast("当前浏览器不支持画中画"));
  };
  $("#vpFull").onclick = toggleVideoFullscreen;
  $("#vpFsExit").onclick = toggleVideoFullscreen;

  /* --- 常驻底部播放栏按钮交互 --- */
  const openActivePlayerDialog = () => {
    if (activeMedia === "audio") { openDialog("dlgAudioPlayer"); renderApPlaylist(); }
    else if (activeMedia === "video") openDialog("dlgVideoPlayer");
  };
  $("#mpExpandArea").onclick = openActivePlayerDialog;
  $("#mpExpand").onclick = openActivePlayerDialog;
  $("#mpPlay").onclick = () => {
    if (activeMedia === "audio") $("#apPlay").click();
    else if (activeMedia === "video") toggleVideoPlay();
  };
  $("#mpPrev").onclick = () => {
    if (activeMedia === "audio") $("#apPrev").click();
    else if (activeMedia === "video") $("#vpPrev").click();
  };
  $("#mpNext").onclick = () => {
    if (activeMedia === "audio") $("#apNext").click();
    else if (activeMedia === "video") $("#vpNext").click();
  };
  $("#mpMute").onclick = () => {
    if (activeMedia === "audio") $("#apMute").click();
    else if (activeMedia === "video") $("#vpMute").click();
  };
  $("#mpVol").addEventListener("input", () => {
    const v = +$("#mpVol").value;
    setSliderFill($("#mpVol"), v);
    if (activeMedia === "audio") {
      audioEl.muted = v === 0;
      audioEl.volume = v / 100;
      $("#apVol").value = v; setSliderFill($("#apVol"), v);
      const ico = v === 0 ? "volume_off" : v < 50 ? "volume_down" : "volume_up";
      $("#apVolIco").textContent = ico;
      $("#mpVolIco").textContent = ico;
    } else if (activeMedia === "video") {
      videoEl.muted = v === 0;
      videoEl.volume = v / 100;
      $("#vpVol").value = v; setSliderFill($("#vpVol"), v);
      const ico = v === 0 ? "volume_off" : v < 50 ? "volume_down" : "volume_up";
      $("#vpVolIco").textContent = ico;
      $("#mpVolIco").textContent = ico;
    }
  });
  $("#mpDownload").onclick = () => {
    if (activeMedia === "audio" && apList[apIdx]) {
      downloadFileNode(apList[apIdx].name, apList[apIdx].node);
      toast(`已开始下载：${apList[apIdx].name}`);
    } else if (activeMedia === "video" && vpList[vpIdx]) {
      downloadFileNode(vpList[vpIdx].name, vpList[vpIdx].node);
      toast(`已开始下载：${vpList[vpIdx].name}`);
    }
  };
  $("#apDownload").onclick = () => {
    if (!apList[apIdx]) return;
    downloadFileNode(apList[apIdx].name, apList[apIdx].node);
    toast(`已开始下载：${apList[apIdx].name}`);
  };
  const doVpDownload = () => {
    if (!vpList[vpIdx]) return;
    downloadFileNode(vpList[vpIdx].name, vpList[vpIdx].node);
    toast(`已开始下载：${vpList[vpIdx].name}`);
  };
  $("#vpDownload").onclick = doVpDownload;
  $("#vpFsDownload").onclick = doVpDownload;
  $("#ivDownload").onclick = () => {
    if (!ivList[ivIdx]) return;
    downloadFileNode(ivList[ivIdx].name, ivList[ivIdx].node);
    toast(`已开始下载：${ivList[ivIdx].name}`);
  };
  $("#btnPreviewDownload").onclick = () => {
    if (!previewNodeRef) return;
    downloadFileNode(previewNodeRef.name, previewNodeRef.node);
    toast(`已开始下载：${previewNodeRef.name}`);
  };
  $("#mpLoop").onclick = cycleApLoopMode;
  $("#mpClose").onclick = stopAndDismissMiniPlayer;
  $("#mpProgress").addEventListener("click", e => {
    const el = activeMedia === "audio" ? audioEl : activeMedia === "video" ? videoEl : null;
    if (!el || !el.duration) return;
    const r = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    el.currentTime = ratio * el.duration;
    syncMiniPlayer();
  });

  /* --- 3. MD3 图片查看器 --- */
  let ivList = [], ivIdx = 0, ivScale = 1, ivRot = 0, ivNavTimer = null;
  const ivStage = $(".iv-stage");

  function showIvNav(autoFade = false) {
    if (!ivStage) return;
    clearTimeout(ivNavTimer);
    ivStage.classList.add("nav-visible");
    if (autoFade) {
      ivNavTimer = setTimeout(() => ivStage.classList.remove("nav-visible"), 1000);
    }
  }
  function scheduleIvNavHide() {
    if (!ivStage) return;
    clearTimeout(ivNavTimer);
    ivNavTimer = setTimeout(() => ivStage.classList.remove("nav-visible"), 1000);
  }
  if (ivStage) {
    $$(".iv-zone").forEach(zone => {
      zone.addEventListener("mouseenter", () => showIvNav(false));
      zone.addEventListener("mouseleave", scheduleIvNavHide);
    });
    ivStage.addEventListener("touchstart", () => showIvNav(true), { passive: true });
  }

  function applyImgTransform() {
    $("#ivImg").style.transform = `scale(${ivScale}) rotate(${ivRot}deg)`;
    $("#ivZoomLbl").textContent = `${Math.round(ivScale * 100)}%`;
  }

  function loadImgItem(idx) {
    if (!ivList.length) return;
    ivIdx = (idx + ivList.length) % ivList.length;
    const { name, node } = ivList[ivIdx];
    ivScale = 1; ivRot = 0; applyImgTransform();
    $("#ivTitle").textContent = name;
    $("#ivMeta").textContent = `${node.size || "0 B"} · ${node.date} · ${ivIdx + 1} / ${ivList.length}`;
    $("#ivImg").src = encodeURI(node.src);
    $("#ivPrev").classList.toggle("hidden", ivList.length <= 1);
    $("#ivNext").classList.toggle("hidden", ivList.length <= 1);
  }

  function openImgViewer(dirPath, name) {
    const dir = getNode(dirPath);
    if (!dir) return;
    ivList = Object.entries(dir.children)
      .filter(([, n]) => n.type === "img" && n.src)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([n, node]) => ({ name: n, node }));
    const idx = Math.max(0, ivList.findIndex(x => x.name === name));
    clearTimeout(ivNavTimer);
    ivStage?.classList.remove("nav-visible");
    openDialog("dlgImgViewer");
    loadImgItem(idx);
  }

  $("#ivPrev").onclick = () => loadImgItem(ivIdx - 1);
  $("#ivNext").onclick = () => loadImgItem(ivIdx + 1);
  $("#ivZoomIn").onclick = () => { ivScale = Math.min(3, +(ivScale + 0.25).toFixed(2)); applyImgTransform(); };
  $("#ivZoomOut").onclick = () => { ivScale = Math.max(0.25, +(ivScale - 0.25).toFixed(2)); applyImgTransform(); };
  $("#ivRotateLeft").onclick = () => { ivRot -= 90; applyImgTransform(); };
  $("#ivRotate").onclick = () => { ivRot += 90; applyImgTransform(); };
  $("#ivReset").onclick = () => { ivScale = 1; ivRot = 0; applyImgTransform(); };

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeAllSpeedPickers();
    if (!$("#dlgImgViewer").classList.contains("show")) return;
    if (e.key === "ArrowLeft") loadImgItem(ivIdx - 1);
    else if (e.key === "ArrowRight") loadImgItem(ivIdx + 1);
  });

  // 关闭弹窗时同步底部常驻播放栏（收起后默认继续播放，点「停止并关闭」才会停止）
  document.addEventListener("md3:modals-closed", () => {
    closeAllSpeedPickers();
    syncMiniPlayer();
  });

  /* ---------- 批量复制 / 剪切 / 粘贴 / 收藏 / 删除 / 属性 ---------- */
  function setClipboard(mode, dirPath, names) {
    if (!names.length) return;
    state.clipboard = { mode, parentPath: [...dirPath], names: [...names] };
    renderFiles();
    const verb = mode === "copy" ? "复制" : "剪切";
    toast(names.length === 1 ? `已${verb}「${names[0]}」` : `已${verb} ${names.length} 个项目`);
  }

  function toggleFavoritesBatch(dirPath, names) {
    if (!names.length) return;
    const fps = names.map(n => fullPathOf(dirPath, n));
    const allFav = fps.every(fp => state.favorites.includes(fp));
    if (allFav) {
      state.favorites = state.favorites.filter(f => !fps.includes(f));
      toast(names.length === 1 ? `已将「${names[0]}」移出收藏夹` : `已将 ${names.length} 项移出收藏夹`);
    } else {
      fps.forEach(fp => { if (!state.favorites.includes(fp)) state.favorites.unshift(fp); });
      toast(names.length === 1 ? `已将「${names[0]}」添加到收藏夹` : `已将 ${names.length} 项添加到收藏夹`);
    }
    renderFiles();
  }

  function performPaste(side, destPath) {
    if (!state.clipboard || !state.clipboard.names.length) { toast("剪贴板为空"); return; }
    const { mode, parentPath, names } = state.clipboard;
    const srcParent = getNode(parentPath);
    const destDir = getNode(destPath);
    if (!srcParent || !destDir || destDir.type !== "dir") {
      state.clipboard = null; renderFiles(); toast("源目录或目标目录已不存在"); return;
    }

    const pastedNames = [];
    let skippedSelf = 0;
    for (const name of names) {
      const node = srcParent.children[name];
      if (!node) continue;
      if (node.type === "dir" && isSubPath([...parentPath, name], destPath)) { skippedSelf++; continue; }

      if (mode === "cut") {
        if (pathToStr(parentPath) === pathToStr(destPath)) continue;
        const newName = uniqueName(destDir, name);
        delete srcParent.children[name];
        node.date = nowStamp();
        destDir.children[newName] = node;
        const oldFp = fullPathOf(parentPath, name), newFp = fullPathOf(destPath, newName);
        state.favorites = state.favorites.map(f => f === oldFp ? newFp : f.startsWith(oldFp + "/") ? newFp + f.slice(oldFp.length) : f);
        pastedNames.push(newName);
      } else {
        const newName = uniqueName(destDir, name);
        const copy = cloneNode(node);
        copy.date = nowStamp();
        destDir.children[newName] = copy;
        pastedNames.push(newName);
      }
    }

    if (mode === "cut") state.clipboard = null;
    if (pastedNames.length) {
      state.panes[side].selected = pastedNames;
      renderFiles();
      const verb = mode === "cut" ? "移动" : "粘贴";
      toast(pastedNames.length === 1
        ? `已${verb}「${pastedNames[0]}」至 ${pathToStr(destPath)}`
        : `已${verb} ${pastedNames.length} 个项目至 ${pathToStr(destPath)}`);
    } else if (skippedSelf) {
      toast("无法将文件夹粘贴到其自身子目录中");
    } else {
      renderFiles();
      toast("目标与原目录相同，未发生变动");
    }
  }

  function showProps(dirPath, names) {
    if (!names.length) {
      const node = getNode(dirPath);
      if (!node) return;
      const dispName = dirPath.at(-1) || "/";
      const fp = pathToStr(dirPath);
      $("#propsBody").innerHTML = `
        <div class="prop-head">
          <div class="g-icon"><span class="ms fill">folder</span></div>
          <div style="min-width:0">
            <div style="font-size:16px;font-weight:600;word-break:break-all">${dispName}</div>
            <div style="font-size:12.5px;color:var(--md-on-surface-variant)">当前目录</div>
          </div>
        </div>
        <div class="prop-grid">
          <div class="prop-k">完整路径</div><div class="prop-v">${fp}</div>
          <div class="prop-k">包含内容</div><div class="prop-v">${Object.keys(node.children).length} 个子项</div>
          <div class="prop-k">修改时间</div><div class="prop-v">${node.date}</div>
        </div>`;
      openDialog("dlgProps");
      return;
    }

    if (names.length > 1) {
      const parent = getNode(dirPath);
      const nodes = names.map(n => parent?.children?.[n]).filter(Boolean);
      const dirCnt = nodes.filter(x => x.type === "dir").length;
      const fileCnt = nodes.length - dirCnt;
      $("#propsBody").innerHTML = `
        <div class="prop-head">
          <div class="g-icon"><span class="ms">checklist</span></div>
          <div style="min-width:0">
            <div style="font-size:16px;font-weight:600">已选中 ${names.length} 个项目</div>
            <div style="font-size:12.5px;color:var(--md-on-surface-variant)">${dirCnt} 个文件夹 · ${fileCnt} 个文件</div>
          </div>
        </div>
        <div class="prop-grid">
          <div class="prop-k">所在目录</div><div class="prop-v">${pathToStr(dirPath)}</div>
          <div class="prop-k">选中列表</div><div class="prop-v">${names.slice(0, 6).join("、")}${names.length > 6 ? ` 等 ${names.length} 项` : ""}</div>
        </div>`;
      openDialog("dlgProps");
      return;
    }

    const name = names[0];
    const node = getNode([...dirPath, name]);
    if (!node) return;
    const fp = fullPathOf(dirPath, name);
    const isFav = state.favorites.includes(fp);
    const detailSize = node.type === "dir" ? `${Object.keys(node.children).length} 个子项` : (node.size || "0 B");
    $("#propsBody").innerHTML = `
      <div class="prop-head">
        <div class="g-icon"><span class="ms ${node.type === "dir" ? "fill" : ""}">${iconOfType(node.type)}</span></div>
        <div style="min-width:0">
          <div style="font-size:16px;font-weight:600;word-break:break-all">${name}</div>
          <div style="font-size:12.5px;color:var(--md-on-surface-variant)">${typeLabel(node.type)}</div>
        </div>
      </div>
      <div class="prop-grid">
        <div class="prop-k">完整路径</div><div class="prop-v">${fp}</div>
        <div class="prop-k">${node.type === "dir" ? "包含内容" : "文件大小"}</div><div class="prop-v">${detailSize}</div>
        <div class="prop-k">修改时间</div><div class="prop-v">${node.date}</div>
        <div class="prop-k">收藏状态</div><div class="prop-v">${isFav ? "已添加到收藏夹" : "未收藏"}</div>
      </div>`;
    openDialog("dlgProps");
  }

  let pendingRename = null, pendingDelete = null;

  function triggerRename(side, dirPath, name) {
    pendingRename = { side, dirPath: [...dirPath], name };
    const inp = $("#renameInput");
    inp.value = name;
    syncFields();
    openDialog("dlgRename");
    setTimeout(() => { inp.focus(); inp.select(); }, 60);
  }

  function triggerDelete(side, dirPath, names) {
    if (!names.length) return;
    pendingDelete = { side, dirPath: [...dirPath], names: [...names] };
    if (names.length === 1) {
      const node = getNode([...dirPath, names[0]]);
      const extra = node?.type === "dir" ? `（含 ${Object.keys(node.children).length} 个子项）` : "";
      $("#delDesc").textContent = `确定要删除「${names[0]}」${extra}吗？此操作会将其从当前工作区移除。`;
    } else {
      const preview = names.slice(0, 4).join("、") + (names.length > 4 ? " 等" : "");
      $("#delDesc").textContent = `确定要批量删除选中的 ${names.length} 个项目（${preview}）吗？`;
    }
    openDialog("dlgDelete");
  }

  /* ---------- 右键二级菜单 ---------- */
  const ctxMenu = $("#ctxMenu");
  function hideCtxMenu() { ctxMenu.classList.remove("show"); }

  function showCtxMenu(x, y, target, alignRight = false, anchorTop = null) {
    state.ctxTarget = target;
    const count = target.names.length;
    const isBlank = count === 0;
    const isMulti = count > 1;
    const singleName = count === 1 ? target.names[0] : null;
    const dir = getNode(target.dirPath);
    const singleNode = singleName && dir ? dir.children[singleName] : null;
    const allFav = !isBlank && target.names.every(n => state.favorites.includes(fullPathOf(target.dirPath, n)));

    const setDisabled = (action, dis) => {
      const btn = ctxMenu.querySelector(`[data-ctx="${action}"]`);
      if (btn) btn.classList.toggle("disabled", dis);
    };
    const setLabel = (action, text) => {
      const lbl = ctxMenu.querySelector(`[data-ctx="${action}"] .ctx-lbl`);
      if (lbl) lbl.textContent = text;
    };

    setDisabled("open", isBlank || isMulti || state.multiSelect);
    setDisabled("download", isBlank);
    setDisabled("rename", isBlank || isMulti);
    setDisabled("copy", isBlank);
    setDisabled("cut", isBlank);
    setDisabled("fav", isBlank);
    setDisabled("delete", isBlank);
    setDisabled("paste", !state.clipboard);
    setDisabled("props", false);

    setLabel("download", isMulti
      ? `打包下载 (${count} 项)`
      : (singleNode?.type === "dir" ? "打包下载 (.zip)" : "下载"));
    setLabel("copy", isMulti ? `复制 (${count} 项)` : "复制");
    setLabel("cut", isMulti ? `剪切 (${count} 项)` : "剪切");
    setLabel("delete", isMulti ? `删除 (${count} 项)` : "删除");
    setLabel("paste", (singleNode?.type === "dir" && state.clipboard) ? `粘贴到「${singleName}」` : "粘贴");
    $("#ctxFavIcon").textContent = allFav ? "star" : "star_outline";
    $("#ctxFavIcon").classList.toggle("fill", allFav);
    $("#ctxFavLbl").textContent = allFav ? (isMulti ? `移出收藏夹 (${count} 项)` : "移出收藏夹") : (isMulti ? `添加到收藏夹 (${count} 项)` : "添加到收藏夹");

    const w = ctxMenu.offsetWidth, h = ctxMenu.offsetHeight;
    const pad = 10;
    const rawLeft = alignRight ? (x - w) : x;
    let rawTop = y;
    if (anchorTop !== null && rawTop + h + pad > window.innerHeight) {
      rawTop = anchorTop - h - 6;
    }
    const left = Math.max(pad, Math.min(rawLeft, window.innerWidth - w - pad));
    const top = Math.max(pad, Math.min(rawTop, window.innerHeight - h - pad));
    ctxMenu.style.transformOrigin = alignRight ? "top right" : "top left";
    ctxMenu.style.left = left + "px";
    ctxMenu.style.top = top + "px";
    ctxMenu.classList.add("show");
  }

  ctxMenu.addEventListener("click", e => {
    const item = e.target.closest("[data-ctx]");
    if (!item || !state.ctxTarget) return;
    const action = item.dataset.ctx;
    const { side, dirPath, names } = state.ctxTarget;
    hideCtxMenu();

    if (action === "open" && names.length === 1) openEntry(side, names[0], dirPath);
    else if (action === "download" && names.length) downloadSelection(dirPath, names);
    else if (action === "copy" && names.length) setClipboard("copy", dirPath, names);
    else if (action === "cut" && names.length) setClipboard("cut", dirPath, names);
    else if (action === "paste") {
      const singleNode = names.length === 1 ? getNode([...dirPath, names[0]]) : null;
      const dest = (singleNode && singleNode.type === "dir") ? [...dirPath, names[0]] : [...dirPath];
      performPaste(side, dest);
    } else if (action === "rename" && names.length === 1) {
      triggerRename(side, dirPath, names[0]);
    } else if (action === "fav" && names.length) {
      toggleFavoritesBatch(dirPath, names);
    } else if (action === "props") {
      showProps(dirPath, names);
    } else if (action === "delete" && names.length) {
      triggerDelete(side, dirPath, names);
    }
  });

  $("#btnRenameOk").onclick = () => {
    if (!pendingRename) return;
    const { side, dirPath, name } = pendingRename;
    const newName = ($("#renameInput").value || "").trim();
    if (!newName || newName.includes("/")) { toast("请输入合法名称（不能包含 /）"); return; }
    if (newName === name) { closeAllModals(); return; }
    const parent = getNode(dirPath);
    if (!parent || !parent.children[name]) { closeAllModals(); return; }
    if (parent.children[newName]) { toast(`名称「${newName}」已存在`); return; }

    const node = parent.children[name];
    delete parent.children[name];
    node.date = nowStamp();
    parent.children[newName] = node;

    const oldFp = fullPathOf(dirPath, name), newFp = fullPathOf(dirPath, newName);
    state.favorites = state.favorites.map(f => f === oldFp ? newFp : f.startsWith(oldFp + "/") ? newFp + f.slice(oldFp.length) : f);
    if (state.clipboard && pathToStr(state.clipboard.parentPath) === pathToStr(dirPath)) {
      state.clipboard.names = state.clipboard.names.map(n => n === name ? newName : n);
    }
    state.panes[side].selected = [newName];
    closeAllModals();
    renderFiles();
    toast(`已重命名为「${newName}」`);
  };

  $("#btnDeleteOk").onclick = () => {
    if (!pendingDelete) return;
    const { side, dirPath, names } = pendingDelete;
    const parent = getNode(dirPath);
    if (parent) {
      names.forEach(name => {
        if (!parent.children[name]) return;
        const fp = fullPathOf(dirPath, name);
        delete parent.children[name];
        state.favorites = state.favorites.filter(f => f !== fp && !f.startsWith(fp + "/"));
        if (state.clipboard && pathToStr(state.clipboard.parentPath) === pathToStr(dirPath)) {
          state.clipboard.names = state.clipboard.names.filter(n => n !== name);
          if (!state.clipboard.names.length) state.clipboard = null;
        }
      });
      state.panes[side].selected = state.panes[side].selected.filter(n => !names.includes(n));
      toast(names.length === 1 ? `已删除「${names[0]}」` : `已删除 ${names.length} 个项目`);
    }
    closeAllModals();
    renderFiles();
  };

  /* 文件页滑出侧边栏（类似主抽屉，可展开/收缩） */
  function toggleFilesRail(open) {
    const rail = $("#filesRail"), scrim = $("#filesRailScrim"), btn = $("#fileToggleRail");
    if (!rail) return;
    const next = typeof open === "boolean" ? open : !rail.classList.contains("open");
    rail.classList.toggle("open", next);
    if (scrim) scrim.classList.toggle("show", next);
    if (btn) btn.classList.toggle("active", next);
  }
  $("#fileToggleRail").onclick = () => toggleFilesRail();
  $("#fileCloseRail").onclick = () => toggleFilesRail(false);
  $("#filesRailScrim").onclick = () => toggleFilesRail(false);

  /* 左侧分类胶囊 & 目录树交互 */
  $("#filesCats").addEventListener("click", e => {
    const btn = e.target.closest("[data-fcat]");
    if (!btn) return;
    const nextCat = btn.dataset.fcat;
    if (nextCat === state.fileCat && !state.fileCatGroup) return;
    if (state.fileCat === "all" && nextCat !== "all") {
      state.fileLastDirView = state.fileView;
    }
    state.fileCat = nextCat;
    state.fileCatGroup = null;
    state.panes.L.selected = [];
    if (nextCat === "img") state.fileView = "grid";
    else if (nextCat === "all") state.fileView = state.fileLastDirView;
    renderFiles();
  });

  $("#filesTreeBody").addEventListener("click", e => {
    const toggle = e.target.closest("[data-tree-toggle]");
    if (toggle) {
      e.stopPropagation();
      const key = toggle.dataset.treeToggle;
      if (state.treeExpanded.has(key)) state.treeExpanded.delete(key);
      else state.treeExpanded.add(key);
      renderFilesRail();
      return;
    }
    const dirBtn = e.target.closest("[data-tree-path]");
    if (dirBtn) {
      const segs = dirBtn.dataset.treePath.split("/").filter(Boolean);
      navigatePane("L", segs);
      return;
    }
    const grpBtn = e.target.closest("[data-cat-group]");
    if (grpBtn) {
      state.fileCatGroup = grpBtn.dataset.catGroup || null;
      state.panes.L.selected = [];
      renderFiles();
    }
  });

  $("#fileFilterInput").addEventListener("input", e => {
    state.fileFilter = e.target.value;
    renderPane("L");
    updateFilesTopbar();
    updateBatchBar();
  });

  /* 主窗格交互：单击/多选/Shift范围选/双击打开/面包屑/右键 */
  (() => {
    const side = "L";
    const paneEl = $("#paneL");
    const listEl = $("#listL");
    const rowDirPath = row => {
      const d = row?.dataset?.dir;
      return d ? d.split("/").filter(Boolean) : [...state.panes.L.path];
    };

    paneEl.addEventListener("click", e => {
      hideCtxMenu();
      if (e.target.closest("[data-cat-reset]")) {
        state.fileCatGroup = null;
        renderFiles();
        return;
      }
      const crumb = e.target.closest("[data-crumb-idx]");
      if (crumb) {
        navigatePane(side, state.panes[side].path.slice(0, +crumb.dataset.crumbIdx));
        return;
      }

      const row = e.target.closest(".file-row");
      if (!row) { updateSelectionUI(side); return; }
      const name = row.dataset.name;
      const p = state.panes[side];

      const expandBtn = e.target.closest("[data-row-expand]");
      if (expandBtn) {
        e.stopPropagation();
        openEntry(side, name, rowDirPath(row));
        return;
      }

      const moreBtn = e.target.closest("[data-row-menu]");
      if (moreBtn) {
        e.stopPropagation();
        const r = moreBtn.getBoundingClientRect();
        if (!p.selected.includes(name)) p.selected = [name];
        updateSelectionUI(side);
        showCtxMenu(r.right, r.bottom + 6, { side, dirPath: rowDirPath(row), names: [...p.selected] }, true, r.top);
        return;
      }

      if (name === "..") {
        if (state.multiSelect || p.selected.length > 1) return;
        openEntry(side, "..");
        return;
      }

      if (e.shiftKey && p.lastAnchor) {
        const visible = getVisibleNames(side);
        const a = visible.indexOf(p.lastAnchor), b = visible.indexOf(name);
        if (a >= 0 && b >= 0) {
          const [s, end] = a < b ? [a, b] : [b, a];
          const range = visible.slice(s, end + 1);
          p.selected = e.ctrlKey || e.metaKey ? [...new Set([...p.selected, ...range])] : range;
        }
      } else if (state.multiSelect || e.ctrlKey || e.metaKey || e.target.closest("[data-row-chk]")) {
        const idx = p.selected.indexOf(name);
        if (idx >= 0) p.selected.splice(idx, 1);
        else p.selected.push(name);
        p.lastAnchor = name;
      } else {
        p.selected = [name];
        p.lastAnchor = name;
      }
      updateSelectionUI(side);
    });

    listEl.addEventListener("dblclick", e => {
      const row = e.target.closest(".file-row");
      if (!row || e.target.closest("[data-row-menu]") || e.target.closest("[data-row-chk]")) return;
      // 多选模式下禁止打开文件夹/文件，防止误触跳转
      if (state.multiSelect || state.panes[side].selected.length > 1) return;
      hideCtxMenu();
      openEntry(side, row.dataset.name, rowDirPath(row));
    });

    listEl.addEventListener("contextmenu", e => {
      e.preventDefault();
      const p = state.panes[side];
      const row = e.target.closest(".file-row");
      if (row && row.dataset.name !== "..") {
        const name = row.dataset.name;
        if (!p.selected.includes(name)) {
          p.selected = [name];
          p.lastAnchor = name;
        }
        updateSelectionUI(side);
        showCtxMenu(e.clientX, e.clientY, { side, dirPath: rowDirPath(row), names: [...p.selected] }, false);
      } else {
        updateSelectionUI(side);
        showCtxMenu(e.clientX, e.clientY, { side, dirPath: [...p.path], names: [] }, false);
      }
    });

    listEl.addEventListener("scroll", hideCtxMenu);
  })();

  // 工具栏 & 批量栏按钮
  $("#fileToggleMulti").onclick = () => {
    state.multiSelect = !state.multiSelect;
    if (!state.multiSelect) state.panes.L.selected = [];
    updateSelectionUI("L");
    toast(state.multiSelect ? "已进入多选模式，点击条目即可勾选" : "已退出多选模式");
  };
  $("#batchSelAll").onclick = () => {
    const p = state.panes.L, vis = getVisibleNames("L");
    const allOn = vis.length > 0 && vis.every(n => p.selected.includes(n));
    p.selected = allOn ? [] : [...vis];
    updateSelectionUI("L");
  };
  $("#batchInvert").onclick = () => {
    const p = state.panes.L, vis = getVisibleNames("L");
    p.selected = vis.filter(n => !p.selected.includes(n));
    updateSelectionUI("L");
  };
  const resolveSelectedDir = () => {
    const first = state.panes.L.selected[0];
    if (state.fileCat !== "all" && first) {
      const found = getActiveEntries("L").find(it => it.name === first);
      if (found) return found.dirPath;
    }
    return state.panes.L.path;
  };
  $("#batchDownload").onclick = () => downloadSelection(resolveSelectedDir(), state.panes.L.selected);
  $("#fileDownloadBar").onclick = () => downloadSelection(resolveSelectedDir(), state.panes.L.selected);
  $("#batchCopy").onclick = () => setClipboard("copy", resolveSelectedDir(), state.panes.L.selected);
  $("#batchCut").onclick = () => setClipboard("cut", resolveSelectedDir(), state.panes.L.selected);
  $("#batchFav").onclick = () => toggleFavoritesBatch(resolveSelectedDir(), state.panes.L.selected);
  $("#batchDelete").onclick = () => triggerDelete("L", resolveSelectedDir(), state.panes.L.selected);
  $("#batchDone").onclick = () => {
    state.multiSelect = false;
    state.panes.L.selected = [];
    updateSelectionUI("L");
  };

  $("#fileBack").onclick = () => {
    const p = state.panes.L;
    if (!p.history.length) { toast("没有更早的历史记录"); return; }
    navigatePane("L", p.history.pop(), false);
  };
  $("#fileUp").onclick = () => {
    if (state.fileCat !== "all") {
      state.fileCat = "all";
      state.fileCatGroup = null;
      state.fileView = state.fileLastDirView;
      renderFiles();
      return;
    }
    const p = state.panes.L;
    if (!p.path.length) { toast("已在根目录"); return; }
    navigatePane("L", p.path.slice(0, -1));
  };
  $("#filePasteBar").onclick = () => performPaste("L", [...state.panes.L.path]);
  $("#fileToggleView").onclick = () => {
    state.fileView = state.fileView === "grid" ? "list" : "grid";
    if (state.fileCat === "all") state.fileLastDirView = state.fileView;
    renderFiles();
    toast(state.fileView === "grid" ? "已切换为网格视图" : "已切换为列表视图");
  };
  $("#fileHidden").onclick = () => {
    state.showHidden = !state.showHidden;
    $("#hiddenLbl").textContent = state.showHidden ? "显示隐藏" : "隐藏点文件";
    $("#fileHidden").classList.toggle("active", !state.showHidden);
    renderFiles();
  };
  $("#btnCreateFolder").onclick = () => {
    const raw = ($("#newFolderName").value || "").trim() || "新建文件夹";
    if (raw.includes("/")) { toast("文件夹名称不能包含 /"); return; }
    const p = state.panes[state.activePane], dir = getNode(p.path);
    if (!dir) return;
    const finalName = uniqueName(dir, raw);
    dir.children[finalName] = mkDir(nowStamp(), {});
    p.selected = [finalName];
    $("#newFolderName").value = ""; syncFields();
    closeAllModals(); renderFiles();
    toast(`已创建文件夹「${finalName}」`);
  };

  // 文件页键盘快捷键
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      hideCtxMenu();
      toggleFilesRail(false);
      if ($("#page-files").classList.contains("active") && (state.multiSelect || state.panes[state.activePane].selected.length > 1)) {
        state.multiSelect = false;
        state.panes.L.selected = [];
        updateSelectionUI(state.activePane);
      }
      return;
    }
    if (!$("#page-files").classList.contains("active")) return;
    if (document.querySelector(".dialog-wrap.show") || /INPUT|TEXTAREA/.test(document.activeElement?.tagName || "")) return;

    const side = state.activePane, p = state.panes[side], sel = p.selected;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") {
      e.preventDefault(); p.selected = getVisibleNames(side); updateSelectionUI(side);
    } else if (e.key === "Enter" && sel.length === 1 && !state.multiSelect) {
      e.preventDefault(); openEntry(side, sel[0]);
    } else if (e.key === "Backspace") {
      e.preventDefault(); $("#fileUp").click();
    } else if (e.key === "F2" && sel.length === 1) {
      e.preventDefault(); triggerRename(side, p.path, sel[0]);
    } else if (e.key === "Delete" && sel.length) {
      e.preventDefault(); triggerDelete(side, p.path, sel);
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "c" && sel.length) {
      setClipboard("copy", p.path, sel);
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "x" && sel.length) {
      setClipboard("cut", p.path, sel);
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "v" && state.clipboard) {
      performPaste(side, [...p.path]);
    }
  });

  document.addEventListener("click", e => { if (!e.target.closest("#ctxMenu")) hideCtxMenu(); });

  /* ---------- 模块页（支持图一多选复选框 + 拖拽排序） ---------- */
  let activeModCat = "all", dragSrcId = null;
  function updateModBatchUI() {
    $("#page-modules").classList.toggle("multi-mode", state.modMulti);
    $("#btnModMulti").classList.toggle("active", state.modMulti);
    $("#modMultiLbl").textContent = state.modMulti ? "退出批量" : "批量操作";
    $("#modBatchBar").classList.toggle("show", state.modMulti);
    const cnt = state.modSelected.size;
    $("#modBatchCount").textContent = `已选 ${cnt} 项`;
    const allOn = state.modules.length > 0 && state.modules.every(m => state.modSelected.has(m.id));
    $("#modSelAllLbl").textContent = allOn ? "取消全选" : "全选";
    ["#modBatchOn", "#modBatchOff", "#modBatchDel"].forEach(id => { const b = $(id); if (b) b.disabled = cnt === 0; });
    $$("#modList .mod-row").forEach(r => r.classList.toggle("selected", state.modSelected.has(+r.dataset.mid)));
  }

  function renderModules() {
    const kw = ($("#modSearch").value || "").trim().toLowerCase();
    const list = state.modules.filter(m =>
      (activeModCat === "all" || m.cat === activeModCat) &&
      (!kw || m.name.toLowerCase().includes(kw) || m.desc.toLowerCase().includes(kw) || m.tag.toLowerCase().includes(kw))
    );
    const updCnt = state.modules.filter(m => m.next).length;
    $("#updCountLbl").textContent = updCnt ? `更新全部 (${updCnt})` : "全部已是最新";

    $("#modList").innerHTML = list.map(m => `
      <div class="mod-row ${state.modSelected.has(m.id) ? 'selected' : ''}" data-mid="${m.id}">
        <span class="mod-chk"><span class="ms">check</span></span>
        <div class="mono-badge lg" style="background:${m.color}">${m.code}</div>
        <div class="mod-info">
          <div class="mod-name">${m.name}</div>
          <div class="mod-ver ${m.next ? 'has-update' : ''}">${m.next ? `${m.ver} → ${m.next}` : m.ver} · ${m.tag}</div>
          <div class="mod-desc">${m.desc}</div>
        </div>
        <label class="md-switch"><input type="checkbox" data-mod-toggle="${m.id}" ${m.on ? "checked" : ""}><span class="track"></span><span class="thumb"></span></label>
        <span class="drag-handle" title="按住上下拖动排序"><span class="ms">reorder</span></span>
      </div>`).join("");

    // 图一样式：基于 Pointer Events 的实时平滑重排（无浏览器半透明重影，相邻行实时让位）
    const rows = [...$$("#modList .mod-row")];
    rows.forEach((row, startIdx) => {
      row.addEventListener("click", e => {
        if (!state.modMulti || e.target.closest(".md-switch") || e.target.closest(".drag-handle")) return;
        const id = +row.dataset.mid;
        if (state.modSelected.has(id)) state.modSelected.delete(id);
        else state.modSelected.add(id);
        updateModBatchUI();
      });

      const handle = row.querySelector(".drag-handle");
      handle.addEventListener("pointerdown", e => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        e.preventDefault();
        handle.setPointerCapture(e.pointerId);

        const rects = rows.map(r => r.getBoundingClientRect());
        const startY = e.clientY;
        const h = rects[startIdx].height;
        const minDy = rects[0].top - rects[startIdx].top;
        const maxDy = rects[rects.length - 1].bottom - rects[startIdx].bottom;
        let targetIdx = startIdx;

        row.classList.add("is-dragging");
        rows.forEach((r, i) => { if (i !== startIdx) r.classList.add("is-shifting"); });

        const onMove = ev => {
          const dy = Math.max(minDy, Math.min(maxDy, ev.clientY - startY));
          row.style.transform = `translateY(${dy}px)`;
          const centerY = rects[startIdx].top + h / 2 + dy;

          let nextIdx = startIdx;
          for (let i = 0; i < rects.length; i++) {
            const mid = rects[i].top + rects[i].height / 2;
            if (i < startIdx && centerY < mid) { nextIdx = i; break; }
            if (i > startIdx && centerY > mid) nextIdx = i;
          }

          if (nextIdx !== targetIdx) {
            targetIdx = nextIdx;
            rows.forEach((r, i) => {
              if (i === startIdx) return;
              if (targetIdx > startIdx && i > startIdx && i <= targetIdx) r.style.transform = `translateY(${-h}px)`;
              else if (targetIdx < startIdx && i >= targetIdx && i < startIdx) r.style.transform = `translateY(${h}px)`;
              else r.style.transform = "";
            });
          }
        };

        const onUp = () => {
          handle.removeEventListener("pointermove", onMove);
          handle.removeEventListener("pointerup", onUp);
          handle.removeEventListener("pointercancel", onUp);

          if (targetIdx !== startIdx) {
            const srcId = +rows[startIdx].dataset.mid;
            const dstId = +rows[targetIdx].dataset.mid;
            const from = state.modules.findIndex(x => x.id === srcId);
            const to = state.modules.findIndex(x => x.id === dstId);
            const [moved] = state.modules.splice(from, 1);
            state.modules.splice(to, 0, moved);
            renderModules();
            toast(`已调整「${moved.name}」顺序`);
          } else {
            row.classList.remove("is-dragging");
            row.style.transform = "";
            rows.forEach(r => { r.classList.remove("is-shifting"); r.style.transform = ""; });
          }
        };

        handle.addEventListener("pointermove", onMove);
        handle.addEventListener("pointerup", onUp);
        handle.addEventListener("pointercancel", onUp);
      });
    });
    updateModBatchUI();
  }

  $("#btnModMulti").onclick = () => {
    state.modMulti = !state.modMulti;
    if (!state.modMulti) state.modSelected.clear();
    updateModBatchUI();
  };
  $("#modBatchDone").onclick = () => { state.modMulti = false; state.modSelected.clear(); updateModBatchUI(); };
  $("#modSelAll").onclick = () => {
    const allOn = state.modules.length > 0 && state.modules.every(m => state.modSelected.has(m.id));
    state.modSelected = allOn ? new Set() : new Set(state.modules.map(m => m.id));
    updateModBatchUI();
  };
  $("#modBatchOn").onclick = () => {
    state.modules.forEach(m => { if (state.modSelected.has(m.id)) m.on = true; });
    renderModules(); toast(`已批量启用 ${state.modSelected.size} 个模块`);
  };
  $("#modBatchOff").onclick = () => {
    state.modules.forEach(m => { if (state.modSelected.has(m.id)) m.on = false; });
    renderModules(); toast(`已批量停用 ${state.modSelected.size} 个模块`);
  };
  $("#modBatchDel").onclick = () => {
    const n = state.modSelected.size;
    state.modules = state.modules.filter(m => !state.modSelected.has(m.id));
    state.modSelected.clear();
    renderModules(); toast(`已删除 ${n} 个模块`);
  };

  /* ---------- 发现 / 订阅 / 下载 / 搜索 / 鸣谢 ---------- */
  function renderDiscover() {
    const colCls = { "自动": "", "2": "cols-2", "3": "cols-3", "4": "cols-4" }[state.gridCols] || "";
    const list = state.feeds.filter(f => state.discoverCat === "all" || f.cat === state.discoverCat || (state.discoverCat === "plugin" && f.cat === "docs"));
    $("#discoverFeed").innerHTML = list.map((f, idx) => `
      <div class="feed-head">
        <h2>${f.section}</h2>
        <div class="feed-head-acts">
          <button class="btn-text muted ripple" data-page="modules">进入域</button>
        </div>
      </div>
      <div class="source-block">
        <div class="source-bar">
          <div class="mono-badge" style="background:${f.color}">${f.badge}</div>
          <div class="source-name">${f.source}</div>
          <div class="source-acts">
            <button class="btn-text muted ripple" data-page="search" style="height:32px;padding:0 10px">进入 <span class="ms" style="font-size:16px">chevron_right</span></button>
            <button class="icon-btn ripple" style="width:34px;height:34px" data-toggle-feed="${idx}" title="隐藏或显示该区块">
              <span class="ms" style="font-size:19px">${f.hidden ? "visibility_off" : "visibility"}</span>
            </button>
          </div>
        </div>
        ${f.hidden ? `<div class="inline-retry"><span>已折叠该来源预览</span><button class="btn-text ripple" data-toggle-feed="${idx}">展开</button></div>` :
          f.errorDemo ? `<div class="inline-retry"><span>内容暂时不可用或网络超时（错误重试样式演示）</span><button class="btn-text ripple" data-retry-feed="${idx}">重试</button></div>` :
          state.showSkeleton ? `<div class="media-grid ${colCls}">${Array(3).fill('<div class="media-card"><div class="skel-box"></div><div class="skel-line"></div><div class="skel-line short"></div></div>').join("")}</div>` :
          `<div class="media-grid ${colCls}">${f.items.map(it => `
            <div class="media-card" data-toast="打开样例：${it.title}">
              <div class="media-thumb">
                <span class="media-tag">${it.tag}</span>
                <span class="ms media-thumb-icon">${it.icon}</span>
              </div>
              <div class="media-title">${it.title}</div>
              <div class="media-meta">${it.meta}</div>
            </div>`).join("")}</div>`}
      </div>`).join("");
  }

  function renderSubscriptions() {
    if (!state.subscriptions.length) {
      $("#subListWrap").innerHTML = `
        <div class="empty-state">
          <div class="empty-circle"><span class="ms">notifications_none</span></div>
          <h3>还没有订阅</h3>
          <p>添加关键词或来源订阅后，系统将按设定间隔自动检查最新内容。</p>
          <button class="btn-filled ripple" data-dialog="dlgAddSub">添加订阅</button>
        </div>`;
    } else {
      $("#subListWrap").innerHTML = `
        <div style="display:flex;justify-content:flex-end;margin:8px 0 10px">
          <button class="btn-tonal ripple" data-dialog="dlgAddSub"><span class="ms" style="font-size:18px">add</span>添加订阅</button>
        </div>
        <div class="group-card">${state.subscriptions.map((s, i) => `
          <div class="g-row static">
            <div class="g-icon"><span class="ms">rss_feed</span></div>
            <div class="g-text"><div class="g-title">${s.remark || s.keyword}</div><div class="g-sub">${s.site} · ${s.dim} · ${s.keyword}</div></div>
            <button class="g-trail-act ripple" data-del-sub="${i}">删除</button>
          </div>`).join("")}</div>`;
    }
  }

  function renderDownloads() {
    const kw = ($("#dlSearch").value || "").trim().toLowerCase();
    const list = state.downloads.filter(d => !kw || d.name.toLowerCase().includes(kw));
    $("#dlTotalSize").textContent = state.downloads.length ? `${(state.downloads.length * 14.6).toFixed(1)} MB` : "0 B";
    if (!list.length) {
      $("#dlBody").innerHTML = `
        <div class="empty-state">
          <div class="empty-circle"><span class="ms">download</span></div>
          <h3>没有下载任务</h3>
          <p>在资源详情页点击下载按钮即可离线保存，也可以直接导入本地 ZIP / 归档包。</p>
          <button class="btn-filled ripple" id="btnImportLocal">导入本地归档</button>
        </div>`;
    } else {
      $("#dlBody").innerHTML = `
        <div style="display:flex;justify-content:flex-end;margin:14px 0 10px">
          <button class="btn-tonal ripple" id="btnImportLocal"><span class="ms" style="font-size:18px">upload_file</span>导入本地归档</button>
        </div>
        <div class="group-card">${list.map((d, i) => `
          <div class="g-row static">
            <div class="g-icon"><span class="ms">folder_zip</span></div>
            <div class="g-text">
              <div class="g-title">${d.name}</div>
              <div class="g-sub">${d.size} · ${d.status}</div>
            </div>
            <button class="g-trail-act ripple" data-del-dl="${i}">移除</button>
          </div>`).join("")}</div>`;
    }
  }

  function renderSearch() {
    const kw = ($("#globalSearchInput").value || "").trim().toLowerCase();
    const pool = [
      ...state.feeds.flatMap(f => f.items.map(i => ({ title: i.title, sub: `${f.source} · ${i.meta}`, tag: i.tag }))),
      ...state.modules.map(m => ({ title: m.name, sub: `${m.ver} · ${m.desc}`, tag: "模块" }))
    ];
    const matched = kw ? pool.filter(x => x.title.toLowerCase().includes(kw) || x.sub.toLowerCase().includes(kw)) : pool.slice(0, 6);
    $("#searchResults").innerHTML = matched.length ? `
      <div class="group-card">${matched.map(m => `
        <div class="g-row ripple" data-toast="查看：${m.title}">
          <div class="g-icon"><span class="ms">article</span></div>
          <div class="g-text"><div class="g-title">${m.title}</div><div class="g-sub">${m.sub}</div></div>
          <span class="chip tonal" style="height:28px;padding:0 10px;font-size:12px">${m.tag}</span>
        </div>`).join("")}</div>` :
      `<div class="empty-state"><div class="empty-circle"><span class="ms">search_off</span></div><h3>未找到匹配结果</h3><p>试试更换关键词或调整上方筛选范围。</p></div>`;
  }

  $("#thanksGrid").innerHTML = state.thanks.map(([n, d]) => `
    <div class="thanks-card ripple"><h3>${n}</h3><span class="ms">group</span><p>${d}</p></div>`).join("");

  /* ---------- 页面路由 ---------- */
  function showPage(id, push = true) {
    const target = $("#page-" + id);
    if (!target) return;
    hideCtxMenu();
    $$(".page").forEach(p => p.classList.toggle("active", p === target));
    const isRoot = target.dataset.root === "1";

    if (id === "files") updateFilesTopbar();
    else {
      $("#topTitle").textContent = target.dataset.title || "MD3 Studio";
      $("#topSub").textContent = target.dataset.sub || "";
      $("#topSub").style.display = target.dataset.sub ? "" : "none";
    }
    $("#navIcon").textContent = isRoot ? "menu" : "arrow_back";
    $("#btnNav").classList.toggle("back-circle", !isRoot);
    $("#navbar").classList.toggle("hidden", !isRoot);
    $("#topbar").classList.toggle("scrolled", target.scrollTop > 4);

    const navKey = target.dataset.nav || id;
    $$(".nav-item").forEach(n => n.classList.toggle("active", n.dataset.page === navKey));
    $$(".drawer-item").forEach(d => d.classList.toggle("active", d.dataset.page === id));

    if (push && state.history.at(-1) !== id) state.history.push(id);
  }

  $$(".page").forEach(p => p.addEventListener("scroll", () => {
    if (p.classList.contains("active")) $("#topbar").classList.toggle("scrolled", p.scrollTop > 4);
  }));

  $("#btnNav").onclick = () => {
    const active = $(".page.active");
    if (active.dataset.root === "1") toggleDrawer(true);
    else { state.history.pop(); showPage(state.history.at(-1) || "discover", false); }
  };

  /* ---------- 选择抽屉 (参照图四：左对勾 + 主题色高亮 + 网页宽屏居中适配) ---------- */
  const sheetConfigs = {
    fileSort: {
      title: "排序方式",
      opts: [
        "文件名 (从 A 到 Z)", "文件名 (从 Z 到 A)",
        "修改日期 (从新到旧)", "修改日期 (从旧到新)",
        "类型 (从 A 到 Z)", "类型 (从 Z 到 A)",
        "大小 (从大到小)", "大小 (从小到大)"
      ],
      get: () => state.fileSort,
      set: v => { state.fileSort = v; renderFiles(); }
    },
    cols: { title: "每行卡片数", opts: ["自动", "2", "3", "4"], get: () => state.gridCols, set: v => { state.gridCols = v; $("#colsSub").textContent = v; renderDiscover(); } },
    lang: { title: "界面语言", opts: ["跟随系统", "简体中文", "繁體中文", "English"], get: () => state.lang, set: v => { state.lang = v; $("#langSub").textContent = v; } },
    interval: { title: "自动检查订阅间隔", opts: ["每 2 小时", "每 6 小时", "每 12 小时", "每天一次", "手动检查"], get: () => state.subInterval, set: v => { state.subInterval = v; $("#subIntervalLbl").textContent = v; } }
  };
  function openSheet(key) {
    const cfg = sheetConfigs[key]; if (!cfg) return;
    $("#sheetTitle").textContent = cfg.title;
    $("#sheetOptions").innerHTML = cfg.opts.map(o => `
      <button class="sheet-opt ripple ${cfg.get() === o ? 'selected' : ''}" data-sopt="${o}">
        <span class="ms">check</span><span>${o}</span>
      </button>`).join("");
    $$("#sheetOptions .sheet-opt").forEach(b => b.onclick = () => {
      cfg.set(b.dataset.sopt);
      $("#sheetWrap").classList.remove("show");
      toast(`${cfg.title}：${b.dataset.sopt}`);
    });
    $("#sheetWrap").classList.add("show");
  }

  /* ---------- 下拉回填 & 全局委托 ---------- */
  document.addEventListener("md3:dropdown-select", ({ detail }) => {
    const { menuId, value, option } = detail;
    if (menuId === "ddUnit") $("#unitVal").textContent = value;
    else if (menuId === "ddSubSite") $("#subSiteVal").textContent = value;
    else if (menuId === "ddSubDim") $("#subDimVal").textContent = value;
    else if (menuId === "ddScope") $("#lblScope").textContent = value === "全部范围" ? "内容范围" : value;
    else if (menuId === "ddType") $("#lblType").textContent = value === "全部类型" ? "媒体类型" : value;
    else {
      const btn = option.closest(".dd-menu")?.previousElementSibling;
      if (btn && btn.querySelector("span")) btn.querySelector("span").textContent = value;
    }
  });

  document.addEventListener("click", e => {
    if (e.target.closest(".md-switch")) return;

    const favJump = e.target.closest("[data-fav-jump]");
    if (favJump) {
      const parts = favJump.dataset.favJump.split("/").filter(Boolean);
      const node = getNode(parts);
      toggleDrawer(false);
      showPage("files");
      if (node && node.type === "dir") {
        navigatePane(state.activePane, parts);
      } else if (node) {
        navigatePane(state.activePane, parts.slice(0, -1));
        state.panes[state.activePane].selected = [parts.at(-1)];
        renderFiles();
        openEntry(state.activePane, parts.at(-1));
      } else {
        toast("该收藏路径已不存在");
      }
      return;
    }

    const tf = e.target.closest("[data-toggle-feed]");
    if (tf) { const i = +tf.dataset.toggleFeed; state.feeds[i].hidden = !state.feeds[i].hidden; renderDiscover(); return; }
    const rf = e.target.closest("[data-retry-feed]");
    if (rf) { const i = +rf.dataset.retryFeed; state.feeds[i].errorDemo = false; renderDiscover(); toast("内容已重新加载"); return; }

    const ds = e.target.closest("[data-del-sub]");
    if (ds) { state.subscriptions.splice(+ds.dataset.delSub, 1); renderSubscriptions(); toast("已移除订阅"); return; }
    const dd = e.target.closest("[data-del-dl]");
    if (dd) { state.downloads.splice(+dd.dataset.delDl, 1); renderDownloads(); toast("已移除下载任务"); return; }
    if (e.target.closest("#btnImportLocal")) {
      state.downloads.unshift({ name: `MD3-Assets-Pack-0${state.downloads.length + 1}.zip`, size: "14.6 MB", status: "已完成 · 本地导入" });
      renderDownloads(); toast("已导入本地归档包"); return;
    }

    const pg = e.target.closest("[data-page]");
    if (pg) { toggleDrawer(false); toggleMenu(false); showPage(pg.dataset.page); }
    const sh = e.target.closest("[data-sheet]");
    if (sh) openSheet(sh.dataset.sheet);
  });

  /* ---------- 发现 / 模块 / 搜索 / 反搜 / 表单 / 弹窗 ---------- */
  $$("#discoverTabs .tab-btn").forEach(b => b.onclick = () => {
    $$("#discoverTabs .tab-btn").forEach(x => x.classList.toggle("active", x === b));
    state.discoverCat = b.dataset.cat; renderDiscover();
  });
  $("#btnToggleSkel").onclick = () => {
    state.showSkeleton = !state.showSkeleton;
    $("#skelBtnTxt").textContent = state.showSkeleton ? "还原卡片内容" : "预览骨架屏";
    renderDiscover();
  };

  $$("#modTabs .tab-btn").forEach(b => b.onclick = () => {
    $$("#modTabs .tab-btn").forEach(x => x.classList.toggle("active", x === b));
    activeModCat = b.dataset.mcat; renderModules();
  });
  $("#modSearch").oninput = renderModules;
  $("#modList").addEventListener("change", e => {
    const id = +e.target.dataset.modToggle;
    const m = state.modules.find(x => x.id === id);
    if (m) { m.on = e.target.checked; toast(`${m.name}：${m.on ? "已启用" : "已停用"}`); }
  });
  function runModProgress(cb) {
    const wrap = $("#modProgress"), bar = $("#modProgressBar");
    wrap.classList.add("show"); bar.style.width = "15%";
    setTimeout(() => bar.style.width = "68%", 220);
    setTimeout(() => bar.style.width = "100%", 550);
    setTimeout(() => { wrap.classList.remove("show"); bar.style.width = "0%"; cb(); }, 820);
  }
  $("#btnCheckUpd").onclick = () => runModProgress(() => toast("已完成扩展版本检查"));
  $("#btnUpdateAll").onclick = () => {
    if (!state.modules.some(m => m.next)) { toast("所有模块均为最新版本"); return; }
    runModProgress(() => {
      state.modules.forEach(m => { if (m.next) { m.ver = m.next; m.next = ""; } });
      renderModules(); toast("全部模块已更新至最新版本");
    });
  };

  $$("#searchTabs .tab-btn").forEach(b => b.onclick = () => {
    $$("#searchTabs .tab-btn").forEach(x => x.classList.toggle("active", x === b));
    toast(`已切换至「${b.textContent}」`);
  });
  $("#globalSearchInput").oninput = renderSearch;
  $("#btnDoSearch").onclick = () => { renderSearch(); toast("搜索完成"); };
  $("#btnPasteSearch").onclick = () => {
    const inp = $("#globalSearchInput");
    inp.value = "MD3";
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    toast("已粘贴关键词「MD3」");
  };
  $("#chipOnline").onclick = () => $("#chipOnline").classList.toggle("selected");
  $("#btnSourcesOk").onclick = () => {
    const n = $$(".src-chk:checked").length;
    $("#srcCount").textContent = n;
    closeAllModals(); toast(`已应用 ${n} 个搜索来源`);
  };

  let hasUploadFile = false;
  const updateReverseBtn = () => { $("#btnStartReverse").disabled = !(hasUploadFile && $$("#page-upload .chip.selected").length > 0); };
  function setUploadPreview(name, src) {
    hasUploadFile = true;
    $("#dropzone").innerHTML = (src ? `<img class="preview" src="${src}" alt="预览">` : `<span class="ms">check_circle</span>`) +
      `<b>${name}</b><small>点击重新选择或替换图片</small>`;
    updateReverseBtn();
  }
  $("#dropzone").onclick = () => $("#filePicker").click();
  $("#filePicker").onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => setUploadPreview(f.name, r.result); r.readAsDataURL(f);
  };
  $("#dropzone").ondragover = e => { e.preventDefault(); $("#dropzone").classList.add("over"); };
  $("#dropzone").ondragleave = () => $("#dropzone").classList.remove("over");
  $("#dropzone").ondrop = e => {
    e.preventDefault(); $("#dropzone").classList.remove("over");
    const f = e.dataTransfer.files[0];
    if (f) { const r = new FileReader(); r.onload = () => setUploadPreview(f.name, r.result); r.readAsDataURL(f); }
  };
  $("#btnMockUpload").onclick = () => { setUploadPreview("clipboard_screenshot_01.png", ""); toast("已载入剪贴板示例图片"); };
  $$("#page-upload .chip").forEach(c => c.onclick = () => { c.classList.toggle("selected"); updateReverseBtn(); });
  $$("[data-sel-grp]").forEach(btn => btn.onclick = () => {
    const chips = [...$(`[data-eng-grp="${btn.dataset.selGrp}"]`).querySelectorAll(".chip")];
    const allOn = chips.every(c => c.classList.contains("selected"));
    chips.forEach(c => c.classList.toggle("selected", !allOn));
    updateReverseBtn();
  });
  $("#btnAllEngines").onclick = () => {
    const chips = [...$$("#page-upload .chip")];
    const allOn = chips.every(c => c.classList.contains("selected"));
    chips.forEach(c => c.classList.toggle("selected", !allOn));
    updateReverseBtn();
  };
  $("#btnStartReverse").onclick = () => toast(`已向 ${$$("#page-upload .chip.selected").length} 个服务发起识图请求（本地演示）`);

  $("#btnFetchModel").onclick = () => { $("#aiModel").value = "gpt-4o-mini"; syncFields(); toast("已拉取示例模型列表"); };
  $("#btnSaveAi").onclick = () => toast("AI 服务配置已保存");

  let homeKB = 53, mediaKB = 157;
  const updCacheSummary = () => $("#storageQuickSub").textContent = `缓存 ${homeKB + mediaKB} kB · 路径管理`;
  $("#clrHome").onclick = () => { homeKB = 0; $("#cacheHome").textContent = "0 B"; updCacheSummary(); toast("已清除主页数据缓存"); };
  $("#clrMedia").onclick = () => { mediaKB = 0; $("#cacheMedia").textContent = "0 B"; updCacheSummary(); toast("已清除媒体预览缓存"); };
  $("#btnCopyPath").onclick = () => {
    navigator.clipboard?.writeText($("#dlPathTxt").textContent).catch(() => {});
    toast("已复制下载路径");
  };

  $("#btnSaveSub").onclick = () => {
    const kw = ($("#subKeyword").value || "").trim() || "Material Design 3";
    const remark = ($("#subRemark").value || "").trim();
    state.subscriptions.unshift({ site: $("#subSiteVal").textContent, dim: $("#subDimVal").textContent, keyword: kw, remark });
    $("#subKeyword").value = ""; $("#subRemark").value = ""; syncFields();
    renderSubscriptions(); closeAllModals(); toast("已添加新订阅");
  };
  $("#dlSearch").oninput = renderDownloads;

  $("#radioOk").onclick = () => {
    const val = $("input[name=icon]:checked").value;
    $("#iconPrefSub").textContent = val; $("#iconPrefSub2").textContent = val;
    closeAllModals(); toast(`桌面图标已设为：${val}`);
  };
  const slider = $("#slider");
  const updSlider = () => {
    $("#sliderVal").textContent = slider.value;
    $("#marginSub").textContent = `${slider.value} dp`;
    slider.style.setProperty("--p", `${slider.value / slider.max * 100}%`);
    document.documentElement.style.setProperty("--bottom-safe", `${slider.value}px`);
  };
  slider.oninput = updSlider; updSlider();

  $("#sizeOk").onclick = () => {
    $("#sizeSub").textContent = `超过 ${$("#sizeInput").value} ${$("#unitVal").textContent} 的图片文件不加载缩略图`;
    closeAllModals(); toast("图片大小限制已保存");
  };

  $("#renameInput").addEventListener("keydown", e => { if (e.key === "Enter") $("#btnRenameOk").click(); });
  $("#newFolderName").addEventListener("keydown", e => { if (e.key === "Enter") $("#btnCreateFolder").click(); });

  /* 初始渲染 */
  renderDiscover(); renderFiles(); renderModules(); renderSubscriptions(); renderDownloads(); renderSearch();
})();
