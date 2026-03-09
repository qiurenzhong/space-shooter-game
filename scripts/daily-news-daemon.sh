#!/bin/bash
# 每日新闻推送 - 后台守护进程模式
# 适用于无 cron 的容器环境

set -e

WORKSPACE="/home/node/.openclaw/workspace"
TAVILY_SCRIPT="$WORKSPACE/skills/tavily-search/tavily-search.sh"
LOG_FILE="/tmp/daily-news-daemon.log"

log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

log "每日新闻推送守护进程启动"

# 检查 API Key
if [ -z "$TAVILY_API_KEY" ]; then
    source ~/.openclaw/.env 2>/dev/null || true
fi

if [ -z "$TAVILY_API_KEY" ]; then
    log "错误：TAVILY_API_KEY 未设置"
    exit 1
fi

while true; do
    NOW=$(date +%H:%M)
    TODAY=$(date +%Y-%m-%d)
    
    # 每天 9:00 执行
    if [ "$NOW" = "09:00" ]; then
        log "开始执行每日新闻推送..."
        
        # 防止重复执行（检查上次执行时间）
        LAST_RUN_FILE="/tmp/last-news-run"
        LAST_RUN=$(cat "$LAST_RUN_FILE" 2>/dev/null || echo "")
        
        if [ "$LAST_RUN" != "$TODAY" ]; then
            echo "$TODAY" > "$LAST_RUN_FILE"
            
            # 执行推送（使用 v2 版本，优先中文）
            "$WORKSPACE/scripts/daily-news-briefing-v2.sh" >> "$LOG_FILE" 2>&1
            log "推送完成"
        fi
        
        # 等待 1 分钟再检查
        sleep 60
    else
        # 每分钟检查一次
        sleep 60
    fi
done
