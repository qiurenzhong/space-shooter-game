#!/bin/bash
# 磁盘空间清理脚本
# 清理无用的文件、缓存、临时文件等

set -e

LOG_FILE="/home/node/.openclaw/workspace/memory/cleanup.log"
TIMESTAMP=$(date '+%Y-%m-%d %H:%M:%S')

log() {
    echo "[$TIMESTAMP] $1" | tee -a "$LOG_FILE"
}

log "=== 开始磁盘清理 ==="

# 1. 清理系统临时文件
log "清理 /tmp 目录..."
find /tmp -type f -atime +7 -delete 2>/dev/null || true
find /tmp -type d -empty -delete 2>/dev/null || true

# 2. 清理用户临时文件
log "清理用户临时文件..."
find /home/node -name "*.tmp" -mtime +7 -delete 2>/dev/null || true
find /home/node -name "*.temp" -mtime +7 -delete 2>/dev/null || true
find /home/node -name "*.bak" -mtime +30 -delete 2>/dev/null || true
find /home/node -name "*.old" -mtime +30 -delete 2>/dev/null || true

# 3. 清理缓存目录
log "清理缓存目录..."
# Node.js 缓存
rm -rf /home/node/.npm/_cacache/* 2>/dev/null || true
# pip 缓存
rm -rf /home/node/.cache/pip/* 2>/dev/null || true
# 通用缓存
find /home/node/.cache -type f -atime +30 -delete 2>/dev/null || true

# 4. 清理旧日志文件（保留最近 7 天）
log "清理旧日志文件..."
find /home/node/.openclaw/workspace/memory -name "*.log" -mtime +7 -delete 2>/dev/null || true
find /var/log -name "*.log.*" -mtime +30 -delete 2>/dev/null || true 2>&1 || true

# 5. 清理缩略图缓存
log "清理缩略图缓存..."
rm -rf /home/node/.cache/thumbnails/* 2>/dev/null || true

# 6. 清理浏览器缓存（如果存在）
log "清理浏览器缓存..."
rm -rf /home/node/.cache/google-chrome/Default/Cache/* 2>/dev/null || true
rm -rf /home/node/.cache/mozilla/firefox/*/cache2/* 2>/dev/null || true

# 7. 清理 Docker 缓存（如果安装）
log "清理 Docker 缓存..."
docker system prune -af 2>/dev/null || true

# 8. 清理空目录
log "清理空目录..."
find /home/node -type d -empty -delete 2>/dev/null || true

# 9. 报告磁盘使用情况
log "=== 磁盘使用情况 ==="
df -h / | tee -a "$LOG_FILE"
du -sh /home/node/.openclaw/workspace 2>/dev/null | tee -a "$LOG_FILE"

log "=== 清理完成 ==="
