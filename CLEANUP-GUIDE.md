# 磁盘清理定时器 - 使用说明

## ✅ 状态：已启用

调度器正在后台运行，每天**北京时间凌晨 3:00**自动执行清理。

## 文件结构

```
/home/node/.openclaw/workspace/
├── scripts/
│   ├── cleanup-disk.sh              # 主清理脚本
│   ├── cleanup-scheduler.js         # 定时调度器
│   ├── start-cleanup-scheduler.sh   # 启动脚本
│   ├── stop-cleanup-scheduler.sh    # 停止脚本
│   └── run-cleanup.sh               # 手动运行清理
├── memory/
│   ├── cleanup.log                  # 清理执行日志
│   └── cleanup-scheduler.log        # 调度器日志
└── cron-cleanup.txt                 # cron 配置（备用）
```

## 管理命令

### 查看状态
```bash
ps aux | grep cleanup-scheduler | grep -v grep
cat /home/node/.openclaw/workspace/memory/cleanup-scheduler.log
```

### 手动执行清理
```bash
/home/node/.openclaw/workspace/scripts/run-cleanup.sh
```

### 停止调度器
```bash
/home/node/.openclaw/workspace/scripts/stop-cleanup-scheduler.sh
```

### 重启调度器
```bash
/home/node/.openclaw/workspace/scripts/stop-cleanup-scheduler.sh
/home/node/.openclaw/workspace/scripts/start-cleanup-scheduler.sh
```

## 清理内容

| 类型 | 保留期限 |
|------|---------|
| /tmp 临时文件 | 7 天 |
| *.tmp / *.temp | 7 天 |
| *.bak / *.old | 30 天 |
| NPM 缓存 | 全部清理 |
| pip 缓存 | 全部清理 |
| 日志文件 | 7 天 |
| 缩略图缓存 | 全部清理 |
| 浏览器缓存 | 全部清理 |
| Docker 缓存 | 全部清理 |
| 空目录 | 全部清理 |

## 当前磁盘状态

- 总空间：62G
- 已用：30G (52%)
- 可用：29G

---

**下次清理时间：** 今天北京时间下午 17:00
