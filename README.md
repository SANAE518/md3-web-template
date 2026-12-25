# Material Design 3 本地离线网页模板

本模板已将全部 Material Design 3 字体与图标资源下载至本地，**零外部 CDN 依赖**，直接双击 `index.html` 或 `starter.html` 即可在浏览器中离线运行。

## 目录结构

```text
md-template/
├── index.html                        # 完整组件与多页面演示模板
├── starter.html                      # 极简空白起步模板（可直接复制新建项目）
├── README.md                         # 使用说明
├── assets/
│   └── fonts/
│       ├── fonts.css                 # 本地 @font-face 声明
│       ├── material-symbols-rounded.woff2  # 官方完整可变 MD3 图标字体（3000+ 图标）
│       ├── roboto-latin.woff2        # Roboto 可变字体（Latin）
│       └── roboto-latin-ext.woff2    # Roboto 可变字体（Latin-Ext）
├── css/
│   ├── md3-tokens.css                # 设计令牌：浅/深表面色、6 套强调色板、圆角、阴影、动效
│   └── md3-components.css            # MD3 全套组件与响应式布局样式
└── js/
    ├── md3-core.js                   # 可复用 MD3 交互核心（window.MD3）
    └── demo-app.js                   # index.html 的演示数据与页面逻辑
```

## 快速上手

1. **预览全部组件**：直接双击打开 `index.html`。
2. **基于模板开发新页面**：复制 `starter.html`，引入以下 4 个本地文件即可：
   ```html
   <link rel="stylesheet" href="./assets/fonts/fonts.css">
   <link rel="stylesheet" href="./css/md3-tokens.css">
   <link rel="stylesheet" href="./css/md3-components.css">
   <script src="./js/md3-core.js"></script>
   ```

## 自定义主题与动态配色

- 修改 `<html>` 属性即可切换默认主题、界面风格与动态配色：
  ```html
  <html lang="zh-CN" data-theme="light" data-accent="blue" data-ui="md3">
  ```
- 支持两套界面风格：`data-ui="md3"`（默认主题，Material Design 3）与 `data-ui="classic"`（旧版主题，经典 MD2 深色顶栏 / 4px 阴影卡片 / 经典细轨开关，完整保留全部新功能）。
- 内置 9 套 Material You 三色圆盘主题：`teal`（青绿）、`blue`（蓝色）、`purple`（紫色）、`amber`（琥珀）、`green`（绿色）、`cyan`（青色）、`rose`（玫瑰）、`orange`（橙色）、`slate`（灰蓝）。
- 如需调整品牌色或圆角，直接编辑 `css/md3-tokens.css`。

## 常用 JS API (`window.MD3`)

| 方法 | 说明 |
| --- | --- |
| `MD3.setTheme('light' \| 'dark' \| 'system')` | 切换浅色 / 深色 / 跟随系统 |
| `MD3.setAccent('cobalt')` | 切换强调色板 |
| `MD3.setUiStyle('md3' \| 'classic')` | 切换默认主题（MD3）或旧版主题（经典 MD2） |
| `MD3.toggleUiStyle()` | 一键在默认主题与旧版主题之间切换 |
| `MD3.toggleDark()` | 快速切换深浅色 |
| `MD3.toggleDrawer(true \| false)` | 打开或关闭侧边滑出抽屉 |
| `MD3.openDialog('dlgId')` | 打开指定模态弹窗 |
| `MD3.closeAllModals()` | 关闭所有弹窗、Bottom Sheet 和下拉菜单 |
| `MD3.toast('提示内容')` | 显示底部 Snackbar 提示 |
| `MD3.syncFields()` | 动态修改轮廓输入框值后同步浮动标签位置 |
