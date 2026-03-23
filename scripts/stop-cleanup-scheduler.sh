#!/bin/bash
# 停止磁盘清理调度器

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PID_FILE="$SCRIPT_DIR/cleanup-scheduler.pid"

if [ -f "$PID_FILE" ]; then
  PID=$(cat "$PID_FILE")
  if ps -p $PID > /dev/null 2>&1; then
    echo "停止调度器 (PID: $PID)..."
    kill $PID
    rm -f "$PID_FILE"
    echo "调度器已停止"
  else
    echo "调度器未运行"
    rm -f "$PID_FILE"
  fi
else
  echo "PID 文件不存在，调度器可能未运行"
fi
