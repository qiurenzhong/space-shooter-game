#!/bin/bash
# 每日新闻热点推送脚本
# 通过 OpenClaw 发送飞书消息

# 搜索新闻热点
GLOBAL_NEWS=$(openclaw web_search --query "全球新闻热点 今日头条" --count 5)
AI_NEWS=$(openclaw web_search --query "AI 人工智能技术热点 最新进展" --count 5)
JAVA_NEWS=$(openclaw web_search --query "Java 技术热点 开发者新闻" --count 5)

# 构建消息内容
MESSAGE="📰 **每日技术热点** $(date +%Y-%m-%d)

🌍 **全球新闻**
$(echo "$GLOBAL_NEWS" | head -5)

🤖 **AI 技术**
$(echo "$AI_NEWS" | head -5)

☕ **Java 技术**
$(echo "$JAVA_NEWS" | head -5)

---
_每日自动推送_"

# 通过飞书发送
openclaw message send --channel feishu --message "$MESSAGE"
