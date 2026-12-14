# 吴一把 · 哈基米吵架对战

抖音爆火同款「吴一把」吵架小游戏，支持 **单人 12 关闯关** + **真人实时 WebSocket 联机对战**，内置视频同款风格语音包（老吴 / 内个内个 / 哈——！）。

## 本地运行
```bash
npm install
npm start
# 打开 http://localhost:3000
```

## 免费公网部署（国内网络可访问）

### 方案 1：ClawCloud Run（推荐免费全功能，支持实时联机）
- 满 180 天 GitHub 账号每月赠送 `$5` 免费额度，免信用卡。
- 选 **日本 (Japan)** 或 **新加坡 (Singapore)** 节点，国内网络可直连。
- 使用本仓库 `Dockerfile` 部署，端口填 `3000`，勾选开启公网访问（自动 HTTPS + WSS）。

### 方案 2：Sealos（国内直连极佳，支持实时联机）
- 访问 `cloud.sealos.run`（支持微信 / GitHub 登录，新用户有免费额度）。
- 在 **DevBox** 或 **App Launchpad** 中导入本仓库（Node.js 20 / Dockerfile，端口 `3000`），开启外网访问即可获得 HTTPS 联机链接。

### 方案 3：GitHub Pages（纯静态永久免费备选）
- 将 `public/` 目录内容发布到 GitHub Pages（可免费获得 `https://<用户名>.github.io/<仓库名>/`）。
- 国内大部分网络可直接打开游玩 **单人 12 关 + 完整语音包**（纯静态托管不含 WebSocket 联机服务端）。
