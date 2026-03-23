#!/bin/bash
# 启动磁盘清理调度器（后台运行）

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PID_FILE="$SCRIPT_DIR/cleanup-scheduler.pid"
LOG_FILE="$SCRIPT_DIR/../memory/cleanup-scheduler.log"

# 检查是否已在运行
if [ -f "$PID_FILE" ]; then
  PID=$(cat "$PID_FILE")
  if ps -p $PID > /dev/null 2>&1; then
    echo "调度器已在运行 (PID: $PID)"
    exit 0
  else
    echo "清理旧的 PID 文件"
    rm -f "$PID_FILE"
  fi
fi

# 确保日志目录存在
mkdir -p "$(dirname "$LOG_FILE")"

# 后台启动
echo "启动磁盘清理调度器..."
nohup node "$SCRIPT_DIR/cleanup-scheduler.js" > "$LOG_FILE" 2>&1 &
PID=$!

echo $PID > "$PID_FILE"
echo "调度器已启动 (PID: $PID)"
echo "日志文件：$LOG_FILE"
echo ""
echo "停止命令：kill $PID"
echo "或运行：$SCRIPT_DIR/stop-cleanup-scheduler.sh"
