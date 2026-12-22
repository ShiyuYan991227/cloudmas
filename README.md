# Cloudmas · 云上圣诞镇

一个可以在云海上自由探索的沉浸式 3D 圣诞小镇。选择动物居民身份，漫游极光长桥和云上岛屿，在姜饼屋烘焙、魔法酒吧调饮、礼物工厂打包礼物，体验旋转木马、寄送心愿与旅程终章。

## 运行

- 网页版：使用任何静态网页服务器提供 `docs/` 目录。例如运行 `python3 -m http.server 8000 --directory docs` 后打开 `http://localhost:8000`。
- GitHub Pages：仓库 Settings → Pages → Deploy from a branch，选择 main 分支下的 /docs 目录。
- 小红书小工具版：[下载 ZIP](releases/Cloudmas_Minitool_v1.0.zip)，直接上传到小红书小工具创作平台，无需解压。

## 操作

WASD 移动 · 拖动环视 · Shift 奔跑 · V 切换视角 · E 互动。触摸设备可使用屏幕方向键和按钮。

## 目录

- `docs/`：可部署的完整版网页游戏。
- `source/`：小红书离线版未压缩 JS 源码与入口。
- `releases/`：已打包的小红书离线版本。

## 兼容性

小红书离线版本通过静态审计和 ES2017 语法校验，普通浏览器已测试角色选择、进入场景、模拟存档及终章触发。小红书平台容器和 Android/iOS 真机性能待验证。低性能设备可使用 Canvas 兼容模式。

Three.js 的版权和许可说明随相关源码保留。本项目自身的授权方式尚未指定。
