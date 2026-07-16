# 情绪认知课程小程序

面向高认知人群的情绪认知课程微信小程序。

## 项目结构

```
.
├── backend/              # 后端 Express 服务
│   ├── server.js         # 主服务文件
│   ├── package.json      # 依赖配置
│   ├── routes/
│   │   └── courses.js    # 课程路由
│   └── data/
│       ├── courses.json  # 课程数据
│       ├── mood_records.json  # 情绪记录（自动生成）
│       └── users.json    # 用户数据（自动生成）
├── miniprogram/          # 微信小程序前端
│   ├── app.js            # 小程序入口（BASE_URL 在这里配置）
│   ├── app.json          # 小程序配置
│   ├── app.wxss          # 全局样式
│   ├── pages/
│   │   ├── index/        # 课程列表首页
│   │   ├── course-detail/ # 课程详情/学习页
│   │   ├── mood/         # 情绪记录页
│   │   └── profile/      # 个人中心
│   └── utils/
│       └── api.js        # API 请求封装
└── project.config.json   # 微信开发者工具项目配置
```

## 课程内容

1. **情绪的认知神经科学** - 从大脑机制理解情绪
2. **认知重评技术** - 改变你解读事件的方式
3. **情绪粒度训练** - 精准命名你的情绪
4. **压力的认知重塑** - 把压力从敌人变成盟友

---

## 部署步骤

### 第一步：后端部署到 Railway（通过 GitHub）

#### 1. 初始化 Git 并推送到 GitHub

```bash
cd /Users/pennychen/Workbuddy/2026-07-16-16-22-47
git init
git add .
git commit -m "情绪认知课程小程序初始化"
```

然后在 GitHub 创建一个新仓库（比如叫 `emotion-cognition-app`），按 GitHub 提示推送：

```bash
git remote add origin https://github.com/你的用户名/emotion-cognition-app.git
git branch -M main
git push -u origin main
```

#### 2. 在 Railway 连接 GitHub 仓库

1. 打开 https://railway.app
2. New Project → Deploy from GitHub repo
3. 选择你刚推送的 `emotion-cognition-app` 仓库
4. Railway 会自动检测到 `backend/package.json`
5. 设置 Root Directory 为 `backend`
6. Railway 会自动安装依赖并部署
7. 在 Settings → Networking 里生成公网域名（xxx.up.railway.app）

#### 3. 验证后端

部署完成后，访问 `https://你的域名.up.railway.app/api/health`，应该返回：
```json
{"ok":true,"ts":1234567890}
```

---

### 第二步：配置小程序

#### 1. 更新 BASE_URL

打开 `miniprogram/app.js`，确认 BASE_URL 设置正确：

```javascript
BASE_URL: 'https://emotion-app-production.up.railway.app'
```

如果 Railway 分配了新域名，替换成新域名。

#### 2. 导入微信开发者工具

1. 打开微信开发者工具
2. 导入项目 → 选择目录：`/Users/pennychen/Workbuddy/2026-07-16-16-22-47`
3. AppID 填你自己的（或用测试号）
4. 点击导入

#### 3. 配置服务器域名（重要！）

真机预览时必须在微信公众平台配置域名：

1. 登录 https://mp.weixin.qq.com
2. 开发 → 开发管理 → 开发设置 → 服务器域名
3. 在 `request合法域名` 中添加：`https://emotion-app-production.up.railway.app`
4. 保存

> 注意：域名必须是 HTTPS，Railway 的 .up.railway.app 域名默认支持 HTTPS。

#### 4. 预览测试

- 在微信开发者工具中点击"预览"
- 用手机微信扫码体验
- 或点击"真机调试"进行调试

---

### 第三步：后续开发

- 修改课程内容：编辑 `backend/data/courses.json`
- 添加新页面：在 `miniprogram/pages/` 下新建目录
- 修改样式：编辑 `app.wxss`（全局）或各页面的 `.wxss` 文件
- 后端改完后 push 到 GitHub，Railway 会自动重新部署

---

## 常见问题

**Q: 预览时提示"不在以下 request 合法域名列表中"**
A: 去微信公众平台配置服务器域名（见上方第二步第3点）。

**Q: 开发者工具里能看到数据，手机预览看不到**
A: 同上，需要配置服务器域名。开发者工具可以在 详情 → 本地设置 → 勾选"不校验合法域名"来临时跳过。

**Q: Railway 部署失败**
A: 确认 Root Directory 设置为 `backend`，Railway 能找到 `package.json`。

**Q: 后端数据会丢失吗**
A: Railway 的文件系统是临时的，每次重新部署 `mood_records.json` 和 `users.json` 会被重置。如果需要持久化，建议后续接入数据库（如 Railway 自带的 PostgreSQL 或外部 MongoDB）。
