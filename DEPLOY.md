# 「电量加满，快乐加倍」— Render 部署指南

## 部署后效果

- ✅ 固定域名 `https://dianliang-app.onrender.com`（永久可访问）
- ✅ 数据存储在 Render 持久磁盘（不会丢失）
- ✅ 多设备同步（手机/电脑登录同一地址即可看到所有数据）
- ✅ Edge TTS 语音功能可用
- ⚠️ 免费层 15 分钟无访问会休眠，下次访问冷启动约 30-50 秒（数据不丢）

## 部署步骤（约 5 分钟）

### 第 1 步：把代码推到 GitHub

1. 登录 GitHub，新建一个仓库（比如 `dianliang-app`），**设为 Public**
2. 在本地把代码推上去：

```bash
cd /workspace
git init
git add -A
git commit -m "电量加满，快乐加倍 - 准备部署 Render"
git branch -M main
git remote add origin https://github.com/你的用户名/dianliang-app.git
git push -u origin main
```

> 如果没有 git，先安装：`apt install git`

### 第 2 步：注册 Render 账号

1. 打开 https://render.com
2. 点击右上角 **Sign Up**，选择 **用 GitHub 登录**
3. 授权 Render 访问你的 GitHub（可以选择只授权特定仓库）

### 第 3 步：创建服务

1. 登录 Render 后，点击右上角 **New +** → **Blueprint**
2. 选择你刚推送的 `dianliang-app` 仓库
3. Render 会自动识别 `render.yaml` 配置文件，显示要创建的服务
4. 点击 **Apply** 开始部署

### 第 4 步：等待部署完成

- Render 会自动执行 `npm install` 和 `node server/server.js`
- 部署过程约 2-3 分钟
- 部署成功后，Render 会给你一个域名：`https://dianliang-app.onrender.com`
- 点击域名即可打开应用

### 第 5 步：验证

打开应用后：
1. 添加几条 TODO、记一条经期、打个运动卡
2. 关闭浏览器，过几分钟再打开
3. 数据应该都还在 ✅

## 常见问题

### Q: 部署失败怎么办？
检查 Build Logs，常见原因：
- `better-sqlite3` 编译失败：Render 默认环境支持，如失败可在 render.yaml 加 `buildCommand: npm install && npm rebuild better-sqlite3`
- Node 版本：已通过 `.node-version` 指定 22.13.1

### Q: 数据真的不会丢吗？
Render 免费层的持久磁盘（disk）是保留的。只有以下情况会丢数据：
- 手动删除磁盘
- 服务超过 30 天不活动被清理（极少见）

建议定期在「设置 → 数据 → 导出 JSON」备份。

### Q: 想要不休眠怎么办？
升级 Render 付费层（$7/月），服务常驻不休眠，冷启动为 0。

### Q: 域名能改吗？
可以在 Render 控制台 → Settings → Custom Domain 绑定自己的域名。

## 本地开发

```bash
npm install
node server/server.js
# 打开 http://localhost:8000
```
