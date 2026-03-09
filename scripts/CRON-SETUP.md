# 每日新闻推送 - 定时任务设置方案

## 当前环境

容器内无 cron 服务，提供以下方案：

---

## 方案 A：宿主机 crontab（推荐）

在**宿主机**（不是容器）执行：

```bash
# 1. 编辑 crontab
crontab -e

# 2. 添加以下行
0 9 * * * docker exec openclaw-container /home/node/.openclaw/workspace/scripts/daily-news-briefing.sh >> /tmp/daily-news.log 2>&1
```

**注意**：需要将 `openclaw-container` 替换为实际的容器名称或 ID。

查看容器名：
```bash
docker ps | grep openclaw
```

---

## 方案 B：容器内守护进程

启动后台守护进程，每分钟检查一次时间：

```bash
# 启动守护进程（后台运行）
nohup /home/node/.openclaw/workspace/scripts/daily-news-daemon.sh &

# 查看日志
tail -f /tmp/daily-news-daemon.log
```

**停止守护进程：**
```bash
pkill -f daily-news-daemon.sh
```

---

## 方案 C：OpenClaw Gateway Cron

配置已在 `~/.openclaw/cron/jobs.json`，但需要 Gateway 支持调度器。

尝试重启 Gateway：
```bash
openclaw gateway restart
```

---

## 手动测试

随时可以手动运行测试：

```bash
export TAVILY_API_KEY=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
/home/node/.openclaw/workspace/scripts/daily-news-briefing.sh
```

---

## 推荐

**如果在宿主机操作** → 方案 A（最可靠）
**如果只能在容器内** → 方案 B（守护进程）
