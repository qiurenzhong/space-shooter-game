# Tavily Search Skill

## 概述

使用 Tavily AI Search API 作为搜索入口，提供带引用的搜索结果。

## 配置

### API Key

获取 Tavily API Key: https://app.tavily.com/

添加到 `~/.openclaw/.env`：
```
TAVILY_API_KEY=your_api_key_here
```

或在 Gateway 环境变量中设置。

## 使用方法

### 基本搜索

```bash
curl -X POST https://api.tavily.com/search \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TAVILY_API_KEY" \
  -d '{
    "query": "你的搜索词",
    "search_depth": "basic",
    "include_answer": true,
    "include_raw_content": false,
    "max_results": 5
  }'
```

### 参数说明

| 参数 | 可选值 | 说明 |
|------|--------|------|
| search_depth | basic / advanced | basic=快速搜索，advanced=深度搜索 |
| include_answer | true / false | 是否包含 AI 生成的答案摘要 |
| include_raw_content | true / false | 是否包含原始内容 |
| max_results | 1-10 | 返回结果数量 |
| topic | general / news / science | 搜索主题分类 |

### 新闻搜索示例

```bash
curl -X POST https://api.tavily.com/search \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TAVILY_API_KEY" \
  -d '{
    "query": "AI 技术热点",
    "search_depth": "basic",
    "topic": "news",
    "max_results": 5
  }'
```

## 输出格式规范

搜索结果必须包含：

1. **答案摘要**（如果 `include_answer: true`）
2. **引用列表**，每条结果包含：
   - 标题
   - URL
   - 内容摘要
   - 来源域名

### 推荐输出格式

```markdown
## 📊 搜索摘要
[AI 生成的答案摘要]

## 📰 搜索结果

### 1. [标题]
**来源**: 域名.com
**链接**: <https://example.com/article>
**摘要**: 内容摘要...

### 2. [标题]
...
```

## 免费额度

- 免费计划：1000 次搜索/月
- 如需更高额度，升级计划：https://tavily.com/pricing

## 注意事项

- API 调用需要网络连接
- 建议在脚本中处理 API Key 不存在的情况
- 搜索深度 `advanced` 会消耗更多配额但结果更精准
