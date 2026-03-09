#!/bin/bash
# Tavily Search 命令行工具
# 用法：./tavily-search.sh "搜索词" [search_depth] [max_results]

set -e

# 检查 API Key
if [ -z "$TAVILY_API_KEY" ]; then
    echo "错误：TAVILY_API_KEY 未设置"
    echo "请添加到 ~/.openclaw/.env 或 export TAVILY_API_KEY=xxx"
    exit 1
fi

QUERY="$1"
SEARCH_DEPTH="${2:-basic}"
MAX_RESULTS="${3:-5}"
TOPIC="${4:-general}"

if [ -z "$QUERY" ]; then
    echo "用法：$0 \"搜索词\" [search_depth] [max_results] [topic]"
    echo "  search_depth: basic | advanced (默认：basic)"
    echo "  max_results: 1-10 (默认：5)"
    echo "  topic: general | news | science (默认：general)"
    exit 1
fi

# 调用 Tavily API
RESPONSE=$(curl -s -X POST https://api.tavily.com/search \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TAVILY_API_KEY" \
  -d "{
    \"query\": \"$QUERY\",
    \"search_depth\": \"$SEARCH_DEPTH\",
    \"include_answer\": true,
    \"include_raw_content\": false,
    \"max_results\": $MAX_RESULTS,
    \"topic\": \"$TOPIC\"
  }")

# 解析并格式化输出（使用 Python）
TMPFILE=$(mktemp)
echo "$RESPONSE" > "$TMPFILE"

if command -v python3 &> /dev/null; then
    python3 -c "
import json
with open('$TMPFILE', 'r') as f:
    data = json.load(f)

print('\n## 📊 搜索摘要\n')
print(data.get('answer', '无摘要'))
print('\n## 📰 搜索结果\n')

for i, result in enumerate(data.get('results', []), 1):
    title = result.get('title', '无标题')
    url = result.get('url', '')
    content = result.get('content', '')
    domain = url.replace('https://', '').replace('http://', '').split('/')[0]
    
    print(f'### {i}. {title}')
    print(f'**来源**: {domain}')
    print(f'**链接**: <{url}>')
    print(f'**摘要**: {content}\n')
"
else
    # 无 Python 时输出原始 JSON
    cat "$TMPFILE"
fi

rm -f "$TMPFILE"
