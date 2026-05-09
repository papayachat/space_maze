# Vercel 部署说明

## 当前结构

- 根目录作为静态站点部署
- `index.html` 会自动跳转到 `太空迷城：起源_电脑版.html`
- 游戏本体可直接在 Vercel 作为静态页面运行

## 联机中继说明

当前游戏里的聊天、玩家同步、远程访问依赖一个单独的中继服务：

- `GET /api/chat`
- `POST /api/chat`
- `POST /api/player/sync`
- `GET /api/player/:playerId`
- `WS /ws`

Vercel 可以先部署前端页面，但这套原生 `Express + ws` 服务不建议直接原样部署到 Vercel。

## 前端已支持的部署方式

部署到 Vercel 后：

- 如果没有额外配置中继，游戏会正常打开
- 单机存档、本地建造、战斗、研究都可继续运行
- 联机聊天和远程访问会优雅降级，不会阻止页面启动

## 如果你有独立中继地址

部署后的访问地址可追加参数：

```text
https://你的-vercel-域名.vercel.app/?server=https://你的中继域名
```

页面会记住这个中继地址，后续直接使用。

## 最短部署步骤

1. 把当前目录上传到 GitHub
2. 在 Vercel 导入这个仓库
3. Framework Preset 选择 `Other`
4. Root Directory 选择当前项目根目录
5. Build Command 留空
6. Output Directory 留空
7. 点击 Deploy

## 本地预览

如果你只想验证静态页：

```bash
open index.html
```

如果你还要本地联机中继：

```bash
cd server
npm start
```
