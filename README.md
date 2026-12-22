# Cloudmas · 云上圣诞镇

一个可以自由漫游的沉浸式 3D 圣诞小镇。选择动物角色，探索云上群岛、姜饼屋、魔法酒吧、礼物工厂、旋转木马和星愿终章。

## 在线体验

[Cloudmas](https://shiyuyan991227.github.io/cloudmas/)

## 本地运行与部署

这是一个无需构建的静态 H5 游戏。静态网站托管服务（包括 PocketBay）直接发布仓库根目录，入口为 `index.html`。无需安装 npm 依赖，也不需要构建命令。

本地测试：`python3 -m http.server 8000`，访问 http://localhost:8000/ 。

- `index.html`：页面入口
- `game.js`：加载器
- `town.js`：3D 场景和交互逻辑
- `festival.js`、`festival.css`：活动和剧情
- `aurora/`：场景纹理和渲染逻辑
- `three.module.min.js`：本地 Three.js

WASD 移动，拖动环视，Shift 奔跑，V 切换视角，E 互动。触屏设备可使用屏幕方向键和按钮。

网页需要支持 ES modules 和 WebGL 或 Canvas 2D。Three.js 的版权与许可说明随仓库保留；项目自身授权方式尚未指定。
