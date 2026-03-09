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

# 解析并格式化输出（使用 jq）
if command -v jq &> /dev/null; then
    echo ""
    echo "## 📊 搜索摘要"
    echo "$RESPONSE" | jq -r '.answer // "无摘要"'
    echo ""
    echo "## 📰 搜索结果"
    echo ""
    
    COUNT=1
    echo "$RESPONSE" | jq -c '.results[]' | while read -r RESULT; do
        TITLE=$(echo "$RESULT" | jq -r '.title')
        URL=$(echo "$RESULT" | jq -r '.url')
        CONTENT=$(echo "$RESULT" | jq -r '.content')
        DOMAIN=$(echo "$RESULT" | jq -r '.url' | sed -E 's|https?://([^/]+).*|\1|')
        
        echo "### $COUNT. $TITLE"
        echo "**来源**: $DOMAIN"
        echo "**链接**: <$URL>"
        echo "**摘要**: $CONTENT"
        echo ""
        
        COUNT=$((COUNT + 1))
    done
else
    # 无 jq 时直接输出原始 JSON
    echo "$RESPONSE" | jq .
fi
