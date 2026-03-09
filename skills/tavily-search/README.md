# Tavily Search Skill

## 概述

将 Tavily AI Search 集成到 OpenClaw 工作流，提供带引用的搜索结果。

## 快速开始

### 1. 获取 API Key

访问 https://app.tavily.com/ 注册并获取 API Key

### 2. 配置环境变量

```bash
echo "TAVILY_API_KEY=your_api_key_here" >> ~/.openclaw/.env
```

### 3. 测试搜索

```bash
cd /home/node/.openclaw/workspace/skills/tavily-search
export TAVILY_API_KEY=your_api_key_here
./tavily-search.sh "AI 技术热点" basic 5 news
```

## 在 Agent 任务中使用

在 `sessions_spawn` 或 `acp spawn` 任务中调用：

```bash
export TAVILY_API_KEY=xxx
./skills/tavily-search/tavily-search.sh "Java Spring 6 新特性" basic 3 general
```

## 每日新闻推送

配置好 API Key 后，运行：

```bash
/home/node/.openclaw/workspace/scripts/daily-news-briefing.sh
```

或添加到 crontab：
```
0 9 * * * /home/node/.openclaw/workspace/scripts/daily-news-briefing.sh >> /tmp/daily-news.log 2>&1
```

## API 参考

### 搜索深度

- `basic`: 快速搜索，适合日常查询
- `advanced`: 深度搜索，结果更精准但耗时更长

### 主题分类

- `general`: 通用搜索
- `news`: 新闻资讯
- `science`: 科学技术

### 返回格式

```json
{
  "answer": "AI 生成的答案摘要",
  "results": [
    {
      "title": "文章标题",
      "url": "https://...",
      "content": "内容摘要",
      "score": 0.95
    }
  ]
}
```

## 优势

✅ 专为 AI 工作流设计
✅ 自带引用来源
✅ 免费额度充足（1000 次/月）
✅ 支持新闻/科学垂直搜索
✅ 输出格式规范统一

## 文件结构

```
skills/tavily-search/
├── SKILL.md              # Skill 文档
├── tavily-search.sh      # 命令行工具
└── README.md             # 使用说明
```
