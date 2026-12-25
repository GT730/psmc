# PSMC — Squad 44 迫击炮瞄准计算器

基于 [PostScriptumMC](https://github.com/michalletavka/squadmc) 的 Squad 44 定制版，原作者为 Robert Ende 与 michalletavka。

在线访问：<https://psmc.gt730.top>

安卓离线版：[PSMCApk](<https://github.com/GT730/psmcapk>)

## 功能

- Squad 44 迫击炮瞄准计算、射表插值
- IG18 步兵炮（4 种装药）与 92 步兵炮（4 种装药）
- Chapter Red: Bagration 模组武器（9 种，低角射表）
  - CR_BM-8-24 82mm 火箭炮
  - CR_sIG 33 150mm
  - CR_Bison 150mm
  - CR_Wespe 105mm
  - CR_M30 122mm
  - CR_leFH 18 105mm
  - CR_SU-76 76mm
  - CR_ISU-152 152mm
  - CR_Zis-3 76mm
- 模组地图：Berezina Crossing、Mednoye、Orel Outskirts、Redland Range 等
- 中文界面
- 服务器浏览器联动（S44 Sync）
- 重构UI和部分交互逻辑（右键菜单）
- 自定义点位功能，可导出导入
- 自动 / 浅色 / 深色主题

> Chapter Red 武器仅收录可信的低角射表；未确认的高角数据没有加入。

## 本地开发

```bash
npm ci
npm run serve
```

生产构建：

```bash
npm run build
```

构建输出在 `dist/`。

## 关于地图资源

本仓库只包含应用源码与公开静态资源。地图瓦片（maps/）、照片地图（photomaps/）等大体积资源不在此仓库中，需要单独准备或通过部署站点提供。缺少这些资源时界面仍可运行，但地图图层不会显示。

## 上游与致谢

- [PostScriptumMC](https://github.com/michalletavka/squadmc) — michalletavka
- [SquadMC](https://github.com/Endebert/squadmc) — Robert Ende / Endebert
- Chapter Red: Bagration 地图与武器数据来自 Steam Workshop 模组

本项目与 Squad 44 的开发商、发行商无关，属于非官方社区工具。

## License

[MIT](./LICENSE)
