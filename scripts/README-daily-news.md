# 每日新闻推送定时任务设置

## 前提条件

### 1. 配置 Tavily API Key（推荐）

```bash
# 添加到 ~/.openclaw/.env:
echo "TAVILY_API_KEY=your_api_key_here" >> ~/.openclaw/.env
```

获取 API Key: https://app.tavily.com/
- 免费计划：1000 次搜索/月
- 更适合 AI 工作流的搜索 API

### 2. 方案 A：使用系统 crontab（推荐）

在宿主机执行：

```bash
crontab -e
```

添加以下行：

```
0 9 * * * /home/node/.openclaw/workspace/scripts/daily-news-briefing.sh >> /tmp/daily-news.log 2>&1
```

### 3. 方案 B：使用 OpenClaw cron（需要 Gateway 支持）

已配置任务在 `~/.openclaw/cron/jobs.json`，但需要 Gateway 支持 systemd 或前台运行。

## 手动测试

运行以下命令测试：

```bash
/home/node/.openclaw/workspace/scripts/daily-news-briefing.sh
```

## 任务内容

每天上午 9:00 自动推送：
- 🌍 全球新闻热点（3-5 条）
- 🤖 AI 技术热点（3-5 条）
- ☕ Java 技术热点（3-5 条）

通过飞书私信发送给君上。
