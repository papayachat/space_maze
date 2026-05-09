# 太空迷城联机服务端

## 启动

```bash
cd ~/Desktop/太空迷城/server
npm install
npm start
```

默认地址：
- HTTP: http://localhost:3010
- WS: ws://localhost:3010/ws

## 已提供能力

- 公共聊天历史：`GET /api/chat`
- 发送公共聊天：`POST /api/chat`
- 同步玩家公开信息：`POST /api/player/sync`
- 获取玩家公开星球：`GET /api/player/:playerId`
- WebSocket 实时推送：`/ws`

## 当前前端接入

`太空迷城：起源_电脑版.html` 已接入以上接口。

## 后续给手游版接入

让手游版使用同一套字段：
- `playerId`
- `playerName`
- `platform`
- `homePlanet`
- `publicFleet`
- chat message schema

这样手机和电脑就会真正互通。
