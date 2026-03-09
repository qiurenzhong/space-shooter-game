#!/bin/bash
# 每日新闻热点推送 - 使用 Tavily Search
# 用法：将此脚本添加到 crontab: 0 9 * * * /path/to/daily-news-briefing.sh

set -e

WORKSPACE="/home/node/.openclaw/workspace"
SCRIPTS_DIR="$WORKSPACE/scripts"
TAVILY_SCRIPT="$WORKSPACE/skills/tavily-search/tavily-search.sh"

# 检查 Tavily API Key
if [ -z "$TAVILY_API_KEY" ]; then
    echo "错误：TAVILY_API_KEY 未设置"
    echo "请在 ~/.openclaw/.env 中添加：TAVILY_API_KEY=xxx"
    exit 1
fi

cd "$WORKSPACE"

# 搜索新闻
echo "正在搜索全球新闻..."
GLOBAL_NEWS=$("$TAVILY_SCRIPT" "全球新闻热点 今日头条" basic 5 news)

echo "正在搜索 AI 技术..."
AI_NEWS=$("$TAVILY_SCRIPT" "AI 人工智能技术最新进展 2026" basic 5 science)

echo "正在搜索 Java 技术..."
JAVA_NEWS=$("$TAVILY_SCRIPT" "Java 技术热点 开发者新闻 Spring" basic 5 general)

# 构建消息
MESSAGE="📰 **每日技术热点** $(date +%Y-%m-%d)

🌍 **全球新闻**
$(echo "$GLOBAL_NEWS" | grep -E '^### [0-9]+\.' | head -3 | sed 's/^### /• /')

🤖 **AI 技术**
$(echo "$AI_NEWS" | grep -E '^### [0-9]+\.' | head -3 | sed 's/^### /• /')

☕ **Java 技术**
$(echo "$JAVA_NEWS" | grep -E '^### [0-9]+\.' | head -3 | sed 's/^### /• /')

---
_每日自动推送 · 数据来源：Tavily_"

# 发送飞书消息（通过 OpenClaw）
# 注意：需要配置飞书渠道
echo "$MESSAGE"

echo "[$(date)] 每日新闻推送完成"
