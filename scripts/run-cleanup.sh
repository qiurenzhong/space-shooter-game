#!/bin/bash
# 手动运行磁盘清理脚本的便捷方式
# 使用方法：./run-cleanup.sh

echo "运行磁盘清理..."
/home/node/.openclaw/workspace/scripts/cleanup-disk.sh
echo "清理完成！查看日志：/home/node/.openclaw/workspace/memory/cleanup.log"
