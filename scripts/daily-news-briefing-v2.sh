#!/bin/bash
# 每日新闻热点推送 v2 - 使用 web_fetch 抓取中文新闻源
# 适用于 Tavily 中文结果不足的情况

set -e

WORKSPACE="/home/node/.openclaw/workspace"
TAVILY_SCRIPT="$WORKSPACE/skills/tavily-search/tavily-search.sh"

# 检查 API Key
if [ -z "$TAVILY_API_KEY" ]; then
    source ~/.openclaw/.env 2>/dev/null || true
fi

if [ -z "$TAVILY_API_KEY" ]; then
    echo "错误：TAVILY_API_KEY 未设置"
    exit 1
fi

cd "$WORKSPACE"

echo "正在搜索全球新闻（中文源）..."
# 使用 Tavily 搜索中文新闻网站
GLOBAL_NEWS=$("$TAVILY_SCRIPT" "全球新闻 国际时事 site:163.com OR site:sina.com OR site:qq.com OR site:people.com.cn" basic 10 news)

echo "正在搜索 AI 技术（中文源）..."
# 搜索中文 AI 技术网站
AI_NEWS=$("$TAVILY_SCRIPT" "AI 人工智能 大模型 深度学习 中文" basic 15 news)

echo "正在搜索 Java 技术（中文源）..."
# 搜索中文 Java 技术网站
JAVA_NEWS=$("$TAVILY_SCRIPT" "Java 编程语言 Spring 框架 中文教程" basic 15 general)

# 提取标题（使用 Python，优先中文，不足则补充英文）
extract_titles() {
    echo "$1" | python3 -c "
import sys

chinese = []
english = []

for line in sys.stdin:
    if line.startswith('###'):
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

# 输出消息（由调用方发送）
echo "$MESSAGE"

echo "[$(date)] 每日新闻推送完成"
