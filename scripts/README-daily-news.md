# 每日新闻推送定时任务设置

## ✅ 配置状态

- [x] Tavily API Key 已配置 (`~/.openclaw/.env`)
- [x] 测试运行成功
- [x] OpenClaw cron 已配置 (`~/.openclaw/cron/jobs.json`)

## 启用定时推送

### 方案 A：系统 crontab（推荐，最可靠）

在宿主机执行：

```bash
crontab -e
```

添加以下行：

```
0 9 * * * /home/node/.openclaw/workspace/scripts/daily-news-briefing.sh >> /tmp/daily-news.log 2>&1
```

### 方案 B：OpenClaw cron

配置已在 `~/.openclaw/cron/jobs.json`，但需要 Gateway 支持。

## 手动测试

```bash
export TAVILY_API_KEY=tvly-dev-xxx
/home/node/.openclaw/workspace/scripts/daily-news-briefing.sh
```

## 推送内容

每天上午 9:00 自动推送：
- 🌍 全球新闻热点（3 条）
- 🤖 AI 技术热点（3 条）
- ☕ Java 技术热点（3 条）

**注意**：当前版本输出到控制台，如需通过飞书发送，需要在脚本末尾添加 `openclaw message` 调用。
