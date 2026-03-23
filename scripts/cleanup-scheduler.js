#!/usr/bin/env node
/**
 * OpenClaw 磁盘清理定时任务
 * 使用 Node.js 实现跨平台定时清理
 * 每 30 秒检查一次，到凌晨 3 点执行清理
 */

const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

const LOG_FILE = path.join(__dirname, '..', 'memory', 'cleanup-scheduler.log');
const CLEANUP_SCRIPT = path.join(__dirname, 'scripts', 'cleanup-disk.sh');

function log(message) {
  const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const line = `[${timestamp}] ${message}\n`;
  console.log(line.trim());
  fs.appendFileSync(LOG_FILE, line);
}

function shouldRunCleanup() {
  const now = new Date();
  // 北京时间 = UTC + 8
  const beijingTime = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  const hour = beijingTime.getUTCHours();
  const minute = beijingTime.getUTCMinutes();
  
  // 每天下午 17 点执行（北京时间）
  return hour === 17 && minute === 0;
}

function runCleanup() {
  log('=== 开始执行磁盘清理 ===');
  
  exec(`bash ${CLEANUP_SCRIPT}`, (error, stdout, stderr) => {
    if (error) {
      log(`执行失败：${error.message}`);
      log(stderr);
      return;
    }
    log('清理完成');
    log(stdout);
  });
}

// 主循环
log('清理调度器已启动');
log('每天北京时间下午 17:00 执行清理');

setInterval(() => {
  if (shouldRunCleanup()) {
    runCleanup();
  }
}, 30000); // 每 30 秒检查一次

// 立即检查一次
setTimeout(() => {
  if (shouldRunCleanup()) {
    runCleanup();
  }
}, 1000);
