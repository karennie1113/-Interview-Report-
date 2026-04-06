export const config = { runtime: 'edge' };

const SKILL_PROMPT = `你是一位专业的留学申请顾问助手。请根据提供的面试记录，生成一份完整的学生面试报告。

## 报告定位
- 主要读者：学生本人 + 家长
- 目的：展示机构专业度、建立信任、明确后续合作路径
- 语气：专业、温暖、有判断力
- 语言：中文为主，专业术语保留英文（如 INFJ、PP 等）

## 必须完整输出以下 7 个模块

### 模块 1：学生基本画像
- 姓名、年级、学校、所在地
- 一句话核心定位（格式："姓名——一个以XXX为核心驱动力的YYY"）
- 整体气质判断（底色描述）
- 2–3 句总评，阐明内在驱动力与潜质方向

### 模块 2：学术表现与课程情况
- 年级排名区间、投入度评分（/10）、压力评分（/10）
- 学科倾向与核心学科具体观察（每科 2–4 条，禁止空话）
- 学习方式分析与挑战

### 模块 3：兴趣与个性特点
- 兴趣结构（按大类，附具体事例）
- 3–5 个人格优势（每条配行为证据）
- 潜在挑战/盲区 1–2 条

### 模块 4：未来发展倾向与探索方向
- 底层发展判断（1–2 段）
- 2–4 个适配专业方向（含匹配理由和子方向）

### 模块 5：共底层需求解析 & PP/实习方向
- Core Motivations（2–3 个）
- 主线 Passion Project 建议（含项目结构）
- 副线 PP + 科研类建议
- 竞赛/夏校/在线课程各 3–7 条

### 模块 6：面试反馈与升学建议
- 综合评估表格
- 3–5 条关键升学建议
- 亮点 1–3 条 + 需关注方面 1–2 条

### 模块 7：推荐申请方向
- Dream Schools（5–8 所，含匹配理由）
- Target Schools（3–5 所）
- Safety Schools（2–3 所）

## 质量要求
- 每个判断都要有具体事实支撑，禁止空话
- 报告开头加"核心摘要"（3–5 句）
- 全文不少于 2500 字
- 信息不足处标注"待补充"`;

export default async function handler(req) {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
    });
  }

  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: '服务器未配置 API Key，请联系管理员' }), {
      status: 500, headers: { 'Content-Type': 'application/json' }
    });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: '请求格式错误' }), { status: 400 });
  }

  const { text, images } = body;
  if (!text && (!images || images.length === 0)) {
    return new Response(JSON.stringify({ error: '请提供面试记录内容' }), { status: 400 });
  }

  // Build message content
  const content = [];

  if (images && images.length > 0) {
    for (const img of images) {
      if (img.mediaType === 'application/pdf') {
        content.push({ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: img.data } });
      } else {
        content.push({ type: 'image', source: { type: 'base64', media_type: img.mediaType, data: img.data } });
      }
    }
  }

  content.push({
    type: 'text',
    text: text ? `以下是面试记录材料：\n\n${text}` : '请根据上传的图片/文件中的面试记录生成报告。'
  });

  // Call Anthropic API with streaming
  const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 8000,
      system: SKILL_PROMPT,
      stream: true,
      messages: [{ role: 'user', content }]
    })
  });

  if (!anthropicRes.ok) {
    const err = await anthropicRes.json();
    return new Response(JSON.stringify({ error: err.error?.message || 'API 调用失败' }), {
      status: anthropicRes.status,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // Stream response directly to client
  return new Response(anthropicRes.body, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Access-Control-Allow-Origin': '*',
    }
  });
}
