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

# 搜索新闻（使用中文关键词，优先中文媒体）
echo "正在搜索全球新闻..."
GLOBAL_NEWS=$("$TAVILY_SCRIPT" "国际新闻 环球时报 参考消息 新华网" basic 10 news)

echo "正在搜索 AI 技术..."
AI_NEWS=$("$TAVILY_SCRIPT" "人工智能 大模型 智谱 AI 文心一言 通义千问 2026" basic 10 news)

echo "正在搜索 Java 技术..."
JAVA_NEWS=$("$TAVILY_SCRIPT" "Java Spring Boot 后端开发 程序员 技术栈" basic 10 general)

# 提取标题（使用 Python，优先中文，不足则补充英文）
extract_titles() {
    echo "$1" | python3 -c "
import sys

chinese = []
english = []

for line in sys.stdin:
    if line.startswith('###'):
        # 检查是否包含中文
        has_chinese = any('\u4e00' <= c <= '\u9fff' for c in line)
        title = line.replace('### ', '').strip()
        if has_chinese:
            chinese.append('• ' + title)
        else:
            english.append('• ' + title)

# 优先中文，不足则补充英文
result = chinese[:3]
if len(result) < 3:
    result.extend(english[:3-len(result)])

for item in result[:3]:
    print(item)
"
}

# 构建消息
MESSAGE="📰 **每日技术热点** $(date +%Y-%m-%d)

🌍 **全球新闻**
$(extract_titles "$GLOBAL_NEWS")

🤖 **AI 技术**
$(extract_titles "$AI_NEWS")

☕ **Java 技术**
$(extract_titles "$JAVA_NEWS")

---
_每日自动推送 · 数据来源：Tavily_"

# 发送飞书消息（通过 OpenClaw）
# 注意：需要配置飞书渠道
echo "$MESSAGE"

echo "[$(date)] 每日新闻推送完成"
